require("dotenv").config({ path: ".env.local" });
const { createServer } = require("http");
const { parse } = require("url");
const next = require("next");
const { Server } = require("socket.io");
const mongoose = require("mongoose");

const dev = process.env.NODE_ENV !== "production";
const hostname = "localhost";
const port = process.env.PORT || 3000;
const app = next({ dev, hostname, port });
const handle = app.getRequestHandler();

app.prepare().then(() => {
  const httpServer = createServer((req, res) => {
    try {
      const parsedUrl = parse(req.url, true);
      handle(req, res, parsedUrl);
    } catch (err) {
      console.error("Error occurred handling", req.url, err);
      res.statusCode = 500;
      res.end("internal server error");
    }
  });

  const io = new Server(httpServer, {
    cors: {
      origin: "*",
    },
  });

  // Database Connection
  const MONGODB_URI = process.env.MONGODB_URI;
  if (!MONGODB_URI) {
    console.error("MONGODB_URI is missing in .env.local");
  } else {
    mongoose
      .connect(MONGODB_URI, { bufferCommands: false })
      .then(() => {
        console.log("> Connected to MongoDB in custom server");

        // Set up Change Streams
        const db = mongoose.connection;
        
        try {
          // Listen to Bookings collection
          const bookingCollection = db.collection("bookings");
          const bookingStream = bookingCollection.watch();
          bookingStream.on("change", (change) => {
            console.log("Booking change detected:", change.operationType);
            io.emit("booking-change", change);
          });
          bookingStream.on("error", (error) => {
            console.error("Booking stream error (Change streams might not be supported):", error.message);
          });
  
          // Listen to Trips collection
          const tripCollection = db.collection("trips");
          const tripStream = tripCollection.watch();
          tripStream.on("change", (change) => {
            console.log("Trip change detected:", change.operationType);
            io.emit("trip-change", change);
          });
          tripStream.on("error", (error) => {
            console.error("Trip stream error (Change streams might not be supported):", error.message);
          });
        } catch (error) {
           console.error("> MongoDB Change Streams not supported (Are you using a Replica Set?)");
           console.error(error.message);
        }
      })
      .catch((err) => {
        console.error("> Error connecting to MongoDB:", err);
      });
  }

  io.on("connection", (socket) => {
    console.log("Client connected:", socket.id);

    // Optional: Clients can join specific rooms (e.g., room for a specific trip)
    socket.on("join-trip-room", (tripId) => {
      socket.join(`trip-${tripId}`);
      console.log(`Socket ${socket.id} joined trip-${tripId}`);
    });

    socket.on("disconnect", () => {
      console.log("Client disconnected:", socket.id);
    });
  });

  httpServer.listen(port, hostname, () => {
    console.log(`> Ready on http://${hostname}:${port}`);
  });
});
