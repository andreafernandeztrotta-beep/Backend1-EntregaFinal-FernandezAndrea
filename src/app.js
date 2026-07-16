import "dotenv/config";
import express from "express";
import cookieParser from "cookie-parser";
import { createServer } from "http";
import { Server } from "socket.io";
import { engine } from "express-handlebars";
import { fileURLToPath } from "url";
import path from "path";

import { connectDB } from "./config/db.js";
import productsRouter from "./routes/products.router.js";
import cartsRouter from "./routes/carts.router.js";
import viewsRouter from "./routes/views.router.js";
import ProductManager from "./managers/ProductManager.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const httpServer = createServer(app);
const io = new Server(httpServer);

// Motor de plantillas Handlebars
app.engine("handlebars", engine());
app.set("view engine", "handlebars");
app.set("views", path.join(__dirname, "views"));

// Middlewares
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());
app.use(express.static(path.join(__dirname, "../public")));

// Pasar io a los routers via app.locals
app.locals.io = io;

// Rutas API
app.use("/api/products", productsRouter);
app.use("/api/carts", cartsRouter);

// Rutas de vistas
app.use("/", viewsRouter);

// Conexión socket
io.on("connection", async (socket) => {
  console.log("Cliente conectado:", socket.id);

  // Enviar lista actual al cliente que se conecta
  const products = await ProductManager.getAll();
  socket.emit("updateProducts", products);

  // Crear producto desde el formulario de realTimeProducts
  socket.on("newProduct", async (productData) => {
    await ProductManager.addProduct(productData);
    const updated = await ProductManager.getAll();
    io.emit("updateProducts", updated); // Emitir a TODOS los clientes
  });

  // Eliminar producto desde el formulario de realTimeProducts
  socket.on("deleteProduct", async (pid) => {
    await ProductManager.deleteProduct(pid);
    const updated = await ProductManager.getAll();
    io.emit("updateProducts", updated);
  });

  socket.on("disconnect", () => {
    console.log("Cliente desconectado:", socket.id);
  });
});

const PORT = process.env.PORT || 8080;

connectDB()
  .then(() => {
    httpServer.listen(PORT, () => {
      console.log(`Servidor corriendo en http://localhost:${PORT}`);
    });
  })
  .catch((error) => {
    console.error("No se pudo conectar a MongoDB:", error.message);
    process.exit(1);
  });
