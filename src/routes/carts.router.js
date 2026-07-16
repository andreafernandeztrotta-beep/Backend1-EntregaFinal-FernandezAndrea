import { Router } from "express";
import CartManager from "../managers/CartManager.js";

const router = Router();

router.post("/", async (req, res) => {
  try {
    const cart = await CartManager.createCart();
    res.status(201).json({ status: "success", payload: cart });
  } catch (error) {
    res.status(500).json({ status: "error", message: error.message });
  }
});

// GET /api/carts/:cid — trae el carrito con los productos completos (populate)
router.get("/:cid", async (req, res) => {
  try {
    const cart = await CartManager.getCartPopulated(req.params.cid);
    if (!cart) return res.status(404).json({ status: "error", message: "Carrito no encontrado." });
    res.json({ status: "success", payload: cart });
  } catch (error) {
    res.status(500).json({ status: "error", message: error.message });
  }
});

router.post("/:cid/product/:pid", async (req, res) => {
  try {
    const cart = await CartManager.addProductToCart(req.params.cid, req.params.pid);
    res.json({ status: "success", payload: cart });
  } catch (error) {
    res.status(404).json({ status: "error", message: error.message });
  }
});

// DELETE /api/carts/:cid/products/:pid — elimina un producto puntual del carrito
router.delete("/:cid/products/:pid", async (req, res) => {
  try {
    const cart = await CartManager.removeProductFromCart(req.params.cid, req.params.pid);
    res.json({ status: "success", payload: cart });
  } catch (error) {
    res.status(404).json({ status: "error", message: error.message });
  }
});

// PUT /api/carts/:cid — reemplaza todos los productos del carrito
router.put("/:cid", async (req, res) => {
  try {
    const { products } = req.body;
    if (!Array.isArray(products)) {
      return res.status(400).json({ status: "error", message: "Se espera un arreglo 'products' en el body." });
    }
    const cart = await CartManager.updateCart(req.params.cid, products);
    res.json({ status: "success", payload: cart });
  } catch (error) {
    res.status(400).json({ status: "error", message: error.message });
  }
});

// PUT /api/carts/:cid/products/:pid — actualiza sólo la cantidad
router.put("/:cid/products/:pid", async (req, res) => {
  try {
    const { quantity } = req.body;
    const cart = await CartManager.updateProductQuantity(req.params.cid, req.params.pid, Number(quantity));
    res.json({ status: "success", payload: cart });
  } catch (error) {
    res.status(400).json({ status: "error", message: error.message });
  }
});

// DELETE /api/carts/:cid — vacía el carrito
router.delete("/:cid", async (req, res) => {
  try {
    const cart = await CartManager.clearCart(req.params.cid);
    res.json({ status: "success", payload: cart });
  } catch (error) {
    res.status(404).json({ status: "error", message: error.message });
  }
});

export default router;
