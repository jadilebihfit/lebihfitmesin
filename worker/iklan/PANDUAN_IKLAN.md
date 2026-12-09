# Panduan VIDEO IKLAN @lebihfit (ads berbayar)

Ini **iklan**, bukan konten organik. Tujuannya orang **klik link dan beli**. Produk: ebook + tools **"Strategi Diet Hemat & Panduan Olahraga"** (ebook 149 halaman, 33 resep, tools/aplikasi hitung kalori, bonus kalender menu 90 hari ala warteg, daftar belanja 90 hari, tracker progres), harga **99 ribu sekali bayar**. Founder turun 30 kg (foto asli: `aset/before.png`, `aset/after.jpg`).

Gaya visual tetap gaya @lebihfit (baca `PANDUAN.md`: background gym kartun, judul kuning ber-outline, Bangfit, caption kata per kata), tapi **bintang utamanya bukti dan produk**: foto before-after, halaman ebook/kalender/daftar belanja asli, harga, tombol CTA. Bangfit jadi pemeran pendukung (kecil, bereaksi).

## Format script (WAJIB, semua funnel)
- Durasi **maksimal 45 detik**.
- **±30% depan = edukasi** (hook + satu insight), belum jualan.
- **Sisanya = jelasin isi produk** (ebook, tools, bonus), pakai preview asli.
- **CTA di akhir: "klik link di bawah"**.

## Funnel
- **TOF** (audiens dingin): hook bikin berhenti scroll, patahkan mitos di 30% depan, lalu masuk isi produk.
- **MOF** (pernah engage): demo isi produk (tools + ebook + bonus), "gue pakai ini".
- **BOF** (pernah klik link): isi paket + harga + dorongan beli sekarang. Tempo lebih cepat, padat.

## Aturan visual (WAJIB)
1. **Apa yang diucapkan VO = apa yang tampil**, tepat di katanya (`T('kata')`).
   - Sebut ebook / "149 halaman" / bab / resep / makanan warteg / mall / kopi / protein / program latihan / tracker → tampilkan **halaman PDF asli yang isinya cocok**, BESAR dan DIGULIR pakai `scrollHalaman()`: susun halaman-halaman yang relevan berurutan, lalu `titik` gulir tepat di kata yang disebut VO (mis. VO "rendang… ayam rica… tempe bacem" → gulir ke halaman resep rendang di T('rendang'), ke ayam rica di T('ayam'), dst) dan `sorot` (stabilo) bagian yang lagi dibahas. Cari halamannya di `hal/indeks.md` (pakai Grep, misal Grep "rendang" / "resep" / "TRACKER" di hal/indeks.md) dan LIHAT gambarnya (Read hal/<nama>/pNNN.jpg) buat nentuin fy sorot. Jangan asal halaman: isinya harus nyambung dengan kalimat VO.
   - Sebut "kalender menu 90 hari" → halaman dari `hal/kalender_menu_90_hari/`. Sebut "daftar belanja" / "paket budget 150 ribu" → `hal/daftar_belanja_90_hari/`.
   - Sebut "turun 30 kilo" / hasil founder → `beforeAfter()`.
   - Sebut harga "99 ribu" → `harga(540, y, '99 RIBU', ...)`. "seribu seratus per hari" → harga kecil `'RP1.100/HARI'`.
   - Isi paket diabsen satu-satu → `paket([[teks, T('kata')], ...])`.
   - "klik link di bawah" → `ctaKlik(t, T('klik'))` di scene terakhir (CTA iklan, BUKAN cta2 komen/share).
   - Sebut **tools/aplikasi/fitur aplikasi** (isi data badan / target kalori, cari makanan, setengah porsi, kalori kopi/mall, sisa kalori, checklist protein otomatis, Mode Gym + timer, program latihan / di rumah, progress mingguan, streak / konsistensi 13 minggu) → pakai **rekaman layar ASLI** `rekaman()` dari `aset/tools/`, BESAR (lebar 600–620, x 540, y 730). Baca **Timeline** tiap rekaman di bahan.md lalu set `dari` (detik mulai) supaya momen yang diucapkan VO (mis. "ketik rendang", "centang otomatis", "timer istirahat") tampil PAS di kata itu. Kalau kalimatnya panjang, sambung 2 potongan rekaman (pakai `until` di yang pertama). `zoom` boleh buat nyorot angka (target kalori, sisa kkal). `toolsKartu()` cuma kalau memang nggak ada rekaman yang cocok. **DILARANG menggambar tiruan layar aplikasi** (angka/menu/UI karangan) — ini iklan berbayar, tampilan palsu = menyesatkan.
   - **PREVIEW PRODUK WAJIB BESAR** (ini feedback klien: kekecilan). Halaman ebook/kalender/daftar belanja yang lagi dibahas = `scrollHalaman()` lebar 900 atau `halaman()` lebar ≥ 760 (portrait) / ≥ 960 (landscape). Rekaman tools = lebar ≥ 600. Ukuran kecil cuma boleh buat `tumpukan()` (ilustrasi "isinya banyak") atau ikon di daftar paket. Selama preview besar tampil: **jangan pakai titleAt** (bakal nabrak) — cukup `label` bawaan helper; Bangfit boleh kecil di pojok bawah (x≈940, y≈1150, s≤0.22) atau nggak usah.
