
import mongoose, { Document, Schema } from "mongoose";

export interface IUser extends Document {
  name: string;
  email: string;
  password: string;
  profilePicture?: string;
  statusMessage?: string;
  role: "user" | "admin";
  isBlocked: boolean;
  isOnline: boolean;
  resetPasswordToken?: string;
  resetPasswordExpires?: Date;
  pendingEmail?: string;
  emailChangeToken?: string;
  emailChangeExpires?: Date;
}

const userSchema = new Schema<IUser>(
  {
    name: { type: String, required: true, trim: true },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    password: { type: String, required: true },
    profilePicture: { type: String, default: "" },
    statusMessage: {
      type: String,
      default: "",
      trim: true,
      maxlength: 150,
    },
    role: { type: String, enum: ["user", "admin"], default: "user" },
    isBlocked: { type: Boolean, default: false },
    isOnline: { type: Boolean, default: false },

    resetPasswordToken: { type: String, default: undefined },
    resetPasswordExpires: { type: Date, default: undefined },

    pendingEmail: { type: String, default: undefined },
    emailChangeToken: { type: String, default: undefined },
    emailChangeExpires: { type: Date, default: undefined },
  },
  { timestamps: true }
);

const User = mongoose.model<IUser>("User", userSchema);
export default User;
