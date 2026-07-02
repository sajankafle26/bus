import mongoose, { Schema, model, models } from "mongoose";
import bcrypt from "bcryptjs";

export interface IUser {
  _id: string;
  name: string;
  email: string;
  password?: string;
  phone?: string;
  role: "passenger" | "operator" | "admin" | "driver" | "counter";
  avatar?: string;
  isVerified: boolean;
  googleId?: string;
  commissionRate?: number;
  operatorId?: string; // For counter agents: links to their operator
  vehicleId?: string;  // For drivers: links to their assigned vehicle
  createdAt: Date;
  updatedAt: Date;
}

const UserSchema = new Schema<IUser>(
  {
    name:       { type: String, required: true, trim: true },
    email:      { type: String, required: true, unique: true, lowercase: true, trim: true },
    password:   { type: String, select: false },
    phone:      { type: String },
    role:       { type: String, enum: ["passenger", "operator", "admin", "driver", "counter"], default: "passenger" },
    avatar:     { type: String },
    isVerified: { type: Boolean, default: false },
    googleId:   { type: String },
    commissionRate: { type: Number, default: 5 }, // Default 5% commission SabariNepal takes
    operatorId: { type: Schema.Types.ObjectId, ref: "User" }, // For counter agents: links to their operator
    vehicleId: { type: Schema.Types.ObjectId, ref: "Vehicle" },  // For drivers: links to their assigned vehicle
  },
  { timestamps: true }
);

UserSchema.pre("save", async function () {
  if (!this.isModified("password") || !this.password) return;
  this.password = await bcrypt.hash(this.password, 12);
});

export const User = models.User || model<IUser>("User", UserSchema);
