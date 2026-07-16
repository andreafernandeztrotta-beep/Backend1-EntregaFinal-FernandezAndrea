import "dotenv/config";
import mongoose from "mongoose";
import { connectDB } from "../config/db.js";
import Product from "../models/product.model.js";

const sampleProducts = [
  { title: "Sesión de fotos de producto", description: "Sesión fotográfica profesional para catálogo.", code: "FOTO-001", price: 15000, stock: 20, category: "fotografia" },
  { title: "Retoque digital avanzado", description: "Edición y retoque de imágenes en alta resolución.", code: "FOTO-002", price: 8000, stock: 30, category: "fotografia" },
  { title: "Identidad de marca completa", description: "Logo, paleta de colores y tipografías.", code: "BRAND-001", price: 45000, stock: 10, category: "branding" },
  { title: "Manual de marca", description: "Documento con lineamientos de uso de marca.", code: "BRAND-002", price: 20000, stock: 15, category: "branding" },
  { title: "Diseño de packaging", description: "Diseño de empaque para producto físico.", code: "DIS-001", price: 32000, stock: 12, category: "diseno" },
  { title: "Diseño de flyer digital", description: "Pieza gráfica para redes sociales.", code: "DIS-002", price: 6000, stock: 50, category: "diseno" },
  { title: "Producción de video corto", description: "Video promocional de hasta 60 segundos.", code: "VID-001", price: 60000, stock: 5, category: "video", status: false },
  { title: "Edición de video", description: "Edición y color grading.", code: "VID-002", price: 25000, stock: 8, category: "video" },
];

async function seed() {
  await connectDB();
  await Product.deleteMany({});
  await Product.insertMany(sampleProducts);
  console.log(`Se cargaron ${sampleProducts.length} productos de ejemplo.`);
  await mongoose.disconnect();
  process.exit(0);
}

seed().catch((error) => {
  console.error("Error al sembrar datos:", error.message);
  process.exit(1);
});
