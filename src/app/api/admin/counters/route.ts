import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import { User } from "@/models/User";
import { Vehicle } from "@/models/Vehicle";
import { auth } from "@/auth";
import { getAuthUser } from "@/lib/requireAuth";

export const dynamic = "force-dynamic";

/**
 * GET /api/admin/counters
 *
 * Lists all counter agents, optionally filtered by operatorId.
 * Populates their assigned operator info.
 */
export async function GET(request: NextRequest) {
  try {
    const authUser = await getAuthUser(request);
    if (!authUser) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const role = authUser?.role;
    const userId = authUser?.id;
    const operatorId = request.nextUrl.searchParams.get("operatorId");

    await connectDB();

    const query: Record<string, unknown> = { role: "counter" };

    // Operators can only see their own counters
    if (role === "operator") {
      query.operatorId = userId;
    } else if (role === "admin" && operatorId) {
      query.operatorId = operatorId;
    }

    const counters = await User.find(query)
      .select("name email phone operatorId createdAt")
      .populate("operatorId", "name")
      .sort({ createdAt: -1 })
      .lean();

    // Get vehicles for each counter's operator
    const operatorIds = [...new Set(counters.map((c) => c.operatorId?._id?.toString()).filter(Boolean))];
    const vehicles = await Vehicle.find({ operatorId: { $in: operatorIds } })
      .select("operatorId name plateNo type totalSeats")
      .lean();

    // Attach vehicles to counters by operator
    const counterData = counters.map((c) => {
      const opId = c.operatorId?._id?.toString() || "";
      const operatorVehicles = vehicles.filter((v) => v.operatorId?.toString() === opId);
      return {
        ...c,
        vehicles: operatorVehicles,
      };
    });

    return NextResponse.json({ success: true, counters: counterData });
  } catch (error: unknown) {
    console.error("Get counters error:", error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Internal server error" },
      { status: 500 }
    );
  }
}

/**
 * POST /api/admin/counters
 *
 * Create a new counter agent assigned to an operator and optionally linked to a vehicle.
 *
 * Body: { name, email, password, phone, operatorId, vehiclePlateNo? }
 */
export async function POST(request: NextRequest) {
  try {
    const authUser = await getAuthUser(request);
    if (!authUser) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const role = authUser?.role;
    const userId = authUser?.id;

    const { name, email, password, phone, operatorId: bodyOpId, vehiclePlateNo } = await request.json();

    if (!name || !email || !password) {
      return NextResponse.json(
        { error: "Name, email, and password are required" },
        { status: 400 }
      );
    }

    await connectDB();

    // Determine operator: admin can assign to any operator, operator assigns to self
    const assignedOperatorId = role === "admin" ? bodyOpId : userId;

    if (!assignedOperatorId) {
      return NextResponse.json(
        { error: "operatorId is required" },
        { status: 400 }
      );
    }

    // Verify operator exists
    const operator = await User.findById(assignedOperatorId);
    if (!operator || operator.role !== "operator") {
      return NextResponse.json(
        { error: "Invalid operator" },
        { status: 400 }
      );
    }

    // Check if email already exists
    const existing = await User.findOne({ email: email.toLowerCase() });
    if (existing) {
      return NextResponse.json(
        { error: "A user with this email already exists" },
        { status: 409 }
      );
    }

    // Verify vehicle belongs to the operator (if provided)
    if (vehiclePlateNo) {
      const vehicle = await Vehicle.findOne({ plateNo: vehiclePlateNo, operatorId: assignedOperatorId });
      if (!vehicle) {
        return NextResponse.json(
          { error: `Vehicle ${vehiclePlateNo} not found for this operator` },
          { status: 404 }
        );
      }
    }

    // Create counter agent
    const counter = await User.create({
      name,
      email: email.toLowerCase(),
      password,
      phone: phone || "",
      role: "counter",
      operatorId: assignedOperatorId,
      isVerified: true,
    });

    return NextResponse.json({
      success: true,
      counter: {
        _id: counter._id,
        name: counter.name,
        email: counter.email,
        phone: counter.phone,
        operatorId: assignedOperatorId,
        vehicleAssigned: vehiclePlateNo || null,
      },
      message: `Counter agent ${name} created successfully${vehiclePlateNo ? ` and assigned to vehicle ${vehiclePlateNo}` : ""}`,
    });
  } catch (error: unknown) {
    console.error("Create counter error:", error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Internal server error" },
      { status: 500 }
    );
  }
}
