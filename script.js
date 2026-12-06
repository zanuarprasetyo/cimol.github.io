
// ================================
// 1. DATA PRODUK DAN PENGATURAN
// ================================

// Harga semua produk adalah Rp5.000 per porsi.
const PRICE_PER_PORTION = 5000;

// Nomor WhatsApp penjual.
const SELLER_WHATSAPP = "6285236752423";

// Daftar menu.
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

// Elemen popup nama customer.
const customerModal = document.getElementById("customer-modal");
const customerNameInput = document.getElementById("customer-name");
const customerForm = document.getElementById("customer-form");
const sendOrderButton = document.getElementById("send-order-button");
const nameError = document.getElementById("name-error");


// ================================
// 3. FORMAT RUPIAH
// ================================

function formatRupiah(number) {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0
  }).format(number);
}


// ================================
// 4. MENAMPILKAN KARTU MENU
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
// 5. MENAMBAHKAN PRODUK KE KERANJANG
// ================================

function addToCart(productId) {

  if (!cart[productId]) {
    cart[productId] = 0;
  }

  cart[productId] += 1;

  // Memperbarui tampilan keranjang.
  renderCart();

  // Mengarahkan pelanggan ke bagian keranjang.
  document.getElementById("keranjang").scrollIntoView({
    behavior: "smooth",
    block: "start"
  });

}

// Event delegation tombol tambah.
menuGrid.addEventListener("click", function(event) {
  const addButton = event.target.closest("[data-add]");

  if (!addButton) return;

  addToCart(addButton.dataset.add);
});


// ================================
// 6. MENGUBAH JUMLAH / MENGHAPUS
// ================================

