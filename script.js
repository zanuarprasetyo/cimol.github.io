// ================================
// 1. DATA PRODUK DAN PENGATURAN
// ================================

// Harga semua produk adalah Rp5.000 per porsi.
const PRICE_PER_PORTION = 5000;

// Nomor WhatsApp penjual.
// Format internasional: 62 + nomor tanpa angka 0 di depan.
const SELLER_WHATSAPP = "6285236752423";

// Daftar menu. Nama file gambar disimpan di folder assets.
const products = [
  { id: "cimol", name: "Cimol", image: "assets/cimol.jpg" },
  { id: "cireng", name: "Cireng Ayam Suwir", image: "assets/cirengayamsuwir.png" },
  { id: "tahu", name: "Tahu Kres", image: "assets/tahu-kres.jpg" },
  { id: "cibay", name: "Cibay", image: "assets/cibay.jpg" },
  { id: "makaroni", name: "Makaroni Gaul", image: "assets/makaroni.jpg" }
];

// Keranjang menyimpan jumlah setiap produk berdasarkan ID.
let cart = {};

// ================================
// 2. MENGAMBIL ELEMEN HTML
// ================================
const menuGrid = document.getElementById("menu-grid");
const cartItems = document.getElementById("cart-items");
const cartCount = document.getElementById("cart-count");
const totalQuantity = document.getElementById("total-quantity");
const totalPrice = document.getElementById("total-price");
const checkoutButton = document.getElementById("checkout-button");

// Mengubah angka menjadi format Rupiah.
function formatRupiah(number) {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0
  }).format(number);
}

// ================================
// 3. MENAMPILKAN KARTU MENU
// ================================
function renderMenu() {
  menuGrid.innerHTML = products.map(product => `
    <article class="menu-card">
      <img src="${product.image}" alt="${product.name}">
      <div class="menu-card-body">
        <h3>${product.name}</h3>
        <p class="price">${formatRupiah(PRICE_PER_PORTION)} / porsi</p>
        <button class="add-button" type="button" data-add="${product.id}">
          + Tambah ke Keranjang
        </button>
      </div>
    </article>
  `).join("");
}

// ================================
// 4. MENAMBAHKAN PRODUK KE KERANJANG
// ================================

function addToCart(productId) {

  // Memeriksa apakah produk sudah ada di keranjang
  if (!cart[productId]) {
    cart[productId] = 0;
  }

  // Menambahkan jumlah produk sebanyak 1 porsi
  cart[productId] += 1;

  // Memperbarui tampilan keranjang
  renderCart();

  // Mengarahkan pelanggan ke bagian keranjang
  document.getElementById("keranjang").scrollIntoView({
    behavior: "smooth",
    block: "start"
  });

}


// Event delegation: mendeteksi tombol tambah pada kartu menu.
menuGrid.addEventListener("click", function(event) {
  const addButton = event.target.closest("[data-add]");
  if (!addButton) return;
  addToCart(addButton.dataset.add);
});

// ================================
// 5. MENGUBAH JUMLAH / MENGHAPUS
// ================================
function changeQuantity(productId, change) {
  if (!cart[productId]) return;

  cart[productId] += change;

  // Jika jumlah menjadi 0, produk dihapus dari keranjang.
  if (cart[productId] <= 0) {
    delete cart[productId];
  }

  renderCart();
}

function removeFromCart(productId) {
  delete cart[productId];
  renderCart();
}

// ================================
// 6. MENGHITUNG TOTAL KERANJANG
// ================================
function getCartSummary() {
  const entries = Object.entries(cart);
  const quantity = entries.reduce((sum, [, qty]) => sum + qty, 0);
  const total = quantity * PRICE_PER_PORTION;

  return { entries, quantity, total };
}

