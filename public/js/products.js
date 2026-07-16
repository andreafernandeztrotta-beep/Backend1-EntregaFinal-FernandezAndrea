document.querySelectorAll(".add-to-cart").forEach((btn) => {
  btn.addEventListener("click", async () => {
    const pid = btn.dataset.pid;
    const cartId = window.__cartId;

    try {
      const res = await fetch(`/api/carts/${cartId}/product/${pid}`, { method: "POST" });
      const data = await res.json();
      const msg = document.getElementById("add-msg");
      if (!res.ok) throw new Error(data.message || "No se pudo agregar el producto.");
      msg.textContent = "Producto agregado al carrito.";
      msg.style.color = "green";
      msg.style.display = "block";
      setTimeout(() => (msg.style.display = "none"), 2500);
    } catch (error) {
      const msg = document.getElementById("add-msg");
      msg.textContent = error.message;
      msg.style.color = "red";
      msg.style.display = "block";
    }
  });
});
