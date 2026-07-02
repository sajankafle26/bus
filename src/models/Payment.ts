import { Schema, model, models, Types } from "mongoose";

const PaymentSchema = new Schema(
  {
    bookingId:     { type: Types.ObjectId, ref: "Booking", required: true },
    userId:        { type: Types.ObjectId, ref: "User",    required: true },
    provider:      { type: String, enum: ["esewa","khalti","cash"], required: true },
    transactionId: { type: String },
    pidx:          { type: String },   // Khalti payment intent
    amount:        { type: Number, required: true },
    status:        { type: String, enum: ["initiated","completed","failed","refunded"], default: "initiated" },
    rawResponse:   { type: Schema.Types.Mixed },
  },
  { timestamps: true }
);

export const Payment = models.Payment || model("Payment", PaymentSchema);
