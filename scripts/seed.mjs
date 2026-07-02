import mongoose from "mongoose";

async function seed() {
  try {
    const MONGODB_URI = "mongodb+srv://sajankafle9841:zlxJdjZNiGxljg0e@cluster0.dwtxp87.mongodb.net/sabarinepal";
    if (!MONGODB_URI) throw new Error("No MONGODB_URI");

    console.log("Connecting to DB...");
    await mongoose.connect(MONGODB_URI);
    const db = mongoose.connection.db;
    console.log("Connected.");

    console.log("Clearing existing data...");
    await db.collection("users").deleteMany({});
    await db.collection("vehicles").deleteMany({});
    await db.collection("routes").deleteMany({});
    await db.collection("trips").deleteMany({});
    await db.collection("bookings").deleteMany({});

    console.log("Creating Users...");
    const operatorId = new mongoose.Types.ObjectId();
    const driverId = new mongoose.Types.ObjectId();
    const passengerId = new mongoose.Types.ObjectId();

    // bcrypt hash for "password" is $2a$12$R9h/cIPz0gi.URNNX3rubedx4F6U8B.fLp/9I6xS11F4.T6C/l5qW
    const hashedPassword = "$2a$12$R9h/cIPz0gi.URNNX3rubedx4F6U8B.fLp/9I6xS11F4.T6C/l5qW";

    await db.collection("users").insertMany([
      {
        _id: operatorId,
        name: "Test Operator",
        email: "operator@test.com",
        password: hashedPassword,
        role: "operator",
        isVerified: true,
        phone: "9800000001",
        createdAt: new Date(),
        updatedAt: new Date()
      },
      {
        _id: driverId,
        name: "Test Driver",
        email: "driver@test.com",
        password: hashedPassword,
        role: "driver",
        isVerified: true,
        phone: "9800000002",
        createdAt: new Date(),
        updatedAt: new Date()
      },
      {
        _id: passengerId,
        name: "Test Passenger",
        email: "passenger@test.com",
        password: hashedPassword,
        role: "passenger",
        isVerified: true,
        phone: "9800000003",
        createdAt: new Date(),
        updatedAt: new Date()
      }
    ]);

    console.log("Creating Vehicle...");
    const vehicleId = new mongoose.Types.ObjectId();
    await db.collection("vehicles").insertOne({
      _id: vehicleId,
      operatorId: operatorId,
      type: "bus",
      name: "Sajha Yatayat Deluxe",
      plateNo: "BA 1 KHA 1234",
      totalSeats: 35,
      seatLayout: "2x2",
      amenities: ["wifi", "ac"],
      isActive: true,
      createdAt: new Date(),
      updatedAt: new Date()
    });

    console.log("Creating Route...");
    const routeId = new mongoose.Types.ObjectId();
    await db.collection("routes").insertOne({
      _id: routeId,
      from: "Kathmandu",
      to: "Pokhara",
      distanceKm: 200,
      estimatedMinutes: 360,
      stops: [
        { city: "Muglin", distanceKm: 110, durationMin: 180 }
      ],
      isActive: true,
      createdAt: new Date(),
      updatedAt: new Date()
    });

    console.log("Creating Trips...");
    const today = new Date();
    const dateStr = today.toISOString().split("T")[0]; // YYYY-MM-DD
    
    const trip1Id = new mongoose.Types.ObjectId();
    
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    const dateStrTomorrow = tomorrow.toISOString().split("T")[0];
    const trip2Id = new mongoose.Types.ObjectId();

    await db.collection("trips").insertMany([
      {
        _id: trip1Id,
        vehicleId: vehicleId,
        routeId: routeId,
        operatorId: operatorId,
        driverId: driverId,
        date: dateStr,
        departureTime: "08:00",
        arrivalTime: "14:00",
        pricePerSeat: 1000,
        totalSeats: 35,
        bookedSeats: ["A1", "A2"],
        status: "scheduled",
        boardingPoint: "Gongabu Bus Park",
        droppingPoint: "Prithvi Chowk",
        amenities: ["wifi", "water"],
        createdAt: new Date(),
        updatedAt: new Date()
      },
      {
        _id: trip2Id,
        vehicleId: vehicleId,
        routeId: routeId,
        operatorId: operatorId,
        driverId: driverId,
        date: dateStrTomorrow,
        departureTime: "07:00",
        arrivalTime: "13:00",
        pricePerSeat: 1200,
        totalSeats: 35,
        bookedSeats: [],
        status: "scheduled",
        boardingPoint: "Gongabu Bus Park",
        droppingPoint: "Prithvi Chowk",
        amenities: ["wifi", "ac", "blanket"],
        createdAt: new Date(),
        updatedAt: new Date()
      }
    ]);

    console.log("Creating Bookings...");
    await db.collection("bookings").insertOne({
      _id: new mongoose.Types.ObjectId(),
      tripId: trip1Id,
      userId: passengerId,
      seats: ["A1", "A2"],
      totalAmount: 2000,
      status: "confirmed",
      paymentStatus: "completed",
      paymentMethod: "esewa",
      contactName: "Test Passenger",
      contactPhone: "9800000003",
      contactEmail: "passenger@test.com",
      ticketNumber: "TKT-123456",
      boardingPoint: "Gongabu Bus Park",
      droppingPoint: "Prithvi Chowk",
      createdAt: new Date(),
      updatedAt: new Date()
    });

    console.log("Seeding complete!");
    process.exit(0);
  } catch (error) {
    console.error("Error seeding DB:", error);
    process.exit(1);
  }
}

seed();
