import { Router } from "express";
import ProductManager from "../managers/ProductManager.js";

const router = Router();

// GET /api/products?limit=&page=&sort=&query=
router.get("/", async (req, res) => {
  try {
    const { limit = 10, page = 1, sort, query } = req.query;
    const result = await ProductManager.getProducts({ limit, page, sort, query });

    const buildLink = (targetPage) => {
      if (!targetPage) return null;
      const params = new URLSearchParams(req.query);
      params.set("page", targetPage);
      return `${req.baseUrl}?${params.toString()}`;
    };

    res.json({
      status: "success",
      payload: result.docs,
      totalPages: result.totalPages,
      prevPage: result.prevPage,
      nextPage: result.nextPage,
      page: result.page,
      hasPrevPage: result.hasPrevPage,
      hasNextPage: result.hasNextPage,
      prevLink: buildLink(result.prevPage),
      nextLink: buildLink(result.nextPage),
    });
  } catch (error) {
    res.status(500).json({ status: "error", message: error.message });
  }
});

// GET /api/products/:pid
router.get("/:pid", async (req, res) => {
  try {
    const product = await ProductManager.getById(req.params.pid);
    if (!product) return res.status(404).json({ status: "error", message: "Producto no encontrado." });
    res.json({ status: "success", payload: product });
  } catch (error) {
    res.status(500).json({ status: "error", message: error.message });
  }
});

// POST /api/products — crea y emite por socket
router.post("/", async (req, res) => {
  try {
    const newProduct = await ProductManager.addProduct(req.body);

    // Emitir actualización a todos los clientes conectados
    const io = req.app.locals.io;
    const updated = await ProductManager.getAll();
    io.emit("updateProducts", updated);

    res.status(201).json({ status: "success", payload: newProduct });
  } catch (error) {
    res.status(400).json({ status: "error", message: error.message });
  }
});

// PUT /api/products/:pid
router.put("/:pid", async (req, res) => {
  try {
    const updated = await ProductManager.updateProduct(req.params.pid, req.body);
    res.json({ status: "success", payload: updated });
  } catch (error) {
    res.status(400).json({ status: "error", message: error.message });
  }
});

// DELETE /api/products/:pid — elimina y emite por socket
router.delete("/:pid", async (req, res) => {
  try {
    const deleted = await ProductManager.deleteProduct(req.params.pid);

    // Emitir actualización a todos los clientes conectados
    const io = req.app.locals.io;
    const updated = await ProductManager.getAll();
    io.emit("updateProducts", updated);

    res.json({ status: "success", payload: deleted });
  } catch (error) {
    res.status(404).json({ status: "error", message: error.message });
  }
});

export default router;
