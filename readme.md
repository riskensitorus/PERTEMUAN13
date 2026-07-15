# 📝 GeoProfile Pro - Misi 13: Native Power App

## 👤 Identitas Pengembang
- **Nama** : RISKEN SITORUS
- **NIM** : 243303621292

---

> Aplikasi **"GeoProfile Pro"** adalah aplikasi manajemen kartu profil berbasis lokasi tingkat lanjut (*Native Advanced ProfileCard*) yang dibangun di atas platform **React Native** dan **Expo SDK**. Aplikasi ini mengintegrasikan interaksi hardware perangkat keras secara mendalam melalui modul kamera, galeri foto, koordinat GPS presisi tinggi, enkapsulasi izin sistem (*permission interceptor*), manajemen data persisten lokal, serta integrasi eksternal *weather forecasting API* untuk portofolio berskala profesional.

## Deskripsi Aplikasi
Aplikasi ini dikembangkan sebagai pemenuhan Tugas Mingguan Misi 13 dengan fokus arsitektur pada penanganan fitur *hardware native* perangkat secara aman (*graceful handling*). Aplikasi ini mampu berinteraksi langsung dengan sensor GPS dan kamera ponsel fisik, melakukan konversi data koordinat menjadi nama wilayah geografis nyata secara asinkron, serta mengamankan seluruh preferensi profil pengguna secara permanen di dalam memori lokal perangkat.

---

## Fitur yang Diimplementasikan

### ✅ Requirement Wajib (Level 1 — Core)
- [x] **Native Hardware Access** — Integrasi mendalam dengan modul kamera, galeri media, dan sensor GPS perangkat keras untuk pengambilan data *real-time*.
- [x] **Secure Permission Flow Check** — Mekanisme interseptor perizinan yang ketat melalui validasi status asinkron (`status === 'granted'`) sebelum membuka akses hardware.
- [x] **Graceful Denial Exception Handling** — Penanganan penolakan izin dari pengguna secara elegan menggunakan dialog `Alert` ramah tanpa memicu *system crash*.
- [x] **Asset Response Interceptor** — Melakukan pengecekan validitas pembatalan aksi media melalui objek `!hasil.canceled` serta penarikan URI gambar yang aman via `assets[0].uri`.
- [x] **High-Accuracy GPS Coordinate Fetching** — Pengambilan titik garis lintang (*latitude*) dan garis bujur (*longitude*) menggunakan modul lokasi presisi tinggi.
- [x] **Strict Dimension UI Rendering** — Layout visual hasil tangkapan gambar dan koordinat yang rapi dengan dimensi `<Image>` statis teroptimasi untuk mencegah *layout shifting*.

### ⭐ Fitur Pengembangan (Level 2 — Intermediate)
- [x] 📸 **Dual Media Resource Provider** — Menyediakan opsi fleksibel bagi pengguna untuk memperbarui gambar profil baik melalui jepretan langsung kamera (`launchCameraAsync`) maupun galeri foto (`launchImageLibraryAsync`).
- [x] 📍 **Synchronized Photo & Geo-Data Binding** — Menggabungkan data visual (foto) dan data spasial (koordinat GPS) ke dalam satu kesatuan objek state profil.
- [x] 💾 **Local Profile Persistence via AsyncStorage** — Menyimpan stringifikasi data profil secara terenkapsulasi ke dalam memori lokal untuk dimuat secara otomatis saat siklus hidup (*lifecycle*) aplikasi dimulai kembali.
- [x] 🗺️ **External Deep Linking Maps Navigator** — Tombol tautan eksternal terproteksi memanfaatkan `Linking.canOpenURL` untuk membuka titik koordinat presisi langsung di dalam aplikasi Google Maps.
- [x] 🔁 **System Settings Redirect System** — Akses langsung untuk mempermudah pengguna memulihkan izin yang ditolak secara instan menuju pengaturan sistem operasi melalui `Linking.openSettings()`.