// ================================
// 7. MENAMPILKAN ISI KERANJANG
// ================================
function renderCart() {
  const summary = getCartSummary();

  // Angka kecil di menu navigasi.
  cartCount.textContent = summary.quantity;

  // Total jumlah porsi dan harga.
  totalQuantity.textContent = `${summary.quantity} porsi`;
  totalPrice.textContent = formatRupiah(summary.total);

  // Tombol checkout hanya aktif jika ada pesanan.
  checkoutButton.disabled = summary.quantity === 0;

  if (summary.entries.length === 0) {
    cartItems.innerHTML = `
      <div class="empty-cart">
        <span class="empty-icon">🛒</span>
        <h3>Keranjang masih kosong</h3>
        <p>Yuk, pilih makanan favoritmu terlebih dahulu.</p>
        <a class="outline-button" href="#menu">Lihat Menu</a>
      </div>
    `;
    return;
  }

  cartItems.innerHTML = summary.entries.map(([productId, quantity]) => {
    const product = products.find(item => item.id === productId);
    const subtotal = quantity * PRICE_PER_PORTION;

    return `
      <div class="cart-row">
        <div class="cart-product">
          ${product.name}
          <small>${formatRupiah(PRICE_PER_PORTION)} / porsi</small>
        </div>
        <div class="quantity-control">
          <button type="button" data-minus="${productId}" aria-label="Kurangi ${product.name}">−</button>
          <strong>${quantity}</strong>
          <button type="button" data-plus="${productId}" aria-label="Tambah ${product.name}">+</button>
        </div>
        <div class="line-total">
          ${formatRupiah(subtotal)}
          <button class="remove-button" type="button" data-remove="${productId}" aria-label="Hapus ${product.name}">×</button>
        </div>
      </div>
    `;
  }).join("");
}

// Event delegation untuk tombol plus, minus, dan hapus.
cartItems.addEventListener("click", function(event) {
  const plusButton = event.target.closest("[data-plus]");
  const minusButton = event.target.closest("[data-minus]");
  const removeButton = event.target.closest("[data-remove]");

  if (plusButton) changeQuantity(plusButton.dataset.plus, 1);
  if (minusButton) changeQuantity(minusButton.dataset.minus, -1);
  if (removeButton) removeFromCart(removeButton.dataset.remove);
});

// ================================
// 8. CHECKOUT KE WHATSAPP
// ================================
function checkoutWhatsApp() {
  const summary = getCartSummary();

  // Mencegah checkout jika keranjang kosong.
  if (summary.entries.length === 0) {
    alert("Keranjang masih kosong. Silakan pilih menu terlebih dahulu.");
    return;
  }

  // Membuat daftar pesanan sesuai isi keranjang.
  const orderLines = summary.entries.map(([productId, quantity]) => {
    const product = products.find(item => item.id === productId);
    return `${quantity} Porsi ${product.name} = ${formatRupiah(quantity * PRICE_PER_PORTION)}`;
  });

  const message = [
    "Halo, saya ingin memesan:",
    "",
    ...orderLines,
    "",
    `Total: ${formatRupiah(summary.total)}`,
    "",
    "Terima kasih."
  ].join("\n");

  // Mengubah pesan menjadi format URL agar aman dikirim ke WhatsApp.
  const whatsappURL = `https://wa.me/${SELLER_WHATSAPP}?text=${encodeURIComponent(message)}`;

  // Membuka WhatsApp. Pembeli tetap perlu menekan tombol Kirim.
  window.open(whatsappURL, "_blank", "noopener,noreferrer");
}

checkoutButton.addEventListener("click", checkoutWhatsApp);

// ================================
// 9. MENJALANKAN WEBSITE
// ================================
document.getElementById("year").textContent = new Date().getFullYear();
renderMenu();
renderCart();

// untuk foto yang tidak muncul

function renderMenu() {
  menuGrid.innerHTML = products.map(product => `
    <article class="menu-card">
      <img
        src="${product.image}"
        alt="${product.name}"
        onerror="console.error('Gambar gagal dimuat:', this.src); this.alt='Gambar ${product.name} tidak ditemukan';"
      >

      <div class="menu-card-body">
        <h3>${product.name}</h3>

        <p class="price">
          ${formatRupiah(PRICE_PER_PORTION)} / porsi
        </p>

        <button
          class="add-button"
          type="button"
          data-add="${product.id}">
          + Tambah ke Keranjang
        </button>
      </div>
    </article>
  `).join("");
}

