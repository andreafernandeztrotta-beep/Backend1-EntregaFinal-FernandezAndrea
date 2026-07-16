import { Router } from "express";
import ProductManager from "../managers/ProductManager.js";
import CartManager from "../managers/CartManager.js";

const router = Router();

// Asegura que exista un carrito "activo" identificado por cookie, para el botón "agregar al carrito"
async function ensureCart(req, res, next) {
  try {
    const cookieCartId = req.cookies?.cartId;
    if (cookieCartId) {
      const existing = await CartManager.getCartById(cookieCartId);
      if (existing) {
        req.cartId = cookieCartId;
        return next();
      }
    }
    const newCart = await CartManager.createCart();
    res.cookie("cartId", newCart._id.toString(), { httpOnly: true, maxAge: 1000 * 60 * 60 * 24 * 30 });
    req.cartId = newCart._id.toString();
    next();
  } catch (error) {
    res.status(500).send("Error al inicializar el carrito.");
  }
}

// GET / → página de bienvenida
router.get("/", ensureCart, (req, res) => {
  res.render("home", {
    title: "Akkü Studio Lab — Backend API",
    cartId: req.cartId,
  });
});

// GET /products → index.handlebars con paginación, filtros y orden
router.get("/products", ensureCart, async (req, res) => {
  try {
    const { limit = 10, page = 1, sort, query } = req.query;
    const result = await ProductManager.getProducts({ limit, page, sort, query });

    const buildLink = (targetPage) => {
      if (!targetPage) return null;
      const params = new URLSearchParams(req.query);
      params.set("page", targetPage);
      return `/products?${params.toString()}`;
    };

    res.render("index", {
      title: "Productos — Akkü Studio Lab",
      products: result.docs,
      page: result.page,
      totalPages: result.totalPages,
      hasPrevPage: result.hasPrevPage,
      hasNextPage: result.hasNextPage,
      prevLink: buildLink(result.prevPage),
      nextLink: buildLink(result.nextPage),
      cartId: req.cartId,
      query: query || "",
      sortAsc: sort === "asc",
      sortDesc: sort === "desc",
    });
  } catch (error) {
    res.status(500).send("Error al cargar los productos.");
  }
});

// GET /products/:pid → detalle del producto con botón "agregar al carrito"
router.get("/products/:pid", ensureCart, async (req, res) => {
  try {
    const product = await ProductManager.getById(req.params.pid);
    if (!product) return res.status(404).send("Producto no encontrado.");
    res.render("productDetail", {
      title: `${product.title} — Akkü Studio Lab`,
      product,
      cartId: req.cartId,
    });
  } catch (error) {
    res.status(500).send("Error al cargar el producto.");
  }
});

// GET /carts/:cid → vista de un carrito específico con sus productos (populate)
router.get("/carts/:cid", async (req, res) => {
  try {
    const cart = await CartManager.getCartPopulated(req.params.cid);
    if (!cart) return res.status(404).send("Carrito no encontrado.");
    res.render("cart", {
      title: "Mi Carrito — Akkü Studio Lab",
      cart,
      cartId: cart._id,
    });
  } catch (error) {
    res.status(500).send("Error al cargar el carrito.");
  }
});

// GET /carts/:cid/checkout → formulario de datos antes de confirmar la compra
router.get("/carts/:cid/checkout", async (req, res) => {
  try {
    const cart = await CartManager.getCartPopulated(req.params.cid);
    if (!cart) return res.status(404).send("Carrito no encontrado.");
    if (!cart.products.length) return res.redirect(`/carts/${req.params.cid}`);
    res.render("checkout", {
      title: "Finalizar compra — Akkü Studio Lab",
      cart,
      cartId: cart._id,
    });
  } catch (error) {
    res.status(500).send("Error al cargar el checkout.");
  }
});

// POST /carts/:cid/checkout → confirma la compra, vacía el carrito y muestra agradecimiento
router.post("/carts/:cid/checkout", async (req, res) => {
  try {
    const { name, email } = req.body;
    if (!name || !email) return res.status(400).send("Nombre y correo son obligatorios.");
    await CartManager.clearCart(req.params.cid);
    res.render("checkoutSuccess", {
      title: "¡Compra confirmada! — Akkü Studio Lab",
      name,
      email,
    });
  } catch (error) {
    res.status(500).send("Error al confirmar la compra.");
  }
});

// GET /realtimeproducts → realTimeProducts.handlebars con websocket
router.get("/realtimeproducts", async (req, res) => {
  try {
    res.render("realTimeProducts", {
      title: "Productos en Tiempo Real — Akkü Studio Lab",
    });
  } catch (error) {
    res.status(500).send("Error al cargar la vista.");
  }
});

export default router;