### 🚀 Fitur Unggulan (Level 3 — Advanced Production Bonus)
- [x] 🌤️ **Real-Time Weather API Integration** — Sinkronisasi koordinat GPS lokal dengan *Open-Meteo REST API* untuk menampilkan data temperatur dan kecepatan angin terkini secara akurat.
- [x] 🛡️ **Custom UI Priming Permission Screen** — Lapisan layar edukasi (*overlay screen*) transparan yang muncul untuk memberikan penjelasan fungsionalitas kepada pengguna sebelum kotak dialog izin sistem operasi ditampilkan.
- [x] 🗺️ **Asynchronous Reverse Geocoding** — Mengonversi data mentah koordinat lintang dan bujur menjadi string alamat nama jalan serta wilayah administratif menggunakan `Location.reverseGeocodeAsync`.
- [x] ⚙️ **Comprehensive app.json Meta Configuration** — Konfigurasi penuh pada manifes `app.json` meliputi `NSCameraUsageDescription`, `NSPhotoLibraryUsageDescription`, dan `NSLocationWhenInUseUsageDescription` demi kepatuhan kebijakan privasi sistem operasi target.
- [x] 🗑️ **Independent Structural Profile Reset** — Menyediakan dua metode penghapusan data: Tombol hapus foto mandiri untuk merestore avatar ke *placeholder*, serta tombol pembersihan total memori lokal `AsyncStorage`.

---

## Tech Stack
- React Native + Expo Go (HP Fisik Android/iOS)
- Expo Image Picker & Expo Location (Native Hardware SDK)
- Open-Meteo API (Weather Data Integration)
- @react-native-async-storage/async-storage
- StyleSheet Component Architecture (Elegant Slate & Cobalt Theme)
- JavaScript (ES6+)

---

## Screenshots (Test Cases Dokumentasi)

<div align="center">
  <table border="0">
    <tr>
      <td align="center"><b>1. Tampilan Awal Proyek (Initial State)</b></td>
      <td align="center"><b>2. Priming Screen & Izin Sistem</b></td>
    </tr>
    <tr>
      <td align="center">
        <img src="./gamabr1.jpeg" width="240" />
      </td>
      <td align="center">
        <img src="./WhatsApp Image 2026-07-16 at 00.23.21 (1).jpeg" 
        width="240" />
      </td>
    </tr>
    <tr>
      <td align="center"><b>3. Penanganan Penolakan Izin (Denial Flow)</b></td>
      <td align="center"><b>4. Fitur Berhasil Dimuat (Success State)</b></td>
    </tr>
    <tr>
      <td align="center">
        <img src="./WhatsApp Image 2026-07-16 at 00.23.21 (2).jpeg" width="240" />
      </td>
      <td align="center">
        <img src="./WhatsApp Image 2026-07-16 at 00.23.22.jpeg" width="240" />
      </td>
    </tr>
  </table>
</div>

---

## Cara Menjalankan Secara Lokal
1. **Clone repositori ini**:
   ```bash
   git clone [https://github.com/tris-aja/geoprofile-pro.git](https://github.com/riskensitorus/PERTEMUAN13.git)
   ```

2. **Masuk ke direktori project**:
```bash
cd profile-card
```

3. **Install dependensi**:
```bash
npm install
```

4. **Jalankan project**:
```bash
npx expo start
```

5. **Scan QR Code menggunakan aplikasi Expo Go di HP fisik Anda.**

> ⚠️ **Catatan Penting Pengujian Fitur Native:**
> Fitur perangkat keras seperti Kamera dan GPS membutuhkan hardware nyata. Pastikan GPS pada smartphone Anda telah aktif saat menekan tombol pembaruan lokasi.

---

## Link Expo Snack

Aplikasi ini dapat dicoba dan diinteraksikan secara langsung tanpa instalasi lokal melalui tautan resmi Expo berikut:
👉 [hhttps://snack.expo.dev/@risken192/pertemuan13](https://snack.expo.dev/@risken192/pertemuan13)

> 💡 **Nota Pengujian Snack:** Untuk menguji fungsionalitas fitur native (Kamera, Galeri, dan GPS) secara optimal pada tautan Snack, mohon pindai QR Code yang tersedia menggunakan aplikasi **Expo Go** pada perangkat HP fisik Anda, bukan melalui *Web Preview* browser laptop/PC.
