import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import { Vehicle } from "@/models/Vehicle";
import { auth } from "@/auth";
import { getAuthUser } from "@/lib/requireAuth";

export const dynamic = "force-dynamic";

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const authUser = await getAuthUser(request);
    if (!authUser) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const userId = authUser?.id;
    const role = authUser?.role;

    if (role !== "operator" && role !== "admin") {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const { id } = await params;
    const body = await request.json();

    await connectDB();

    const vehicle = await Vehicle.findById(id);

    if (!vehicle) {
      return NextResponse.json({ error: "Vehicle not found" }, { status: 404 });
    }

    // Ensure the operator owns the vehicle (or is admin)
    if (role !== "admin" && vehicle.operatorId.toString() !== userId) {
      return NextResponse.json({ error: "Forbidden: You don't own this vehicle" }, { status: 403 });
    }

    // Prevent re-assigning operatorId through API
    delete body.operatorId;

    const updatedVehicle = await Vehicle.findByIdAndUpdate(id, body, {
      new: true,
      runValidators: true,
    });

    return NextResponse.json({ success: true, vehicle: updatedVehicle });
  } catch (error: any) {
    console.error("Update vehicle error:", error);
    if (error.code === 11000) {
      return NextResponse.json({ error: "A vehicle with this Plate Number already exists" }, { status: 400 });
    }
    return NextResponse.json(
      { error: error.message || "Internal server error" },
      { status: 500 }
    );
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const authUser = await getAuthUser(request);
    if (!authUser) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const userId = authUser?.id;
    const role = authUser?.role;

    if (role !== "operator" && role !== "admin") {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const { id } = await params;

    await connectDB();

    const vehicle = await Vehicle.findById(id);

    if (!vehicle) {
      return NextResponse.json({ error: "Vehicle not found" }, { status: 404 });
    }

    // Ensure the operator owns the vehicle (or is admin)
    if (role !== "admin" && vehicle.operatorId.toString() !== userId) {
      return NextResponse.json({ error: "Forbidden: You don't own this vehicle" }, { status: 403 });
    }

    await Vehicle.findByIdAndDelete(id);

    return NextResponse.json({ success: true, message: "Vehicle deleted successfully" });
  } catch (error: any) {
    console.error("Delete vehicle error:", error);
    return NextResponse.json(
      { error: error.message || "Internal server error" },
      { status: 500 }
    );
  }
}