2. Detik 0–3 = **Hook WTF**: visual paling nendang (judul besar + before-after, atau halaman/angka mengejutkan). Scene pertama mulai 0.
3. Ganti scene / elemen baru tiap **2–4 detik** (iklan lebih cepat dari organik). Ikuti segmen di `segmen.txt`: tiap baris script minimal 1 scene.
4. Area aman: konten y 480–1240, judul y≈420 (scene preview besar boleh pakai y 230–1240 tanpa judul). **Jangan taruh apa pun di y > 1250** (caption).
   Jangan tumpuk dua elemen besar (paket + harga, before-after + halaman) di waktu yang sama di area yang sama: pakai `until` di elemen lama. `paket()` maks 6 item, kalau ada harga di scene yang sama taruh harga di y≈560 dan paket mulai y≥700.
5. Teks di layar pakai angka (99 RIBU, 30 KG, 149 HALAMAN) walau VO-nya diucapkan pakai huruf.
6. Jangan nambah klaim yang nggak ada di script (diskon, garansi, testimoni orang lain, "terbatas").

## Helper iklan (sudah dimuat di halaman)
- `scrollHalaman([src,...], t, mulai, {titik:[[T('kata'), posisi], ...], sorot:[[T('kata'), idxHalaman, fyAtas, tinggi], ...], label, rasio, until, awal})` — **preview utama isi ebook/kalender/daftar belanja**: jendela 900×980 (x 540, y 730), halaman ditumpuk vertikal dan DIGULIR. posisi dalam satuan halaman (0 = atas hal. pertama, 1.4 = 40% ke bawah hal. kedua). Kalender pakai rasio 0.708.
- `halaman(src, x, y, lebar, t, mulai, {rasio, until, rot, zoom:{fx,fy,k,mulai,dur}, label, labelWarna})` — satu halaman PDF jadi kertas. Lebar ≥ 760 portrait (rasio ±1.414; x 540, y 730) / ≥ 960 landscape. Pakai `zoom` buat nyorot bagian yang dibahas.
- `tumpukan([src,...], x, y, lebar, t, mulai, {rasio, jeda, until})` — 3–5 halaman dikipas ("isinya banyak").
- `beforeAfter(t, mulai, {until, y, teks:'TURUN 30 KG'})` — dua foto asli berdampingan.
- `harga(x, y, '99 RIBU', t, mulai, {kecil:'SEKALI BAYAR', until})`.
- `paket([['EBOOK 149 HALAMAN', T('ebook')], ...], t, {y, until})` — maks 6 item.
- `toolsKartu(x, y, 'HITUNG KALORI', t, mulai, {ikon:'kalori'|'cari'|'gym'|'tracker'|'kalender'|'protein', until})`.
- `ctaKlik(t, mulai, 'KLIK LINK DI BAWAH', {y})`.
- `rekaman('aset/tools/<nama>', jumlahFrame, 540, 730, 620, t, mulai, {dari, until, speed, zoom:{fx,fy,k,mulai,dur}, label})` — rekaman layar aplikasi ASLI di bingkai HP besar (rasio 1.6). Daftar rekaman + jumlah frame + **Timeline** (detik berapa kejadian apa) ada di bahan.md. `dari` = detik rekaman yang diputar saat elemen muncul.
- Plus semua API di PANDUAN.md (titleAt, label, stampAt, pop, BF, ikon, dll).
- Pakai `until` biar elemen lama hilang sebelum elemen baru muncul di posisi yang sama.

## File yang kamu tulis
`vids.js`, `keys.json`, `thumb.js` (format sama dengan PANDUAN.md; thumbnail iklan: l1 + l2 = satu hook yang nyambung; harga hanya di BOF), `meta.json` (`{"slug":"...","judul":"<hook singkat>","musik":null}`).

## Background & kaos (otomatis, jangan diatur manual)
Background tiap scene dipilih OTOMATIS dari kata yang diucapkan di scene itu (rumah/home workout, dapur, warteg, RM padang, meja makan, kafe, mall, resto, kantor, pasar, minimarket, 4 jenis gym) — lihat `latar.js`. Kaos Bangfit juga otomatis beda tiap video. Jadi tema scene (`dark`/`teal`/`cream`/...) cukup buat warna; jangan gambar background sendiri dan jangan override warna kaos Bangfit.
