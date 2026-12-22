# Handoff Desain — Portal Elevasi (Klien & Investor)

Folder ini berisi desain ulang Portal Elevasi untuk diimplementasikan di repo `elevasi-client-portal`
(Laravel 13 + Inertia React 3 + TypeScript + Tailwind v4 + shadcn/ui + Recharts).

## Cara membaca file `.dc.html`

- Tiap file `*.dc.html` = satu halaman. Isinya HTML biasa dengan inline style, ditambah beberapa tag template:
  - `<x-dc>` pembungkus halaman, `<helmet>` berisi font Google dan CSS kelas (hover, state, media query).
  - `<sc-for list="{{items}}" as="item">` = loop (`items.map(...)`).
  - `<sc-if value="{{cond}}">` = render kondisional.
  - `{{nama}}` = nilai dari `renderVals()` di blok `<script type="text/x-dc">` paling bawah.
  - Blok script itu = logika state & interaksi (class component). Anggap sebagai **spesifikasi perilaku**, lalu tulis ulang sebagai komponen React fungsional + hooks.
- File ini **tidak bisa dibuka langsung** di browser (butuh runtime editor). Gunakan sebagai referensi visual & perilaku, bukan untuk di-copy mentah.
- Semua angka, nama proyek, investor, dan laporan adalah **data contoh**. Data asli tetap dari ERP lewat `ErpApiClient`.
- `Mobile*.dc.html` hanya membungkus halaman desktop di lebar 390 px: semua halaman sudah responsif, tidak ada desain mobile terpisah.

## Pemetaan halaman → route

| File | Route | Catatan |
|---|---|---|
| `Login.dc.html` | `/login` (`?mode=investor` buka kartu Investor) | Pilih Klien/Investor = kartu besar, bukan tab |
| `KlienDashboard.dc.html` | `/dashboard` | Jadwal paralel proyek + panel detail |
| `LaporanHarian.dc.html` | `/projects/{id}/reports` | Kalender heatmap + pratinjau + daftar ringkas |
| `LaporanDetail.dc.html` | `/projects/{id}/reports/{report}` dan `/investor/investasi/{id}/laporan/{report}` | Lightbox foto/video |
| `Dokumentasi.dc.html` | `/projects/{id}/documentation` | Galeri masonry (CSS columns), filter Semua/Foto/Video |
| `Belanja.dc.html` | `/projects/{id}/belanja` | Grafik Sisa saldo / Belanja harian, tabel bisa diurutkan |
| `InvestorBeranda.dc.html` | `/investor` | Lini masa MOU (5 blok bulan), dropdown notifikasi |
| `DetailInvestasi.dc.html` | `/investor/investasi/{id}` | Kurva S, riwayat penarikan, dialog Ajukan penarikan |
| `Penawaran.dc.html` | `/investor/penawaran` | Master–detail: daftar kiri, detail + jawaban kanan |
| `Kalkulator.dc.html` | `/investor/kalkulator` | Rate & batas diambil dari ERP, bukan hardcode |

Belum didesain: halaman penuh Notifikasi, Akun & password, Pengaturan Tampilan. Ikuti pola shell yang sama.

## Token desain (masukkan ke Tailwind v4 `@theme`)

Warna:

| Token | Nilai | Pakai untuk |
|---|---|---|
| `bg` | `#0C0D0F` | latar halaman |
| `sidebar` | `#111316` | sidebar, panel sekunder |
| `surface` | `#15171B` | panel/kartu |
| `surface-2` | `#1A1D22` | hover, kartu di dalam panel |
| `border` | `#24272E` (kuat: `#2A2E35`) | garis |
| `text` | `#F4F4F2` | teks utama |
| `text-2` | `#C9CDD3` | teks sekunder |
| `muted` | `#9BA1AA` | label, keterangan (kontras ≥ 4.5:1 di atas `surface`) |
| `accent` | `#FFD23F` (hover `#FFDD66`) | aksi utama, progres, state aktif; teks di atasnya `#0C0D0F` |
| `success` | `#4ADE80` | serah terima, dibayar, imbal hasil |
| `info` | `#7DD3FC` | cuaca berawan, kategori Operasional, label ME |
| `renov` | `#C4B5FD` | label Renovasi |
| `warn` | `#FB923C` | penanda kendala |
| `danger` | `#F87171` / teks `#FCA5A5` | ditolak, batalkan |

