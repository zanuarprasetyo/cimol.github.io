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

// Mengambil elemen popup nama customer
const customerModal = document.getElementById("customer-modal");
const customerForm = document.getElementById("customer-form");
const customerName = document.getElementById("customer-name");
const sendOrderButton = document.getElementById("send-order-button");
const closeModal = document.getElementById("close-modal");
const nameError = document.getElementById("name-error");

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
// 8. CHECKOUT DENGAN POPUP NAMA CUSTOMER
// ================================

// Ketika tombol checkout diklik, tampilkan popup.
checkoutButton.addEventListener("click", function() {

  const summary = getCartSummary();

  // Mencegah popup muncul jika keranjang kosong.
  if (summary.entries.length === 0) {
    alert("Keranjang masih kosong. Silakan pilih menu terlebih dahulu.");
    return;
  }

  // Tampilkan popup nama customer.
  customerModal.hidden = false;

  // Kosongkan input nama.
  customerName.value = "";

  // Nonaktifkan tombol kirim.
  sendOrderButton.disabled = true;

  // Sembunyikan pesan error.
  nameError.classList.remove("show");

  // Fokus otomatis ke input nama.
  setTimeout(() => {
    customerName.focus();
  }, 100);

});


// ================================
// 9. VALIDASI NAMA CUSTOMER
// ================================

customerName.addEventListener("input", function() {

  const name = customerName.value.trim();

  // Tombol aktif jika nama tidak kosong.
  sendOrderButton.disabled = name.length === 0;

  // Hilangkan pesan error jika nama sudah diisi.
  if (name.length > 0) {
    nameError.classList.remove("show");
  }

});


// ================================
// 10. TUTUP POPUP
// ================================

closeModal.addEventListener("click", function() {

  customerModal.hidden = true;

});

// Tutup popup jika customer mengklik area luar popup.
customerModal.addEventListener("click", function(event) {

  if (event.target === customerModal) {
    customerModal.hidden = true;
  }

});


// ================================
// 11. KIRIM PESANAN KE WHATSAPP
// ================================

customerForm.addEventListener("submit", function(event) {

  event.preventDefault();

  // Mengambil nama customer.
  const name = customerName.value.trim();

  // Validasi nama wajib diisi.
  if (name.length === 0) {

    nameError.classList.add("show");
    customerName.focus();

    return;
  }

  // Mengambil ringkasan keranjang.
  const summary = getCartSummary();

  if (summary.entries.length === 0) {
    alert("Keranjang masih kosong.");
    customerModal.hidden = true;
    return;
  }

  // Membuat daftar produk yang dipesan.
  const orderLines = summary.entries.map(([productId, quantity]) => {

    const product = products.find(item => item.id === productId);

    return `${quantity} Porsi ${product.name} = ${formatRupiah(quantity * PRICE_PER_PORTION)}`;

  });

  // Membuat format pesan WhatsApp.
  const message = [

    "Halo, saya ingin memesan:",
    "",
    `Nama Customer: ${name}`,
    "",
    "Daftar Pesanan:",
    ...orderLines,
    "",
    `Total Porsi: ${summary.quantity} porsi`,
    `Total Pembayaran: ${formatRupiah(summary.total)}`,
    "",
    "Terima kasih."

  ].join("\n");

  // Membuat URL WhatsApp.
  const whatsappURL =
    `https://wa.me/${SELLER_WHATSAPP}?text=${encodeURIComponent(message)}`;

  // Tutup popup.
  customerModal.hidden = true;

  // Arahkan customer ke WhatsApp penjual.
  window.open(whatsappURL, "_blank");

});


// ================================
// 9. MENJALANKAN WEBSITE
// ================================
document.getElementById("year").textContent = new Date().getFullYear();
renderMenu();
renderCart();