function changeQuantity(productId, change) {

  if (!cart[productId]) return;

  cart[productId] += change;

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
// 7. MENGHITUNG TOTAL KERANJANG
// ================================

function getCartSummary() {

  const entries = Object.entries(cart);

  const quantity = entries.reduce(
    (sum, [, qty]) => sum + qty,
    0
  );

  const total = quantity * PRICE_PER_PORTION;

  return { entries, quantity, total };
}


// ================================
// 8. MENAMPILKAN ISI KERANJANG
// ================================

function renderCart() {

  const summary = getCartSummary();

  // Angka di menu navigasi.
  cartCount.textContent = summary.quantity;

  // Total jumlah porsi dan harga.
  totalQuantity.textContent = `${summary.quantity} porsi`;

  totalPrice.textContent = formatRupiah(summary.total);

  // Checkout hanya aktif jika ada pesanan.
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

          <button
            type="button"
            data-minus="${productId}"
            aria-label="Kurangi ${product.name}">
            −
          </button>

          <strong>${quantity}</strong>

          <button
            type="button"
            data-plus="${productId}"
            aria-label="Tambah ${product.name}">
            +
          </button>

        </div>

        <div class="line-total">

          ${formatRupiah(subtotal)}

          <button
            class="remove-button"
            type="button"
            data-remove="${productId}"
            aria-label="Hapus ${product.name}">
            ×
          </button>

        </div>

      </div>
    `;

  }).join("");

}


// Event delegation tombol plus, minus, dan hapus.
cartItems.addEventListener("click", function(event) {

  const plusButton = event.target.closest("[data-plus]");
  const minusButton = event.target.closest("[data-minus]");
  const removeButton = event.target.closest("[data-remove]");

  if (plusButton) {
    changeQuantity(plusButton.dataset.plus, 1);
  }

  if (minusButton) {
    changeQuantity(minusButton.dataset.minus, -1);
  }

  if (removeButton) {
    removeFromCart(removeButton.dataset.remove);
  }

});


// ================================
// 9. MEMBUKA POPUP NAMA CUSTOMER
// ================================

function checkoutWhatsApp() {

  const summary = getCartSummary();

  // Mencegah checkout jika keranjang kosong.
  if (summary.entries.length === 0) {

    alert("Keranjang masih kosong. Silakan pilih menu terlebih dahulu.");

    return;
  }

  // Memastikan elemen popup tersedia.
  if (!customerModal || !customerNameInput) {

    alert("Popup nama customer belum tersedia. Periksa HTML Anda.");

    return;
  }

  // Membuka popup.
  customerModal.hidden = false;

  // Mengunci scroll halaman.
  document.body.style.overflow = "hidden";

  // Mengosongkan input nama.
  customerNameInput.value = "";

  // Menonaktifkan tombol kirim.
  sendOrderButton.disabled = true;

  // Mengembalikan teks tombol.
  sendOrderButton.textContent = "Kirim ke Penjual";

  // Menyembunyikan pesan error.
  nameError.style.display = "none";

  // Fokus ke input nama.
  setTimeout(() => {
    customerNameInput.focus();
  }, 100);

}


// ================================
// 10. MENUTUP POPUP NAMA CUSTOMER
// ================================

function closeCustomerPopup() {

  customerModal.hidden = true;

  document.body.style.overflow = "";

  customerNameInput.value = "";

  sendOrderButton.disabled = true;

  sendOrderButton.textContent = "Kirim ke Penjual";

  nameError.style.display = "none";

}


// Menutup popup jika pelanggan mengeklik area luar.
customerModal.addEventListener("click", function(event) {

  if (event.target === customerModal) {
    closeCustomerPopup();
  }

});


// ================================
// 11. VALIDASI NAMA CUSTOMER
// ================================

customerNameInput.addEventListener("input", function() {

  const customerName = customerNameInput.value.trim();

  // Tombol hanya aktif jika nama tidak kosong.
  sendOrderButton.disabled = customerName.length === 0;

  // Menghilangkan pesan error ketika nama diisi.
  if (customerName.length > 0) {
    nameError.style.display = "none";
  }

});


// ================================
// 12. MENGIRIM PESANAN KE WHATSAPP
// ================================

customerForm.addEventListener("submit", function(event) {

  event.preventDefault();

  // Mengambil nama customer.
  const customerName = customerNameInput.value.trim();

  // Validasi nama kosong atau hanya spasi.
  if (customerName.length === 0) {

    nameError.style.display = "block";

    customerNameInput.focus();

    return;
  }

  // Mengambil ulang data keranjang.
  const summary = getCartSummary();

  // Mencegah pengiriman jika keranjang kosong.
  if (summary.entries.length === 0) {

    alert("Keranjang Anda masih kosong.");

    closeCustomerPopup();

    return;
  }

  // Menonaktifkan tombol selama proses.
  sendOrderButton.disabled = true;

  sendOrderButton.textContent = "Menyiapkan Pesanan...";


  // Membuat daftar pesanan.
  const orderLines = summary.entries.map(([productId, quantity]) => {

    const product = products.find(item => item.id === productId);

    return `${quantity} Porsi ${product.name} = ${formatRupiah(quantity * PRICE_PER_PORTION)}`;

  });


  // Membuat format pesan WhatsApp.
  const message = [
    "HALO MBAK MILA, SAYA INGIN MEMESAN.",
    "",
    `Nama Customer: ${customerName}`,
    "",
    "DAFTAR PESANAN:",
    ...orderLines,
    "",
    "--------------------------------",
    `Total Porsi: ${summary.quantity} Porsi`,
    `Total Pembayaran: ${formatRupiah(summary.total)}`,
    "",
    "Terima kasih."
  ].join("\n");


  // Membuat URL WhatsApp.
  const whatsappURL =
    `https://wa.me/${SELLER_WHATSAPP}?text=${encodeURIComponent(message)}`;


  // Mengarahkan pelanggan ke WhatsApp.
  window.location.href = whatsappURL;

});


// ================================
// 13. MENJALANKAN WEBSITE
// ================================

// Menampilkan tahun otomatis pada footer.
document.getElementById("year").textContent = new Date().getFullYear();

// Menampilkan menu.
renderMenu();

// Menampilkan keranjang.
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

