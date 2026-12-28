# Fitur Portal Elevasi (Klien & Investor)

Ringkasan fitur aplikasi Portal untuk keperluan desain ulang. Sumber: kode repo `elevasi-client-portal`
branch `feature/portal-investor` (Desember 2026).

## Tech stack

| Bagian | Teknologi |
|---|---|
| Backend | Laravel 13, PHP 8.3, Inertia Laravel 3, Laravel Wayfinder (route TypeScript otomatis), Resend (email) |
| Frontend | React 19, TypeScript 5.7, Inertia React 3, Vite 8 |
| UI | Tailwind CSS v4, shadcn/ui (Radix UI: dialog, select, dropdown, tooltip, dll.), ikon Lucide, toast Sonner, grafik Recharts |
| Tampilan | Judul memakai font serif; tema terang / gelap / sistem |

**Sumber data**: Portal tidak punya database bisnis sendiri. Semua data dibaca dari ERP lewat API `api/v1/*`
(`app/Services/ErpApiClient.php`). Token login disimpan di session server dan tidak pernah sampai ke browser.
File (foto, video, MOU, bukti transfer, bukti belanja) dilayani lewat proxy Portal.

**Bahasa**: semua teks UI saat ini berbahasa Indonesia dan ditulis langsung di file `.tsx` (belum ada sistem
i18n). Pindah ke bahasa Inggris berarti mengganti teks di tiap halaman, atau memasang i18n dulu bila ingin dua
bahasa.

---

## Halaman login (bersama)

- Satu halaman dengan dua tab: **Klien** dan **Investor** (`/login?mode=investor` langsung membuka tab Investor).
- **Klien**: PIN 6 digit + nama orang yang sedang mengawasi (nama dicatat di audit ERP). PIN berlaku per proyek
  atau per kawasan, dibagikan oleh staf Elevasi.
- **Investor**: email + password (akun dibuat staf di ERP, menu Investor).
- Header setelah login: nama / lingkup yang login, menu pengguna, tombol keluar. Investor juga punya lonceng
  notifikasi.

---

## Portal Klien

### 1. Dashboard — Proyek Saya
- Kartu ringkasan: Total proyek, Sedang berjalan, Serah terima.
- Daftar kartu proyek: nama, lokasi, posisi tahap ("Tahap X/Y" + bar tahap), progres fisik proyek.
- PIN kawasan menampilkan semua proyek di kawasan itu.
- State kosong ("Belum ada proyek yang terhubung") dan state error sebagian ("Sebagian data tidak bisa dimuat").

### 2. Halaman proyek
- Kepala halaman proyek (nama, lokasi, tautan kembali ke Proyek Saya).
- Tab: **Laporan Harian · Dokumentasi · Belanja**. Tab Belanja hanya tampil bila staf menyalakannya di ERP.

### 3. Laporan Harian — daftar
- Saringan per bulan ("Semua bulan" atau bulan tertentu).
- Kartu per tanggal berisi ringkasan pekerjaan.
- Navigasi halaman (paginator).
- State kosong per proyek / per bulan.

### 4. Laporan Harian — detail
- Tanggal laporan, tombol kembali ke semua laporan.
- Cuaca: Pagi, Siang, Sore, Malam.
- Ringkasan Pekerjaan, Kendala, Catatan.
- Tenaga Kerja: PM dan tukang per peran (jumlah orang).
- Galeri foto & video dengan lightbox (video diberi ikon putar).

### 5. Dokumentasi
- Galeri semua foto & video proyek, dikelompokkan per tanggal ("Tanpa tanggal" untuk yang tidak bertanggal).
- Saringan: Semua / Foto / Video.
- Lightbox untuk melihat besar.

### 6. Laporan Belanja (opsional, dinyalakan staf)
- Saldo dompet proyek saat ini (tidak terpengaruh saringan tanggal).
- Saringan: dari tanggal – sampai tanggal, kategori, pencarian uraian/kategori.
- Grafik belanja harian.
- Tabel: Tanggal, Kategori, Uraian, Qty, Satuan, Harga Satuan, Jumlah, Sisa saldo — bisa diurutkan per kolom.
- Bukti belanja (foto/file) bisa dibuka.

