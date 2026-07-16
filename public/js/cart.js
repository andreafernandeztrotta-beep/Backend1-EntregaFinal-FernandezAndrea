const cartId = window.__cartId;

function showMsg(text, color) {
  const msg = document.getElementById("cart-msg");
  msg.textContent = text;
  msg.style.color = color;
  msg.style.display = "block";
}

document.querySelectorAll(".remove-item").forEach((btn) => {
  btn.addEventListener("click", async () => {
    const pid = btn.closest(".cart-item").dataset.pid;
    try {
      const res = await fetch(`/api/carts/${cartId}/products/${pid}`, { method: "DELETE" });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "No se pudo eliminar el producto.");
      location.reload();
    } catch (error) {
      showMsg(error.message, "red");
    }
  });
});

document.querySelectorAll(".update-qty").forEach((btn) => {
  btn.addEventListener("click", async () => {
    const item = btn.closest(".cart-item");
    const pid = item.dataset.pid;
    const quantity = Number(item.querySelector(".qty-input").value);
    try {
      const res = await fetch(`/api/carts/${cartId}/products/${pid}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ quantity }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "No se pudo actualizar la cantidad.");
      showMsg("Cantidad actualizada.", "green");
    } catch (error) {
      showMsg(error.message, "red");
    }
  });
});

const clearBtn = document.getElementById("clear-cart");
if (clearBtn) {
  clearBtn.addEventListener("click", async () => {
    try {
      const res = await fetch(`/api/carts/${cartId}`, { method: "DELETE" });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "No se pudo vaciar el carrito.");
      location.reload();
    } catch (error) {
      showMsg(error.message, "red");
    }
  });
}
