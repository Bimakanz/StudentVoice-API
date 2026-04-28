# 📢 StudentVoice

> *Menyuarakan cerita, berbagi kenangan, dan tetap update dengan dunia sekitarmu.*

Selamat datang di **StudentVoice**! Ini adalah platform jejaring sosial modern dan portal berita yang dibangun khusus dengan desain antarmuka (*UI*) yang elegan, performa tinggi, dan fitur yang melimpah. 

Proyek ini menggunakan arsitektur **Terpisah (Decoupled)** yang membagi *Backend* dan *Frontend* menjadi dua lingkungan/repositori yang berbeda.

---

## 🏗️ Arsitektur Teknologi

Aplikasi ini ditenagai oleh kombinasi teknologi modern:

### 📱 Frontend (React Native + Expo)
- **Framework:** Expo & React Native.
- **Navigasi:** Expo Router (File-based routing) untuk navigasi tab dan layar yang sangat mulus.
- **Desain UI:** Komponen dirakit kustom dengan memperhatikan detail (elevasi bayangan, *border-radius*, palet warna dinamis) serta dihias menggunakan *font* **Plus Jakarta Sans** agar terlihat premium.
- **State & Data:** Menggunakan React Hooks modern (`useState`, `useCallback`, `useFocusEffect`) dan AsyncStorage untuk manajemen sesi.
- **Konektivitas Eksternal:** Mengambil berita secara *real-time* dari RSS Feed (CNN Indonesia) yang diformat menjadi JSON.

### ⚙️ Backend (Laravel)
- **Framework:** Laravel (PHP).
- **Autentikasi:** Laravel Sanctum (Token-based API authentication).
- **Fungsi Utama:** Menyediakan RESTful API untuk Registrasi, Login, Manajemen Profil (Nama, Email, Bio, Avatar), dan interaksi postingan (Upload Gambar, *Like*, *Repost*).
- **Database:** MySQL.

---

## ✨ Fitur Unggulan

1. **Jejaring Sosial Interaktif**
   - Buat postingan dengan teks dan gambar (*Create Post*).
   - Berikan *Like* dan bagikan ulang (*Repost*) cerita teman-temanmu.
   - Halaman detail postingan yang reaktif dan *clean*.

2. **Explore: Portal Berita Dinamis**
   - Halaman sentral untuk menjelajahi berita-berita viral saat ini.
   - **Horizontal Trending Carousel**: Menggeser berita terpanas bergaya *cover image* besar dengan lencana kategori.
   - **Vertical Lazy Load**: Daftar berita terbaru berformat daftar (list) vertikal yang dioptimalkan agar tidak patah-patah (*lag*) saat di-scroll.

3. **Manajemen Profil & Kenangan**
   - *Masonry-style grid layout* untuk menampilkan semua "Kenangan" (postingan bergambar) yang pernah diunggah.
   - Edit Profil instan (*Nama, Email, Bio*) dengan form validasi dan Modal Notifikasi Sukses kustom yang sangat interaktif.
   - Fitur unggah/ganti foto profil (*Avatar*) langsung dari galeri HP.

---

## 🚀 Cara Menjalankan Proyek Ini (Local Setup)

Karena arsitekturnya terpisah, kamu perlu menyalakan kedua *server* secara bersamaan agar aplikasi dapat berkomunikasi.

### Langkah 1: Jalankan Backend (Laravel)
1. Buka terminal dan arahkan ke folder Laravel (`StudentVoice`).
2. Pastikan servis database MySQL milikmu menyala (bisa menggunakan XAMPP, Laragon, dsb).
3. Jalankan perintah dewa ini:
   ```bash
   composer run dev
   ```
   *(Skrip ini biasanya akan menyalakan server di `localhost:8000`, worker untuk queue, dll).*

### Langkah 2: Konfigurasi IP Jaringan
Agar emulator atau HP-mu bisa mengambil data dari komputermu, hindari penggunaan `localhost`.
1. Buka terminal baru, ketik `ipconfig` (Windows) atau `ifconfig` (Mac/Linux), dan temukan **IPv4 Address** yang aktif (contoh: `172.16.0.95`).
2. Buka kode Frontend (`Studentpoice`) dan buka file `constants/api.ts`.
3. Ubah *endpoint* target menjadi IP-mu:
   ```typescript
   export const API_BASE_URL = 'http://172.16.0.95:8000/api';
   ```

### Langkah 3: Jalankan Frontend (React Native / Expo)
1. Buka terminal di folder Frontend (`Studentpoice`).
2. Mulai *bundler* dengan perintah:
   ```bash
   npm start
   ```
3. Buka aplikasi **Expo Go** di ponselmu dan pindai kode QR yang muncul, atau tekan tombol `a` di terminal untuk membukanya di Emulator Android.

---

## 🎨 Filosofi Desain
Kami sangat tidak setuju dengan UI aplikasi yang kaku! Oleh karena itu, aplikasi ini menghindari penggunaan komponen standar mentah (*default components*). Setiap *Card*, tombol, bar pencarian, hingga notifikasi telah didesain sedemikian rupa dengan *border radius* melengkung, ikon yang seragam, dan tata letak hierarki visual yang jelas untuk memastikan kenyamanan dan pengalaman kelas atas bagi para penggunanya.

---
**Dirancang dan diselesaikan dengan bangga. 💻✨**