### 7. Kurva S (disembunyikan)
- Halaman sudah ada (Kurva S mingguan: Uraian, Bobot, Volume), tetapi route-nya saat ini dialihkan ke
  Laporan Harian sehingga tidak tampil.

### 8. Pengaturan Tampilan
- Tema terang / gelap / sistem.

---

## Portal Investor

### 1. Beranda — Investasi
- Kartu ringkasan: modal berjalan, hak bagi hasil berjalan, jumlah investasi.
- Daftar investasi per MOU: proyek, nominal, tanggal mulai, bulan ke-berapa, persen hak bagi hasil, status.
- Navigasi: Investasi · Penawaran · Kalkulator.

### 2. Detail investasi
- Ringkasan angka: modal, sisa modal, hak bagi hasil sampai hari ini, persen bulan berjalan.
- Status proyek: fase & tahap, progres realisasi, grafik Kurva S, jadwal SPK (mulai – selesai).
- Tombol **Ajukan penarikan** (dialog: nominal modal yang ditarik + catatan; boleh sebagian).
- Riwayat penarikan: status Diajukan / Disetujui / Dibayar / Ditolak / Dibatalkan, tanggal jadwal, tanggal
  bayar, hak bagi hasil yang dibayar, alasan penolakan, bukti transfer; tombol Batalkan selama masih Diajukan.
- Daftar laporan harian PM yang sudah terkirim.
- Unduh MOU (scan bertanda tangan bila sudah diunggah staf, selain itu PDF buatan ERP).
- Investor **tidak** melihat biaya, belanja, maupun RAB.

### 3. Laporan harian (investor)
- Isi sama dengan detail laporan harian klien: cuaca, ringkasan pekerjaan, kendala, catatan, tenaga kerja,
  foto & video dengan lightbox.

### 4. Penawaran proyek
- Daftar penawaran: judul, proyek, minimal nominal, estimasi lama (bulan), batas waktu, status.
- Jawaban: **Berminat** (+ rencana nominal, minimal sesuai penawaran) atau **Tidak berminat**; jawaban bisa
  diubah selama penawaran dibuka.

### 5. Kalkulator hak bagi hasil
- Isi nominal + lama (bulan), tampil tabel per bulan: persen dan keuntungan.
- Aturan saat ini: 2% per bulan berjalan, maksimal 10% per MOU (angka diambil dari ERP).

### 6. Notifikasi
- Lonceng di header dengan badge jumlah belum dibaca.
- Halaman daftar notifikasi: penarikan disetujui / ditolak / dibayar, penawaran proyek baru.
- Tandai dibaca per notifikasi dan tandai semua dibaca.

### 7. Akun & password
- Data diri investor (nama, email, telepon, rekening).
- Ganti password (password lama, password baru, konfirmasi). Sesi di perangkat lain otomatis keluar.

---

## Daftar route halaman

| Route | Halaman |
|---|---|
| `/login` | Login Klien / Investor |
| `/dashboard` | Proyek Saya (klien) |
| `/projects/{id}/reports` | Laporan Harian — daftar |
| `/projects/{id}/reports/{report}` | Laporan Harian — detail |
| `/projects/{id}/documentation` | Dokumentasi |
| `/projects/{id}/belanja` | Laporan Belanja |
| `/settings/appearance` | Pengaturan Tampilan |
| `/investor` | Beranda investor |
| `/investor/investasi/{id}` | Detail investasi |
| `/investor/investasi/{id}/laporan/{report}` | Laporan harian (investor) |
| `/investor/penawaran` | Penawaran proyek |
| `/investor/kalkulator` | Kalkulator hak bagi hasil |
| `/investor/notifikasi` | Notifikasi |
| `/investor/akun` | Akun & password |
