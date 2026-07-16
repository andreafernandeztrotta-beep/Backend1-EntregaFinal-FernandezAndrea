import mongoose from "mongoose";

export async function connectDB() {
  const uri = process.env.MONGO_URI;
  if (!uri) {
    throw new Error("Falta la variable de entorno MONGO_URI. Revisá tu archivo .env.");
  }
  await mongoose.connect(uri);
  console.log("Conectado a MongoDB");
}
