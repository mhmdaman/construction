import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { z } from "zod";
import { db } from "@/lib/db";
import { Role } from "@prisma/client";

// Zod schema for input validation
const signupSchema = z.object({
  name: z.string().min(1, "Full name is required"),
  email: z.string().email("Invalid email address"),
  password: z.string().min(6, "Password must be at least 6 characters"),
  orgName: z.string().min(1, "Organization name is required"),
  orgAddress: z.string().optional(),
});

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const parsedData = signupSchema.safeParse(body);

    if (!parsedData.success) {
      return NextResponse.json(
        { error: parsedData.error.errors[0]?.message || "Validation failed" },
        { status: 400 }
      );
    }

    const { name, email, password, orgName, orgAddress } = parsedData.data;

    // Check if user with this email already exists
    const existingUser = await db.user.findUnique({
      where: { email },
    });

    if (existingUser) {
      return NextResponse.json(
        { error: "A user with this email already exists" },
        { status: 409 }
      );
    }

    // Hash the password
    const passwordHash = await bcrypt.hash(password, 10);

    // Create organization and admin user in a single transaction
    const result = await db.$transaction(async (prisma) => {
      // 1. Create Organization
      const org = await prisma.organisation.create({
        data: {
          name: orgName,
          address: orgAddress || null,
          isActive: true,
        },
      });

      // 2. Create Admin User linked to the new Organization
      const user = await prisma.user.create({
        data: {
          name,
          email,
          passwordHash,
          role: Role.ADMIN,
          orgId: org.id,
          isActive: true,
        },
      });

      return { org, user };
    });

    return NextResponse.json(
      { message: "Admin account and organization created successfully" },
      { status: 201 }
    );
  } catch (error) {
    console.error("Signup error:", error);
    return NextResponse.json(
      { error: "An unexpected error occurred during signup" },
      { status: 500 }
    );
  }
}