Tipografi (Google Fonts):
- Judul/angka besar: **Bricolage Grotesque** 700–800, `letter-spacing` −0.03 s/d −0.05em.
- Teks: **Inter** 400–700.
- Angka, tanggal, label kecil huruf kapital: **JetBrains Mono** 400–700.

Bentuk: radius panel 24–26 px, kartu kecil 14–18 px, tombol 12–16 px, chip `999px`. Target sentuh minimal 44 px.

Catatan: desain ini tema gelap saja. Aplikasi sekarang punya terang/gelap/sistem; varian terang belum didesain.

## Shell & layout

- Desktop: sidebar 248 px (logo, kartu PIN kawasan / profil investor, menu, keluar) + konten fluid (`max` ~1100 px, padding `clamp(20px, 4vw, 44px)`).
- `< 860px`: sidebar menyusut jadi bar atas. Klien: info kawasan & daftar proyek disembunyikan, tersisa logo + tombol kembali/keluar. Investor: menu jadi baris yang bisa digeser horizontal.
- Semua grid memakai `flex-wrap` / `repeat(auto-fit, minmax(...))`, jadi tidak perlu banyak breakpoint.

## Komponen → shadcn/Recharts

| Di desain | Implementasi |
|---|---|
| Segmented control (filter status, Foto/Video, jenis grafik) | `ToggleGroup` |
| Dialog Ajukan penarikan | `Dialog` + validasi nominal ≤ sisa modal |
| Toast "Pengajuan terkirim" | Sonner (sudah dipakai) |
| Dropdown notifikasi | `Popover` |
| Tabel belanja / riwayat penarikan | `Table` di dalam wrapper `overflow-x-auto` |
| Kurva S, grafik sisa saldo, belanja harian, bar kalkulator | Recharts (`LineChart`/`AreaChart`/`BarChart`) dengan warna token di atas |
| Cincin progres | CSS `conic-gradient` (lihat markup) atau `RadialBarChart` |
| Lightbox | `Dialog` layar penuh dengan navigasi kiri/kanan + keyboard |

## Data yang perlu dicek / ditambah di ERP API

1. **Jadwal paralel (Dashboard Klien)** butuh `tanggal_mulai` & `tanggal_selesai` per proyek, plus daftar nama tahap per proyek (jumlah tahap bisa beda). Saat ini jadwal SPK baru disebut untuk Investor.
2. **Jenis pekerjaan proyek** (Bangun baru / ME / Renovasi) untuk label di dashboard.
3. **Kalender laporan** butuh jumlah tenaga kerja per laporan (sudah ada) dan penanda kendala (field Kendala tidak kosong).
4. **Grafik sisa saldo** dihitung dari saldo awal dompet + belanja per hari (kolom "Sisa saldo" sudah ada di tabel).
5. **Lini masa MOU** memakai aturan 2%/bulan maks 10%. Hitung jumlah blok dari `batas / rate` yang dikirim ERP, jangan hardcode 5.

## Prompt contoh untuk Claude Code

> Baca `docs/design/HANDOFF.md` dan semua file `docs/design/*.dc.html`. Mulai dari token di Tailwind `@theme` dan
> komponen layout (sidebar klien & investor). Lalu implementasikan halaman `/dashboard` sesuai
> `KlienDashboard.dc.html` memakai data dari controller yang sudah ada. Jangan copy markup mentah; tulis ulang sebagai
> komponen React + Tailwind + shadcn. Daftar dulu field data yang belum tersedia dari ERP sebelum menulis kode.
