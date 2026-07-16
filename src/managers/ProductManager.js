import Product from "../models/product.model.js";

class ProductManager {
  async getAll(limit) {
    const query = Product.find();
    if (limit) query.limit(limit);
    return query.lean();
  }

  async getById(pid) {
    return Product.findById(pid).lean();
  }

  async addProduct({ title, description, code, price, status = true, stock, category, thumbnails = [] }) {
    if (!title || !description || !code || !price || !stock || !category) {
      throw new Error("Todos los campos obligatorios deben estar presentes.");
    }
    const exists = await Product.findOne({ code });
    if (exists) {
      throw new Error(`Ya existe un producto con el código ${code}.`);
    }
    const newProduct = await Product.create({
      title,
      description,
      code,
      price: Number(price),
      status,
      stock: Number(stock),
      category,
      thumbnails,
    });
    return newProduct;
  }

  async updateProduct(pid, updates) {
    const { id, _id, ...safeUpdates } = updates;
    const updated = await Product.findByIdAndUpdate(pid, safeUpdates, { new: true });
    if (!updated) throw new Error("Producto no encontrado.");
    return updated;
  }

  async deleteProduct(pid) {
    const deleted = await Product.findByIdAndDelete(pid);
    if (!deleted) throw new Error("Producto no encontrado.");
    return deleted;
  }

  // Consulta profesionalizada: filtros por categoría/disponibilidad, orden por precio y paginación
  async getProducts({ limit = 10, page = 1, sort, query } = {}) {
    const filter = {};
    if (query) {
      if (query === "available" || query === "true") {
        filter.status = true;
      } else if (query === "unavailable" || query === "false") {
        filter.status = false;
      } else {
        filter.category = { $regex: `^${query}$`, $options: "i" };
      }
    }

    const options = {
      limit: Number(limit) || 10,
      page: Number(page) || 1,
      lean: true,
    };
    if (sort === "asc") options.sort = { price: 1 };
    if (sort === "desc") options.sort = { price: -1 };

    return Product.paginate(filter, options);
  }
}

export default new ProductManager();
