import { Schema, model, models, type Model, type InferSchemaType } from "mongoose";

const userSchema = new Schema({
  email: { type: String, required: true, lowercase: true, trim: true },
  provider: { type: String, enum: ["google", "credentials"], required: true },
  googleId: { type: String, unique: true, sparse: true },
  passwordHash: { type: String, select: false },
}, { timestamps: true });

userSchema.index({ email: 1, provider: 1 }, { unique: true });
type UserRecord = InferSchemaType<typeof userSchema>;
export const User = (models.User as Model<UserRecord> | undefined) ?? model("User", userSchema);
