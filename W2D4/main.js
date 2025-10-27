const url = "https://striveschool-api.herokuapp.com/books";

const cart = {};

document.addEventListener("DOMContentLoaded", () => {
  const bookList = document.getElementById("bookList");
  const searchInput = document.getElementById("searchInput");
  const cartItemsEl = document.getElementById("cart-items");
  const cartCountEl = document.getElementById("cart-count");
  const cartTotalEl = document.getElementById("cart-total");
  const clearBtn = document.getElementById("clear-cart");
  const checkoutBtn = document.getElementById("checkout");
  const cartEmptyEl = document.getElementById("cart-empty");

  function formatEuro(v) {
    return "€" + v.toFixed(2); //trasformatore di numeri in prezzo EURO
  }

  function updateCartUI() {
    cartItemsEl.innerHTML = "";
    const ids = Object.keys(cart);
    if (ids.length === 0) {
      cartItemsEl.appendChild(cartEmptyEl);
      cartEmptyEl.style.display = "block";
      clearBtn.disabled = true;
      checkoutBtn.disabled = true;
    } else {
      cartEmptyEl.style.display = "none";
      clearBtn.disabled = false;
      checkoutBtn.disabled = false;
      ids.forEach((id) => {
        const item = cart[id];
        const li = document.createElement("li");
        li.className =
          "list-group-item d-flex justify-content-between align-items-start";

        const left = document.createElement("div");
        left.className = "ms-2 me-auto";
        const title = document.createElement("div");
        title.className = "fw-bold";
        title.textContent = item.title;
        const meta = document.createElement("small");
        meta.className = "text-muted";
        meta.textContent = `${item.qty} × ${formatEuro(item.price)}`;
        left.appendChild(title);
        left.appendChild(meta);

        const right = document.createElement("div");
        const subtotal = document.createElement("span");
        subtotal.className = "badge bg-secondary rounded-pill me-2";
        subtotal.textContent = formatEuro(item.qty * item.price);

        const removeBtn = document.createElement("button");
        removeBtn.className = "btn btn-sm btn-outline-danger";
        removeBtn.textContent = "Rimuovi";
        removeBtn.addEventListener("click", () => removeFromCart(id));

        right.appendChild(subtotal);
        right.appendChild(removeBtn);

        li.appendChild(left);
        li.appendChild(right);
        cartItemsEl.appendChild(li);
      });
    }

    const totalQty = ids.reduce((sum, id) => sum + cart[id].qty, 0);
    const totalPrice = ids.reduce(
      (sum, id) => sum + cart[id].qty * cart[id].price,
      0
    );

    cartCountEl.textContent = totalQty;
    cartTotalEl.textContent = formatEuro(totalPrice);
  }

  function addToCart(id, title, price) {
    if (!cart[id]) {
      cart[id] = { id, title, price, qty: 0 };
    }
    cart[id].qty += 1;
    updateCartUI();
  }

  function removeFromCart(id) {
    if (!cart[id]) return;
    cart[id].qty -= 1;
    if (cart[id].qty <= 0) delete cart[id];
    updateCartUI();
  }

  function clearCart() {
    Object.keys(cart).forEach((id) => delete cart[id]);
    updateCartUI();
  }

  clearBtn.addEventListener("click", clearCart);

  checkoutBtn.addEventListener("click", () => {
    if (Object.keys(cart).length === 0) return;
    alert("Pagamento effettuato! Totale: " + cartTotalEl.textContent);
    clearCart();
  });

  function displayBooks(books) {
    bookList.innerHTML = "";
    books.forEach((book) => {
      const col = document.createElement("div");
      col.className = "col-12 col-sm-6 col-md-4 col-lg-3 mb-4";

      const card = document.createElement("div");
      card.className = "card h-100";

      const img = document.createElement("img");
      img.src = book.img;
      img.className = "card-img-top";
      img.alt = book.title;

      const body = document.createElement("div");
      body.className = "card-body d-flex flex-column";

      const title = document.createElement("h5");
      title.className = "card-title";
      title.textContent = book.title;

      const price = document.createElement("p");
      price.className = "card-text";
      price.textContent = formatEuro(book.price);

      const addBtn = document.createElement("button");
      addBtn.className = "btn btn-primary mt-auto";
      addBtn.textContent = "Aggiungi al carrello";
      addBtn.addEventListener("click", () => {
        addToCart(book.asin, book.title, book.price);
        card.classList.add("card-added");
      });

      body.appendChild(title);
      body.appendChild(price);
      body.appendChild(addBtn);

      card.appendChild(img);
      card.appendChild(body);
      col.appendChild(card);
      bookList.appendChild(col);
    });
  }

  fetch(url)
    .then((res) => res.json())
    .then((data) => {
      allBooks = data;
      displayBooks(allBooks);
    })
    .catch((err) => console.error("Errore nel fetch:", err));

  searchInput.addEventListener("input", function () {
    const term = this.value.toLowerCase();
    const filtered = allBooks.filter((book) =>
      book.title.toLowerCase().includes(term)
    );
    displayBooks(filtered);
  });

  updateCartUI();
});
