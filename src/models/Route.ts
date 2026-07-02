import { Schema, model, models } from "mongoose";

const StopSchema = new Schema({
  city:        { type: String, required: true },
  distanceKm:  { type: Number, default: 0 },
  durationMin: { type: Number, default: 0 },
}, { _id: false });

const RouteSchema = new Schema(
  {
    from:             { type: String, required: true },
    to:               { type: String, required: true },
    stops:            [StopSchema],
    distanceKm:       { type: Number, required: true },
    estimatedMinutes: { type: Number, required: true },
    isActive:         { type: Boolean, default: true },
  },
  { timestamps: true }
);

RouteSchema.index({ from: 1, to: 1 });

export const Route = models.Route || model("Route", RouteSchema);
