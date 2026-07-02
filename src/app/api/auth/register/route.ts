import { NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import { User } from "@/models/User";
import { Vehicle } from "@/models/Vehicle";

export async function POST(request: Request) {
  try {
    const { name, email, phone, password, role, vehiclePlate } = await request.json();

    if (!name || !email || !password) {
      return NextResponse.json({ message: "Name, email, and password are required" }, { status: 400 });
    }

    await connectDB();

    // Check if user exists
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return NextResponse.json({ message: "User with this email already exists" }, { status: 409 });
    }

    // Role validation - restrict admin registration
    let userRole = role || "passenger";
    if (userRole === "admin") {
      return NextResponse.json({ message: "Cannot register as admin" }, { status: 403 });
    }
    if (!["passenger", "operator", "driver", "counter"].includes(userRole)) {
      userRole = "passenger";
    }

    // For drivers: validate vehicle plate and link vehicle
    let vehicleId: string | undefined;
    if (userRole === "driver") {
      if (!vehiclePlate) {
        return NextResponse.json({ message: "Bus number (plate) is required for drivers" }, { status: 400 });
      }
      const vehicle = await Vehicle.findOne({ plateNo: vehiclePlate.trim() });
      if (!vehicle) {
        return NextResponse.json({ message: `No vehicle found with plate number "${vehiclePlate}"` }, { status: 404 });
      }
      vehicleId = vehicle._id.toString();
    }

    const createData: Record<string, string | boolean | undefined> = {
      name,
      email,
      phone,
      password,
      role: userRole,
      isVerified: false,
      vehicleId,
    };

    const newUser = await User.create(createData);

    return NextResponse.json({ message: "User created successfully", user: { id: newUser._id, name: newUser.name, email: newUser.email, role: newUser.role } }, { status: 201 });
  } catch (error: any) {
    console.error("Registration error:", error);
    return NextResponse.json({ message: "Internal server error" }, { status: 500 });
  }
}
