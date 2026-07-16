const socket = io();

// Actualizar lista de productos cuando el servidor emite
socket.on("updateProducts", (products) => {
  const list = document.getElementById("productList");

  if (!products || products.length === 0) {
    list.innerHTML = '<p style="color: #999;">No hay productos cargados.</p>';
    return;
  }

  list.innerHTML = products
    .map(
      (p) => `
      <div class="product-card">
        <div>
          <strong>${p.title}</strong><br/>
          <span>ID: ${p._id} &nbsp;|&nbsp; ${p.category} &nbsp;|&nbsp; $${p.price} &nbsp;|&nbsp; Stock: ${p.stock}</span>
        </div>
        <span style="color: ${p.status ? "green" : "#aaa"};">${p.status ? "✓" : "✗"}</span>
      </div>
    `
    )
    .join("");
});

// Agregar producto
document.getElementById("btn-add").addEventListener("click", () => {
  const title       = document.getElementById("inp-title").value.trim();
  const description = document.getElementById("inp-description").value.trim();
  const code        = document.getElementById("inp-code").value.trim();
  const price       = document.getElementById("inp-price").value.trim();
  const stock       = document.getElementById("inp-stock").value.trim();
  const category    = document.getElementById("inp-category").value.trim();

  if (!title || !description || !code || !price || !stock || !category) {
    showMsg("msg-add", "Todos los campos son obligatorios.", "red");
    return;
  }

  socket.emit("newProduct", { title, description, code, price, stock, category });

  // Limpiar campos
  ["inp-title", "inp-description", "inp-code", "inp-price", "inp-stock", "inp-category"].forEach(
    (id) => (document.getElementById(id).value = "")
  );
  showMsg("msg-add", "Producto agregado correctamente.", "green");
});

// Eliminar producto
document.getElementById("btn-delete").addEventListener("click", () => {
  const pid = document.getElementById("inp-delete-id").value.trim();
  if (!pid) {
    showMsg("msg-delete", "Ingresá el ID del producto.", "red");
    return;
  }
  socket.emit("deleteProduct", pid);
  document.getElementById("inp-delete-id").value = "";
  showMsg("msg-delete", `Solicitud de eliminación enviada para ID: ${pid}`, "green");
});

function showMsg(id, text, color) {
  const el = document.getElementById(id);
  el.textContent = text;
  el.style.color = color;
  el.style.display = "block";
  setTimeout(() => (el.style.display = "none"), 3000);
}
