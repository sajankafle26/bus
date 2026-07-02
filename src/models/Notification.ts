import { Schema, model, models, Types } from "mongoose";

const NotificationSchema = new Schema(
  {
    userId:    { type: Types.ObjectId, ref: "User", required: true, index: true },
    type:      { type: String, enum: ["booking_confirmed", "trip_update", "payment", "system", "boarding_reminder"], required: true },
    title:     { type: String, required: true },
    message:   { type: String, required: true },
    read:      { type: Boolean, default: false },
    link:      { type: String },
    metadata:  { type: Schema.Types.Mixed },
  },
  { timestamps: true }
);

NotificationSchema.index({ userId: 1, createdAt: -1 });

export const Notification = models.Notification || model("Notification", NotificationSchema);
