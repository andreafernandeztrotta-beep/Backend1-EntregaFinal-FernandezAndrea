import Cart from "../models/cart.model.js";

class CartManager {
  async createCart() {
    return Cart.create({ products: [] });
  }

  async getCartById(cid) {
    return Cart.findById(cid).lean();
  }

  async getCartPopulated(cid) {
    return Cart.findById(cid).populate("products.product").lean();
  }

  async addProductToCart(cid, pid) {
    const cart = await Cart.findById(cid);
    if (!cart) throw new Error("Carrito no encontrado.");

    const existing = cart.products.find((p) => p.product.toString() === pid);
    if (existing) {
      existing.quantity += 1;
    } else {
      cart.products.push({ product: pid, quantity: 1 });
    }
    await cart.save();
    return cart;
  }

  async removeProductFromCart(cid, pid) {
    const cart = await Cart.findById(cid);
    if (!cart) throw new Error("Carrito no encontrado.");

    const before = cart.products.length;
    cart.products = cart.products.filter((p) => p.product.toString() !== pid);
    if (cart.products.length === before) {
      throw new Error("El producto no está en el carrito.");
    }
    await cart.save();
    return cart;
  }

  async updateCart(cid, products) {
    const cart = await Cart.findById(cid);
    if (!cart) throw new Error("Carrito no encontrado.");

    cart.products = products.map((p) => ({
      product: p.product,
      quantity: p.quantity ?? 1,
    }));
    await cart.save();
    return cart;
  }

  async updateProductQuantity(cid, pid, quantity) {
    if (typeof quantity !== "number" || Number.isNaN(quantity) || quantity < 1) {
      throw new Error("La cantidad debe ser un número mayor o igual a 1.");
    }
    const cart = await Cart.findById(cid);
    if (!cart) throw new Error("Carrito no encontrado.");

    const item = cart.products.find((p) => p.product.toString() === pid);
    if (!item) throw new Error("El producto no está en el carrito.");

    item.quantity = quantity;
    await cart.save();
    return cart;
  }

  async clearCart(cid) {
    const cart = await Cart.findById(cid);
    if (!cart) throw new Error("Carrito no encontrado.");

    cart.products = [];
    await cart.save();
    return cart;
  }
}

export default new CartManager();
