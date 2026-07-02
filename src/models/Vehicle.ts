import { Schema, model, models, Types } from "mongoose";

const VehicleSchema = new Schema(
  {
    operatorId:  { type: Types.ObjectId, ref: "User", required: true },
    type:        { type: String, enum: ["bus", "sumo", "micro", "tempo", "hiace"], required: true },
    name:        { type: String, required: true },        // e.g. "Sajha Yatayat Deluxe"
    plateNo:     { type: String, required: true, unique: true },
    totalSeats:  { type: Number, required: true },
    seatLayout:  { type: String, enum: ["2x2", "2x3", "1x1", "custom"], default: "2x2" },
    amenities:   [{ type: String }],                     // wifi, ac, charging, blanket, water
    photos:      [{ type: String }],
    isActive:    { type: Boolean, default: true },
  },
  { timestamps: true }
);

export const Vehicle = models.Vehicle || model("Vehicle", VehicleSchema);
