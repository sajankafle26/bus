import { Schema, model, models, Types } from "mongoose";

const TripSchema = new Schema(
  {
    vehicleId:      { type: Types.ObjectId, ref: "Vehicle", required: true },
    routeId:        { type: Types.ObjectId, ref: "Route",   required: true },
    operatorId:     { type: Types.ObjectId, ref: "User",    required: true },
    driverId:       { type: Types.ObjectId, ref: "User" },
    secondaryDriverId: { type: Types.ObjectId, ref: "User" }, // Assistant driver
    date:           { type: String, required: true },        // "YYYY-MM-DD"
    departureTime:  { type: String, required: true },        // "HH:mm"
    arrivalTime:    { type: String, required: true },
    pricePerSeat:   { type: Number, required: true },
    totalSeats:     { type: Number, required: true },
    bookedSeats:    [{ type: String }],                     // ["A1","A2",...]
    status:         { type: String, enum: ["scheduled","boarding","on_route","completed","cancelled"], default: "scheduled" },
    boardingPoint:  { type: String },
    droppingPoint:  { type: String },
    amenities:      [{ type: String }],
  },
  { timestamps: true }
);

TripSchema.index({ routeId: 1, date: 1, status: 1 });

export const Trip = models.Trip || model("Trip", TripSchema);
