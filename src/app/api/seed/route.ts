import { NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import { User } from "@/models/User";
import { Vehicle } from "@/models/Vehicle";
import { Route } from "@/models/Route";
import { Trip } from "@/models/Trip";
import { Booking } from "@/models/Booking";
import { generateBookingQR } from "@/lib/qrcode";

export async function GET() {
  try {
    await connectDB();

    // ═══════════════════════════════════════════════════════════════
    // 1. USERS — one per role, plus extras
    // ═══════════════════════════════════════════════════════════════
    const dummyUsers = [
      // ─── Admin ──────────────────────────────────────────────────
      { name: "System Admin",    email: "admin@sabarinepal.com",     password: "password123", role: "admin" as const,    phone: "9800000000", isVerified: true },
      // ─── Operators ──────────────────────────────────────────────
      { name: "Baba Adventure",  email: "operator@sabarinepal.com",  password: "password123", role: "operator" as const, phone: "9811111111", isVerified: true },
      { name: "Sajha Yatayat",   email: "operator2@sabarinepal.com", password: "password123", role: "operator" as const, phone: "9811111112", isVerified: true },
      // ─── Drivers ────────────────────────────────────────────────
      { name: "Shyam Driver",    email: "driver@sabarinepal.com",    password: "password123", role: "driver" as const,   phone: "9833333333", isVerified: true },
      { name: "Gopal Driver",    email: "driver2@sabarinepal.com",   password: "password123", role: "driver" as const,   phone: "9833333334", isVerified: true },
      // ─── Counter Agents ─────────────────────────────────────────
      { name: "Ram Counter",     email: "counter@sabarinepal.com",   password: "password123", role: "counter" as const,  phone: "9844444444", isVerified: true },
      { name: "Sita Counter",    email: "counter2@sabarinepal.com",  password: "password123", role: "counter" as const,  phone: "9844444445", isVerified: true },
      // ─── Passengers ─────────────────────────────────────────────
      { name: "Ram Passenger",   email: "passenger@sabarinepal.com", password: "password123", role: "passenger" as const, phone: "9822222222", isVerified: true },
      { name: "Hari Passenger",  email: "passenger2@sabarinepal.com",password: "password123", role: "passenger" as const, phone: "9822222223", isVerified: true },
      { name: "Gita Passenger",  email: "passenger3@sabarinepal.com",password: "password123", role: "passenger" as const, phone: "9822222224", isVerified: true },
    ];

    const usersMap: Record<string, string> = {};
    for (const userData of dummyUsers) {
      let user = await User.findOne({ email: userData.email });
      if (!user) {
        user = await User.create(userData);
      } else {
        user.password = userData.password;
        await user.save();
      }
      usersMap[userData.email] = user._id.toString();
    }

    const operator1 = usersMap["operator@sabarinepal.com"];
    const operator2 = usersMap["operator2@sabarinepal.com"];
    const driver1   = usersMap["driver@sabarinepal.com"];
    const driver2   = usersMap["driver2@sabarinepal.com"];
    const counter1  = usersMap["counter@sabarinepal.com"];
    const counter2  = usersMap["counter2@sabarinepal.com"];

    // Link counter agents to operators
    await User.findByIdAndUpdate(counter1, { operatorId: operator1 });
    await User.findByIdAndUpdate(counter2, { operatorId: operator2 });

    // ═══════════════════════════════════════════════════════════════
    // 2. VEHICLES — bus, sumo, hiace, micro across two operators
    // ═══════════════════════════════════════════════════════════════
    const vehiclesData = [
      // ═══ Operator 1 — Baba Adventure (15 vehicles) ═══
      { operatorId: operator1, type: "bus",   name: "Baba Deluxe AC",           plateNo: "BA 2 KHA 1231", totalSeats: 35, seatLayout: "2x2", amenities: ["wifi", "ac", "water"] },
      { operatorId: operator1, type: "bus",   name: "Baba Express",             plateNo: "BA 3 KHA 5678", totalSeats: 40, seatLayout: "2x2", amenities: ["wifi", "water", "charging"] },
      { operatorId: operator1, type: "bus",   name: "Baba Royal Coach",         plateNo: "BA 8 KHA 1122", totalSeats: 38, seatLayout: "2x2", amenities: ["wifi", "ac", "water", "charging", "blanket"] },
      { operatorId: operator1, type: "bus",   name: "Baba Night Rider",         plateNo: "BA 9 KHA 3344", totalSeats: 36, seatLayout: "2x2", amenities: ["ac", "water", "blanket", "charging"] },
      { operatorId: operator1, type: "bus",   name: "Baba Mountain Express",    plateNo: "BA 10 KHA 5566", totalSeats: 32, seatLayout: "2x2", amenities: ["wifi", "water"] },
      { operatorId: operator1, type: "bus",   name: "Baba Traveller Plus",      plateNo: "BA 11 KHA 7788", totalSeats: 44, seatLayout: "2x2", amenities: ["wifi", "ac", "water", "charging"] },
      { operatorId: operator1, type: "sumo",  name: "Baba Sumo Classic",        plateNo: "BA 4 CHA 9012", totalSeats: 12, seatLayout: "2x2", amenities: ["water"] },
      { operatorId: operator1, type: "sumo",  name: "Baba Sumo Comfort",        plateNo: "BA 12 CHA 2233", totalSeats: 10, seatLayout: "2x2", amenities: ["water", "charging"] },
      { operatorId: operator1, type: "sumo",  name: "Baba Sumo XL",             plateNo: "BA 13 CHA 4455", totalSeats: 14, seatLayout: "2x2", amenities: ["water", "ac"] },
      { operatorId: operator1, type: "hiace", name: "Baba Hiace Deluxe",        plateNo: "BA 1 JA 3456",  totalSeats: 14, seatLayout: "custom", amenities: ["ac", "water", "charging"] },
      { operatorId: operator1, type: "hiace", name: "Baba Hiace Premium",       plateNo: "BA 14 JA 6677", totalSeats: 16, seatLayout: "custom", amenities: ["ac", "water", "charging", "wifi"] },
      { operatorId: operator1, type: "micro", name: "Baba Mini Bus",            plateNo: "BA 15 DA 8899", totalSeats: 18, seatLayout: "2x3", amenities: ["water"] },
      { operatorId: operator1, type: "micro", name: "Baba Micro Traveller",     plateNo: "BA 16 DA 1011", totalSeats: 22, seatLayout: "2x3", amenities: ["wifi", "water", "charging"] },
      { operatorId: operator1, type: "tempo", name: "Baba Tempo Traveller",     plateNo: "BA 17 TA 1213", totalSeats: 10, seatLayout: "2x2", amenities: ["water"] },
      { operatorId: operator1, type: "tempo", name: "Baba Force Traveller",     plateNo: "BA 18 TA 1415", totalSeats: 12, seatLayout: "2x2", amenities: ["water", "charging"] },

      // ═══ Operator 2 — Sajha Yatayat (15 vehicles) ═══
      { operatorId: operator2, type: "bus",   name: "Sajha Green Bus",          plateNo: "BA 5 KHA 7890", totalSeats: 42, seatLayout: "2x2", amenities: ["wifi", "water", "blanket"] },
      { operatorId: operator2, type: "bus",   name: "Sajha Comfort Liner",      plateNo: "BA 19 KHA 1617", totalSeats: 40, seatLayout: "2x2", amenities: ["wifi", "ac", "water", "charging"] },
      { operatorId: operator2, type: "bus",   name: "Sajha Star Bus",           plateNo: "BA 20 KHA 1819", totalSeats: 36, seatLayout: "2x2", amenities: ["wifi", "water", "charging"] },
      { operatorId: operator2, type: "bus",   name: "Sajha Highway Express",    plateNo: "BA 21 KHA 2021", totalSeats: 45, seatLayout: "2x2", amenities: ["wifi", "ac", "water", "blanket", "charging"] },
      { operatorId: operator2, type: "bus",   name: "Sajha Economy Bus",        plateNo: "BA 22 KHA 2223", totalSeats: 48, seatLayout: "2x3", amenities: ["water"] },
      { operatorId: operator2, type: "bus",   name: "Sajha VIP Coach",          plateNo: "BA 23 KHA 2425", totalSeats: 30, seatLayout: "2x2", amenities: ["wifi", "ac", "water", "charging", "blanket"] },
      { operatorId: operator2, type: "sumo",  name: "Sajha Sumo",               plateNo: "BA 6 CHA 2345", totalSeats: 10, seatLayout: "2x2", amenities: ["water"] },
      { operatorId: operator2, type: "sumo",  name: "Sajha Sumo Gold",          plateNo: "BA 24 CHA 2627", totalSeats: 12, seatLayout: "2x2", amenities: ["water", "ac"] },
      { operatorId: operator2, type: "sumo",  name: "Sajha Sumo Plus",          plateNo: "BA 25 CHA 2829", totalSeats: 11, seatLayout: "2x2", amenities: ["water", "charging"] },
      { operatorId: operator2, type: "hiace", name: "Sajha Hiace",              plateNo: "BA 2 JA 6789",  totalSeats: 16, seatLayout: "custom", amenities: ["ac", "water"] },
      { operatorId: operator2, type: "hiace", name: "Sajha Hiace Grand",        plateNo: "BA 26 JA 3031", totalSeats: 18, seatLayout: "custom", amenities: ["ac", "water", "wifi", "charging"] },
      { operatorId: operator2, type: "hiace", name: "Sajha Hiace Commuter",     plateNo: "BA 27 JA 3233", totalSeats: 14, seatLayout: "custom", amenities: ["ac", "water"] },
      { operatorId: operator2, type: "micro", name: "Sajha Micro Bus",          plateNo: "BA 7 DA 0123",  totalSeats: 20, seatLayout: "2x3", amenities: ["wifi", "water"] },
      { operatorId: operator2, type: "micro", name: "Sajha Mini Coach",         plateNo: "BA 28 DA 3435", totalSeats: 24, seatLayout: "2x3", amenities: ["wifi", "water", "charging"] },
      { operatorId: operator2, type: "micro", name: "Sajha City Bus",           plateNo: "BA 29 DA 3637", totalSeats: 26, seatLayout: "2x3", amenities: ["water", "charging"] },
      { operatorId: operator2, type: "tempo", name: "Sajha Tempo",              plateNo: "BA 30 TA 3839", totalSeats: 10, seatLayout: "2x2", amenities: ["water"] },
      { operatorId: operator2, type: "tempo", name: "Sajha Tempo Deluxe",       plateNo: "BA 31 TA 4041", totalSeats: 12, seatLayout: "2x2", amenities: ["water", "ac"] },
    ];

    const vehiclesMap: Record<string, string> = {};
    for (const vData of vehiclesData) {
      let vehicle = await Vehicle.findOne({ plateNo: vData.plateNo });
      if (!vehicle) {
        vehicle = await Vehicle.create(vData);
      }
      vehiclesMap[vData.plateNo] = vehicle._id.toString();
    }

    // Link drivers to their assigned vehicles
    await User.findByIdAndUpdate(driver1, { vehicleId: vehiclesMap["BA 2 KHA 1231"] });  // Shyam drives Baba Deluxe AC
    await User.findByIdAndUpdate(driver2, { vehicleId: vehiclesMap["BA 4 CHA 9012"] });  // Gopal drives Baba Sumo Classic

    // ═══════════════════════════════════════════════════════════════
    // 3. ROUTES — major Nepal routes with intermediate stops
    // ═══════════════════════════════════════════════════════════════
    const routesData = [
      { from: "Kathmandu",  to: "Pokhara",      stops: [{ city: "Muglin", distanceKm: 110, durationMin: 180 }, { city: "Damauli", distanceKm: 160, durationMin: 260 }], distanceKm: 200, estimatedMinutes: 420 },
      { from: "Kathmandu",  to: "Chitwan",       stops: [{ city: "Muglin", distanceKm: 110, durationMin: 180 }, { city: "Narayangarh", distanceKm: 150, durationMin: 240 }], distanceKm: 160, estimatedMinutes: 300 },
      { from: "Pokhara",    to: "Lumbini",       stops: [{ city: "Syangja", distanceKm: 60, durationMin: 120 }, { city: "Palpa", distanceKm: 120, durationMin: 240 }], distanceKm: 200, estimatedMinutes: 400 },
      { from: "Kathmandu",  to: "Biratnagar",    stops: [{ city: "Sindhuli", distanceKm: 150, durationMin: 240 }, { city: "Itahari", distanceKm: 350, durationMin: 600 }], distanceKm: 380, estimatedMinutes: 660 },
      { from: "Kathmandu",  to: "Nepalgunj",     stops: [{ city: "Devighat", distanceKm: 130, durationMin: 200 }, { city: "Surkhet", distanceKm: 450, durationMin: 720 }], distanceKm: 520, estimatedMinutes: 900 },
      { from: "Kathmandu",  to: "Dharan",        stops: [{ city: "Dolalghat", distanceKm: 80, durationMin: 120 }, { city: "Basantapur", distanceKm: 250, durationMin: 420 }], distanceKm: 300, estimatedMinutes: 540 },
      { from: "Kathmandu",  to: "Janakpur",      stops: [{ city: "Dolalghat", distanceKm: 80, durationMin: 120 }, { city: "Sindhuli", distanceKm: 175, durationMin: 280 }, { city: "Khurkot", distanceKm: 260, durationMin: 420 }], distanceKm: 400, estimatedMinutes: 720 },
      { from: "Janakpur",   to: "Kathmandu",      stops: [{ city: "Khurkot", distanceKm: 140, durationMin: 200 }, { city: "Sindhuli", distanceKm: 225, durationMin: 360 }, { city: "Dolalghat", distanceKm: 320, durationMin: 520 }], distanceKm: 400, estimatedMinutes: 720 },
      { from: "Pokhara",    to: "Kathmandu",      stops: [{ city: "Bandipur", distanceKm: 80, durationMin: 140 }, { city: "Muglin", distanceKm: 170, durationMin: 300 }], distanceKm: 200, estimatedMinutes: 420 },
      { from: "Chitwan",    to: "Kathmandu",      stops: [{ city: "Narayangarh", distanceKm: 30, durationMin: 40 }, { city: "Muglin", distanceKm: 80, durationMin: 120 }], distanceKm: 160, estimatedMinutes: 300 },
    ];

    const routesMap: Record<string, string> = {};
    for (const rData of routesData) {
      let route = await Route.findOne({ from: rData.from, to: rData.to });
      if (!route) {
        route = await Route.create(rData);
      }
      routesMap[`${rData.from}-${rData.to}`] = route._id.toString();
    }

    // ═══════════════════════════════════════════════════════════════
    // 4. TRIPS — today, tomorrow, day-after with varied statuses
    // ═══════════════════════════════════════════════════════════════
    const today     = new Date().toISOString().slice(0, 10);
    const tomorrow  = new Date(Date.now() + 86400000).toISOString().slice(0, 10);
    const dayAfter  = new Date(Date.now() + 172800000).toISOString().slice(0, 10);

    const tripsData = [
      // ─── Kathmandu → Pokhara (Baba bus — driver1's vehicle BA 2 KHA 1231) ─────────
      { vehicleId: vehiclesMap["BA 2 KHA 1231"], routeId: routesMap["Kathmandu-Pokhara"], operatorId: operator1, driverId: driver1, secondaryDriverId: driver2, date: today,     departureTime: "07:00", arrivalTime: "14:00", pricePerSeat: 1000, totalSeats: 35, status: "boarding",   boardingPoint: "Kalanki", droppingPoint: "Tourist Bus Park", amenities: ["wifi", "ac", "water"] },
      { vehicleId: vehiclesMap["BA 3 KHA 5678"], routeId: routesMap["Kathmandu-Pokhara"], operatorId: operator1, date: tomorrow,  departureTime: "08:00", arrivalTime: "15:00", pricePerSeat: 1000, totalSeats: 40, status: "scheduled",  boardingPoint: "Koteshwor", droppingPoint: "Lakeside", amenities: ["wifi", "water", "charging"] },
      // ─── Kathmandu → Chitwan (Baba sumo — driver2's vehicle BA 4 CHA 9012) ──────
      { vehicleId: vehiclesMap["BA 4 CHA 9012"], routeId: routesMap["Kathmandu-Chitwan"],  operatorId: operator1, driverId: driver2, date: today,     departureTime: "06:30", arrivalTime: "11:30", pricePerSeat: 800,  totalSeats: 12, status: "on_route",   boardingPoint: "Kalanki", droppingPoint: "Sauraha Chowk", amenities: ["water"] },
      { vehicleId: vehiclesMap["BA 1 JA 3456"], routeId: routesMap["Kathmandu-Chitwan"],  operatorId: operator1, date: tomorrow,  departureTime: "09:30", arrivalTime: "14:30", pricePerSeat: 850,  totalSeats: 14, status: "scheduled",  boardingPoint: "Baneshwor", droppingPoint: "Sauraha Chowk", amenities: ["ac", "water"] },
      // ─── Pokhara → Lumbini (Sajha) ──────────────────────────────────────────────
      { vehicleId: vehiclesMap["BA 5 KHA 7890"], routeId: routesMap["Pokhara-Lumbini"],    operatorId: operator2, date: today,     departureTime: "08:00", arrivalTime: "14:40", pricePerSeat: 1200, totalSeats: 42, status: "scheduled",  boardingPoint: "Tourist Bus Park", droppingPoint: "Lumbini Gate", amenities: ["wifi", "water", "blanket"] },
      { vehicleId: vehiclesMap["BA 6 CHA 2345"], routeId: routesMap["Pokhara-Lumbini"],    operatorId: operator2, date: dayAfter,  departureTime: "07:30", arrivalTime: "14:10", pricePerSeat: 1100, totalSeats: 10, status: "scheduled",  boardingPoint: "Mahendrapul", droppingPoint: "Lumbini Gate", amenities: ["water"] },
      // ─── Kathmandu → Biratnagar ─────────────────────────────────────────────────
      { vehicleId: vehiclesMap["BA 2 JA 6789"], routeId: routesMap["Kathmandu-Biratnagar"], operatorId: operator2, date: today,     departureTime: "16:00", arrivalTime: "03:00", pricePerSeat: 1500, totalSeats: 16, status: "scheduled",  boardingPoint: "Koteshwor", droppingPoint: "Biratnagar Bus Park", amenities: ["ac", "water"] },
      // ─── Kathmandu → Nepalgunj (driver1's vehicle BA 2 KHA 1231) ────────────────
      { vehicleId: vehiclesMap["BA 2 KHA 1231"], routeId: routesMap["Kathmandu-Nepalgunj"], operatorId: operator1, driverId: driver1, date: tomorrow,  departureTime: "18:00", arrivalTime: "09:00", pricePerSeat: 1800, totalSeats: 35, status: "scheduled",  boardingPoint: "Gongabu", droppingPoint: "Nepalgunj Bus Park", amenities: ["wifi", "ac", "water"] },
      // ─── Kathmandu → Dharan ─────────────────────────────────────────────────────
      { vehicleId: vehiclesMap["BA 7 DA 0123"], routeId: routesMap["Kathmandu-Dharan"],     operatorId: operator2, date: tomorrow,  departureTime: "06:00", arrivalTime: "15:00", pricePerSeat: 1300, totalSeats: 20, status: "scheduled",  boardingPoint: "Baneshwor", droppingPoint: "Dharan Bus Park", amenities: ["wifi", "water"] },

      // ═══════════════════════════════════════════════════════════
      // KATHMANDU → JANAKPUR (multiple trips, both operators)
      // ═══════════════════════════════════════════════════════════
      // ─── Baba Adventure ─────────────────────────────────────
      { vehicleId: vehiclesMap["BA 8 KHA 1122"],  routeId: routesMap["Kathmandu-Janakpur"], operatorId: operator1, date: today,     departureTime: "06:00", arrivalTime: "18:00", pricePerSeat: 1400, totalSeats: 38, status: "scheduled",  boardingPoint: "Gongabu Bus Park",      droppingPoint: "Janakpur Bus Park",      amenities: ["wifi", "ac", "water", "charging", "blanket"] },
      { vehicleId: vehiclesMap["BA 9 KHA 3344"],  routeId: routesMap["Kathmandu-Janakpur"], operatorId: operator1, date: today,     departureTime: "18:00", arrivalTime: "06:00", pricePerSeat: 1500, totalSeats: 36, status: "scheduled",  boardingPoint: "Kalanki",                droppingPoint: "Janakpur Bus Park",      amenities: ["ac", "water", "blanket", "charging"] },
      { vehicleId: vehiclesMap["BA 10 KHA 5566"], routeId: routesMap["Kathmandu-Janakpur"], operatorId: operator1, date: tomorrow,  departureTime: "06:00", arrivalTime: "18:00", pricePerSeat: 1200, totalSeats: 32, status: "scheduled",  boardingPoint: "Koteshwor",              droppingPoint: "Janakpur Chowk",         amenities: ["wifi", "water"] },
      { vehicleId: vehiclesMap["BA 2 KHA 1231"],  routeId: routesMap["Kathmandu-Janakpur"], operatorId: operator1, driverId: driver1, date: tomorrow,  departureTime: "07:30", arrivalTime: "19:30", pricePerSeat: 1400, totalSeats: 35, status: "scheduled",  boardingPoint: "Gongabu Bus Park",      droppingPoint: "Janakpur Bus Park",      amenities: ["wifi", "ac", "water"] },
      { vehicleId: vehiclesMap["BA 11 KHA 7788"], routeId: routesMap["Kathmandu-Janakpur"], operatorId: operator1, date: tomorrow,  departureTime: "19:00", arrivalTime: "07:00", pricePerSeat: 1600, totalSeats: 44, status: "scheduled",  boardingPoint: "Baneshwor",              droppingPoint: "Janakpur Bus Park",      amenities: ["wifi", "ac", "water", "charging"] },
      { vehicleId: vehiclesMap["BA 8 KHA 1122"],  routeId: routesMap["Kathmandu-Janakpur"], operatorId: operator1, date: dayAfter,  departureTime: "06:00", arrivalTime: "18:00", pricePerSeat: 1400, totalSeats: 38, status: "scheduled",  boardingPoint: "Gongabu Bus Park",      droppingPoint: "Janakpur Bus Park",      amenities: ["wifi", "ac", "water", "charging", "blanket"] },
      { vehicleId: vehiclesMap["BA 12 CHA 2233"], routeId: routesMap["Kathmandu-Janakpur"], operatorId: operator1, date: dayAfter,  departureTime: "07:00", arrivalTime: "19:00", pricePerSeat: 1100, totalSeats: 10, status: "scheduled",  boardingPoint: "Kalanki",                droppingPoint: "Janakpur Chowk",         amenities: ["water", "charging"] },

      // ─── Sajha Yatayat ─────────────────────────────────────
      { vehicleId: vehiclesMap["BA 19 KHA 1617"], routeId: routesMap["Kathmandu-Janakpur"], operatorId: operator2, date: today,     departureTime: "07:00", arrivalTime: "19:00", pricePerSeat: 1450, totalSeats: 40, status: "scheduled",  boardingPoint: "Baneshwor",              droppingPoint: "Janakpur Bus Park",      amenities: ["wifi", "ac", "water", "charging"] },
      { vehicleId: vehiclesMap["BA 20 KHA 1819"], routeId: routesMap["Kathmandu-Janakpur"], operatorId: operator2, date: today,     departureTime: "19:30", arrivalTime: "07:30", pricePerSeat: 1350, totalSeats: 36, status: "scheduled",  boardingPoint: "Koteshwor",              droppingPoint: "Janakpur Bus Park",      amenities: ["wifi", "water", "charging"] },
      { vehicleId: vehiclesMap["BA 21 KHA 2021"], routeId: routesMap["Kathmandu-Janakpur"], operatorId: operator2, date: tomorrow,  departureTime: "06:30", arrivalTime: "18:30", pricePerSeat: 1550, totalSeats: 45, status: "scheduled",  boardingPoint: "Gongabu Bus Park",      droppingPoint: "Janakpur Bus Park",      amenities: ["wifi", "ac", "water", "blanket", "charging"] },
      { vehicleId: vehiclesMap["BA 26 JA 3031"],  routeId: routesMap["Kathmandu-Janakpur"], operatorId: operator2, date: tomorrow,  departureTime: "08:00", arrivalTime: "20:00", pricePerSeat: 1600, totalSeats: 18, status: "scheduled",  boardingPoint: "Baneshwor",              droppingPoint: "Janakpur Chowk",         amenities: ["ac", "water", "wifi", "charging"] },
      { vehicleId: vehiclesMap["BA 22 KHA 2223"], routeId: routesMap["Kathmandu-Janakpur"], operatorId: operator2, date: tomorrow,  departureTime: "20:00", arrivalTime: "08:00", pricePerSeat: 1200, totalSeats: 48, status: "scheduled",  boardingPoint: "Kalanki",                droppingPoint: "Janakpur Bus Park",      amenities: ["water"] },
      { vehicleId: vehiclesMap["BA 23 KHA 2425"], routeId: routesMap["Kathmandu-Janakpur"], operatorId: operator2, date: dayAfter,  departureTime: "06:00", arrivalTime: "18:00", pricePerSeat: 1800, totalSeats: 30, status: "scheduled",  boardingPoint: "Koteshwor",              droppingPoint: "Janakpur Bus Park",      amenities: ["wifi", "ac", "water", "charging", "blanket"] },
      { vehicleId: vehiclesMap["BA 28 DA 3435"],  routeId: routesMap["Kathmandu-Janakpur"], operatorId: operator2, date: dayAfter,  departureTime: "07:00", arrivalTime: "19:00", pricePerSeat: 1100, totalSeats: 24, status: "scheduled",  boardingPoint: "Baneshwor",              droppingPoint: "Janakpur Chowk",         amenities: ["wifi", "water", "charging"] },

      // ═══════════════════════════════════════════════════════════
      // JANAKPUR → KATHMANDU (return trips)
      // ═══════════════════════════════════════════════════════════
      { vehicleId: vehiclesMap["BA 9 KHA 3344"],  routeId: routesMap["Janakpur-Kathmandu"],  operatorId: operator1, date: today,     departureTime: "17:00", arrivalTime: "05:00", pricePerSeat: 1500, totalSeats: 36, status: "scheduled",  boardingPoint: "Janakpur Bus Park",      droppingPoint: "Gongabu Bus Park",       amenities: ["ac", "water", "blanket", "charging"] },
      { vehicleId: vehiclesMap["BA 20 KHA 1819"], routeId: routesMap["Janakpur-Kathmandu"],  operatorId: operator2, date: today,     departureTime: "18:30", arrivalTime: "06:30", pricePerSeat: 1350, totalSeats: 36, status: "scheduled",  boardingPoint: "Janakpur Bus Park",      droppingPoint: "Koteshwor",              amenities: ["wifi", "water", "charging"] },
      { vehicleId: vehiclesMap["BA 11 KHA 7788"], routeId: routesMap["Janakpur-Kathmandu"],  operatorId: operator1, date: tomorrow,  departureTime: "17:00", arrivalTime: "05:00", pricePerSeat: 1600, totalSeats: 44, status: "scheduled",  boardingPoint: "Janakpur Bus Park",      droppingPoint: "Baneshwor",              amenities: ["wifi", "ac", "water", "charging"] },
      { vehicleId: vehiclesMap["BA 23 KHA 2425"], routeId: routesMap["Janakpur-Kathmandu"],  operatorId: operator2, date: tomorrow,  departureTime: "18:00", arrivalTime: "06:00", pricePerSeat: 1800, totalSeats: 30, status: "scheduled",  boardingPoint: "Janakpur Bus Park",      droppingPoint: "Koteshwor",              amenities: ["wifi", "ac", "water", "charging", "blanket"] },
      { vehicleId: vehiclesMap["BA 12 CHA 2233"], routeId: routesMap["Janakpur-Kathmandu"],  operatorId: operator1, date: tomorrow,  departureTime: "19:00", arrivalTime: "07:00", pricePerSeat: 1100, totalSeats: 10, status: "scheduled",  boardingPoint: "Janakpur Chowk",         droppingPoint: "Kalanki",                amenities: ["water", "charging"] },
      { vehicleId: vehiclesMap["BA 8 KHA 1122"],  routeId: routesMap["Janakpur-Kathmandu"],  operatorId: operator1, date: dayAfter,  departureTime: "17:00", arrivalTime: "05:00", pricePerSeat: 1400, totalSeats: 38, status: "scheduled",  boardingPoint: "Janakpur Bus Park",      droppingPoint: "Gongabu Bus Park",       amenities: ["wifi", "ac", "water", "charging", "blanket"] },
      { vehicleId: vehiclesMap["BA 21 KHA 2021"], routeId: routesMap["Janakpur-Kathmandu"],  operatorId: operator2, date: dayAfter,  departureTime: "18:00", arrivalTime: "06:00", pricePerSeat: 1550, totalSeats: 45, status: "scheduled",  boardingPoint: "Janakpur Bus Park",      droppingPoint: "Gongabu Bus Park",       amenities: ["wifi", "ac", "water", "blanket", "charging"] },
      // ─── Return trips ────────────────────────────────────────
      { vehicleId: vehiclesMap["BA 5 KHA 7890"], routeId: routesMap["Pokhara-Kathmandu"],   operatorId: operator2, date: today,     departureTime: "15:00", arrivalTime: "22:00", pricePerSeat: 1000, totalSeats: 42, status: "scheduled",  boardingPoint: "Lakeside", droppingPoint: "Koteshwor", amenities: ["wifi", "water"] },
      { vehicleId: vehiclesMap["BA 4 CHA 9012"], routeId: routesMap["Chitwan-Kathmandu"],   operatorId: operator1, driverId: driver2, date: tomorrow,  departureTime: "13:00", arrivalTime: "18:00", pricePerSeat: 800,  totalSeats: 12, status: "scheduled",  boardingPoint: "Sauraha Chowk", droppingPoint: "Kalanki", amenities: ["water"] },
    ];

    const tripIds: string[] = [];
    for (const tData of tripsData) {
      const existingTrip = await Trip.findOne({
        routeId: tData.routeId,
        vehicleId: tData.vehicleId,
        date: tData.date,
        departureTime: tData.departureTime,
      });
      if (!existingTrip) {
        const trip = await Trip.create(tData);
        tripIds.push(trip._id.toString());
      } else {
        tripIds.push(existingTrip._id.toString());
      }
    }

    // ═══════════════════════════════════════════════════════════════
    // 5. BOOKINGS — sample bookings for passengers on various trips
    // ═══════════════════════════════════════════════════════════════
    const passenger1 = usersMap["passenger@sabarinepal.com"];
    const passenger2 = usersMap["passenger2@sabarinepal.com"];
    const passenger3 = usersMap["passenger3@sabarinepal.com"];

    // Find the Ktm-Pokhara today trip and Ktm-Chitwan today trip
    const ktmPkrToday = await Trip.findOne({ routeId: routesMap["Kathmandu-Pokhara"], date: today, departureTime: "07:00" });
    const ktmChiToday = await Trip.findOne({ routeId: routesMap["Kathmandu-Chitwan"], date: today, departureTime: "06:30" });
    const pkrLumToday = await Trip.findOne({ routeId: routesMap["Pokhara-Lumbini"], date: today, departureTime: "08:00" });
    const ktmBirToday = await Trip.findOne({ routeId: routesMap["Kathmandu-Biratnagar"], date: today, departureTime: "16:00" });
    const ktmPkrTom   = await Trip.findOne({ routeId: routesMap["Kathmandu-Pokhara"], date: tomorrow, departureTime: "08:00" });

    const bookingsData = [
      // Ktm → Pkr (today) — Ram
      ktmPkrToday && { userId: passenger1, tripId: ktmPkrToday._id, passengers: [{ name: "Ram Passenger", age: 28, gender: "male", seat: "A1" }, { name: "Sita Sharma", age: 25, gender: "female", seat: "A2" }], seats: ["A1", "A2"], boardingPoint: "Kalanki", droppingPoint: "Tourist Bus Park", totalAmount: 2000, paymentMethod: "esewa", paymentStatus: "paid", status: "confirmed" },
      // Ktm → Pkr (today) — Hari
      ktmPkrToday && { userId: passenger2, tripId: ktmPkrToday._id, passengers: [{ name: "Hari Passenger", age: 32, gender: "male", seat: "B1" }], seats: ["B1"], boardingPoint: "Kalanki", droppingPoint: "Tourist Bus Park", totalAmount: 1000, paymentMethod: "khalti", paymentStatus: "paid", status: "confirmed" },
      // Ktm → Chitwan (today) — Gita
      ktmChiToday && { userId: passenger3, tripId: ktmChiToday._id, passengers: [{ name: "Gita Passenger", age: 22, gender: "female", seat: "1" }, { name: "Laxmi Devi", age: 55, gender: "female", seat: "2" }], seats: ["1", "2"], boardingPoint: "Kalanki", droppingPoint: "Sauraha Chowk", totalAmount: 1600, paymentMethod: "cash", paymentStatus: "pending", status: "confirmed" },
      // Pkr → Lumbini (today) — Ram
      pkrLumToday && { userId: passenger1, tripId: pkrLumToday._id, passengers: [{ name: "Ram Passenger", age: 28, gender: "male", seat: "A1" }], seats: ["A1"], boardingPoint: "Tourist Bus Park", droppingPoint: "Lumbini Gate", totalAmount: 1200, paymentMethod: "esewa", paymentStatus: "paid", status: "confirmed" },
      // Ktm → Biratnagar (today) — Hari
      ktmBirToday && { userId: passenger2, tripId: ktmBirToday._id, passengers: [{ name: "Hari Passenger", age: 32, gender: "male", seat: "1" }], seats: ["1"], boardingPoint: "Koteshwor", droppingPoint: "Biratnagar Bus Park", totalAmount: 1500, paymentMethod: "cash", paymentStatus: "pending", status: "confirmed" },
      // Ktm → Pkr (tomorrow) — Gita
      ktmPkrTom && { userId: passenger3, tripId: ktmPkrTom._id, passengers: [{ name: "Gita Passenger", age: 22, gender: "female", seat: "A1" }, { name: "Ram Passenger", age: 28, gender: "male", seat: "A2" }], seats: ["A1", "A2"], boardingPoint: "Koteshwor", droppingPoint: "Lakeside", totalAmount: 2000, paymentMethod: "khalti", paymentStatus: "paid", status: "confirmed" },
    ];

    for (const bData of bookingsData) {
      if (!bData) continue;
      const existing = await Booking.findOne({ tripId: bData.tripId, userId: bData.userId, seats: { $all: bData.seats } });
      if (!existing) {
        const commissionRate = 0.05;
        const booking = await Booking.create({
          ...bData,
          commissionAmount: bData.totalAmount * commissionRate,
          operatorAmount: bData.totalAmount * (1 - commissionRate),
        });
        // Generate QR code
        const qrCode = await generateBookingQR(booking.bookingRef);
        if (qrCode) {
          booking.qrCode = qrCode;
          await booking.save();
        }
      }
    }

    return NextResponse.json({
      message: "Database seeded successfully!",
      credentials: [
        { role: "admin",     email: "admin@sabarinepal.com",     password: "password123" },
        { role: "operator",  email: "operator@sabarinepal.com",  password: "password123", name: "Baba Adventure" },
        { role: "operator",  email: "operator2@sabarinepal.com", password: "password123", name: "Sajha Yatayat" },
        { role: "driver",    email: "driver@sabarinepal.com",    password: "password123", name: "Shyam Driver" },
        { role: "driver",    email: "driver2@sabarinepal.com",   password: "password123", name: "Gopal Driver" },
        { role: "counter",   email: "counter@sabarinepal.com",   password: "password123", name: "Ram Counter (Baba Adventure)" },
        { role: "counter",   email: "counter2@sabarinepal.com",  password: "password123", name: "Sita Counter (Sajha Yatayat)" },
        { role: "passenger", email: "passenger@sabarinepal.com", password: "password123", name: "Ram Passenger" },
        { role: "passenger", email: "passenger2@sabarinepal.com",password: "password123", name: "Hari Passenger" },
        { role: "passenger", email: "passenger3@sabarinepal.com",password: "password123", name: "Gita Passenger" },
      ],
      summary: {
        users: dummyUsers.length,
        vehicles: vehiclesData.length,
        routes: routesData.length,
        trips: tripsData.length,
      },
    });
  } catch (error: unknown) {
    console.error("Seed error:", error);
    console.error("Seed error stack:", error instanceof Error ? error.stack : "no stack");
    return NextResponse.json(
      { message: "Error seeding database", error: error instanceof Error ? error.message : "Unknown error" },
      { status: 500 }
    );
  }
}
