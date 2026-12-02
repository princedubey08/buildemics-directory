import mongoose from "mongoose";
import { requiredEnv } from "./env";

const cache = globalThis as typeof globalThis & { mongoConnection?: Promise<typeof mongoose> };

export async function connectDB() {
  cache.mongoConnection ??= mongoose.connect(requiredEnv("MONGODB_URI")).catch(error => {
    cache.mongoConnection = undefined;
    throw error;
  });
  return cache.mongoConnection;
}
