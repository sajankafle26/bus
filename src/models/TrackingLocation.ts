import { Schema, model, models, Types } from "mongoose";

const TrackingSchema = new Schema(
  {
    tripId:    { type: Types.ObjectId, ref: "Trip", required: true },
    driverId:  { type: Types.ObjectId, ref: "User" },
    lat:       { type: Number, required: true },
    lng:       { type: Number, required: true },
    speed:     { type: Number, default: 0 },
    heading:   { type: Number, default: 0 },
    timestamp: { type: Date, default: Date.now },
  },
  { timestamps: false }
);

TrackingSchema.index({ tripId: 1, timestamp: -1 });

export const TrackingLocation = models.TrackingLocation || model("TrackingLocation", TrackingSchema);
