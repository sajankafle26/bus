import { Schema, model, models, Types } from "mongoose";

const PassengerSchema = new Schema({
  name:   { type: String, required: true },
  age:    { type: Number, required: true },
  gender: { type: String, enum: ["male","female","other"], required: true },
  seat:   { type: String, required: true },
}, { _id: false });

const BookingSchema = new Schema(
  {
    userId:          { type: Types.ObjectId, ref: "User",    required: true },
    tripId:          { type: Types.ObjectId, ref: "Trip",    required: true },
    passengers:      [PassengerSchema],
    seats:           [{ type: String }],
    boardingPoint:   { type: String, required: true },        // e.g. "Janakpur"
    droppingPoint:   { type: String, required: true },        // e.g. "Bardibas"
    totalAmount:     { type: Number, required: true },
    paymentMethod:   { type: String, enum: ["esewa","khalti","cash"], required: true },
    paymentStatus:   { type: String, enum: ["pending","paid","failed","refunded"], default: "pending" },
    status:          { type: String, enum: ["confirmed","cancelled","pending"], default: "pending" },
    bookingRef:      { type: String, unique: true },          // e.g. SN-20240601-XXXX
    qrCode:          { type: String },                        // base64 QR data
    boarded:         { type: Boolean, default: false },       // driver marks passenger as boarded
    boardedAt:       { type: Date },                          // when passenger boarded
    cancelledAt:     { type: Date },
    refundAmount:    { type: Number, default: 0 },
    commissionAmount:{ type: Number, default: 0 },            // SabariNepal's cut
    operatorAmount:  { type: Number, default: 0 },            // Operator's earnings
  },
  { timestamps: true }
);

BookingSchema.pre("save", async function () {
  if (!this.bookingRef) {
    const date  = new Date().toISOString().slice(0,10).replace(/-/g,"");
    const rand  = Math.random().toString(36).toUpperCase().slice(2,6);
    this.bookingRef = `SN-${date}-${rand}`;
  }
});

export const Booking = models.Booking || model("Booking", BookingSchema);
