# Website Cimol Gaul – Cireng Isi

Website katalog dan pemesanan sederhana menggunakan HTML, CSS, dan JavaScript.

## Menjalankan di komputer
1. Buka folder ini di Visual Studio Code.
2. Buka `index.html` di browser, atau gunakan ekstensi Live Server.
3. Pilih menu, tambahkan ke keranjang, ubah jumlah porsi, lalu uji checkout WhatsApp.

## Mengganti foto
- Foto gerobak: ganti `assets/gerobak.jpg` dengan foto gerobak milik usaha.
- Foto produk: buka `script.js`, lalu ubah nilai `image` setiap produk dari file SVG ke foto JPG/PNG milik sendiri.
  Contoh: `image: "assets/cimol.jpg"`.
- Pastikan nama file dan huruf besar/kecil sama persis.

## Mengubah harga atau nomor WhatsApp
Buka `script.js`:
- Ubah `PRICE_PER_PORTION` untuk mengganti harga per porsi.
- Ubah `SELLER_WHATSAPP` menggunakan format internasional tanpa tanda + dan tanpa angka 0 di depan.
  Contoh nomor 087xxxxxxxxx menjadi 6287xxxxxxxxx.

## Publish gratis dengan GitHub Pages
1. Buat repository baru di GitHub, misalnya `website-cimol-gaul`.
2. Pilih Public.
3. Upload seluruh isi folder project ini (index.html, style.css, script.js, dan folder assets).
4. Buka Settings > Pages.
5. Pada Build and deployment, pilih Deploy from a branch.
6. Pilih branch `main`, folder `/ (root)`, lalu Save.
7. Tunggu proses publikasi selesai. GitHub akan menampilkan alamat website di halaman Pages.

Catatan:
- File utama harus bernama `index.html` dan berada di root repository.
- Setiap perubahan kode yang di-push atau di-upload ke branch yang dipilih akan dipublikasikan ulang.
- Website statis ini tidak menyimpan pesanan ke database. Pesanan diteruskan ke WhatsApp setelah pembeli menekan tombol Checkout dan kemudian tombol Kirim di WhatsApp.
