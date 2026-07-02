import mongoose from "mongoose";
import * as dotenv from "dotenv";

dotenv.config({ path: ".env.local" });

async function seed() {
  try {
    const { connectDB } = await import("../src/lib/db.ts");
    const { User } = await import("../src/models/User.ts");
    const { Vehicle } = await import("../src/models/Vehicle.ts");
    const { Route } = await import("../src/models/Route.ts");
    const { Trip } = await import("../src/models/Trip.ts");
    const { Booking } = await import("../src/models/Booking.ts");
    const { TrackingLocation } = await import("../src/models/TrackingLocation.ts");

    console.log("Connecting to DB...");
    await connectDB();
    console.log("Connected.");

    console.log("Clearing existing data...");
    await User.deleteMany({});
    await Vehicle.deleteMany({});
    await Route.deleteMany({});
    await Trip.deleteMany({});
    await Booking.deleteMany({});
    await TrackingLocation.deleteMany({});

    console.log("Creating Users...");
    const operator = await User.create({
      name: "Test Operator",
      email: "operator@test.com",
      password: "password", // Will be hashed by pre-save hook
      role: "operator",
      isVerified: true,
      phone: "9800000001",
    });

    const driver = await User.create({
      name: "Test Driver",
      email: "driver@test.com",
      password: "password",
      role: "driver",
      isVerified: true,
      phone: "9800000002",
    });

    const passenger = await User.create({
      name: "Test Passenger",
      email: "passenger@test.com",
      password: "password",
      role: "passenger",
      isVerified: true,
      phone: "9800000003",
    });

    console.log("Creating Vehicle...");
    const vehicle = await Vehicle.create({
      operatorId: operator._id,
      type: "bus",
      name: "Sajha Yatayat Deluxe",
      plateNo: "BA 1 KHA 1234",
      totalSeats: 35,
      seatLayout: "2x2",
      amenities: ["wifi", "ac"],
    });

    console.log("Creating Route...");
    const route = await Route.create({
      from: "Kathmandu",
      to: "Pokhara",
      distanceKm: 200,
      estimatedMinutes: 360,
      stops: [
        { city: "Muglin", distanceKm: 110, durationMin: 180 }
      ]
    });

    console.log("Creating Trips...");
    const today = new Date();
    const dateStr = today.toISOString().split("T")[0]; // YYYY-MM-DD
    
    // Create one trip today, one tomorrow
    const trip1 = await Trip.create({
      vehicleId: vehicle._id,
      routeId: route._id,
      operatorId: operator._id,
      driverId: driver._id,
      date: dateStr,
      departureTime: "08:00",
      arrivalTime: "14:00",
      pricePerSeat: 1000,
      totalSeats: vehicle.totalSeats,
      status: "scheduled",
      boardingPoint: "Gongabu Bus Park",
      droppingPoint: "Prithvi Chowk",
      amenities: ["wifi", "water"],
    });

    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    const dateStrTomorrow = tomorrow.toISOString().split("T")[0];

    const trip2 = await Trip.create({
      vehicleId: vehicle._id,
      routeId: route._id,
      operatorId: operator._id,
      driverId: driver._id,
      date: dateStrTomorrow,
      departureTime: "07:00",
      arrivalTime: "13:00",
      pricePerSeat: 1200,
      totalSeats: vehicle.totalSeats,
      status: "scheduled",
      boardingPoint: "Gongabu Bus Park",
      droppingPoint: "Prithvi Chowk",
      amenities: ["wifi", "ac", "blanket"],
    });

    console.log("Creating Bookings...");
    await Booking.create({
      tripId: trip1._id,
      userId: passenger._id,
      seats: ["A1", "A2"],
      totalAmount: 2000,
      status: "confirmed",
      paymentStatus: "completed",
      paymentMethod: "esewa",
      contactName: passenger.name,
      contactPhone: passenger.phone,
      contactEmail: passenger.email,
      ticketNumber: "TKT-123456",
      boardingPoint: trip1.boardingPoint,
      droppingPoint: trip1.droppingPoint,
    });
    
    // update trip booked seats
    trip1.bookedSeats = ["A1", "A2"];
    await trip1.save();

    console.log("Seeding complete!");
    process.exit(0);
  } catch (error) {
    console.error("Error seeding DB:", error);
    process.exit(1);
  }
}

seed();
