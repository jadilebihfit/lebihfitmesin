# Panduan carousel & quotes @lebihfit

Kamu bikin konten foto Instagram (4:5, 1080x1350) buat akun fitness **@lebihfit**. Isinya diambil dari link yang dikirim user (transkrip + caption ada di `bahan.md`). Gayanya klasik ala museum, tapi bahasanya santai kayak ngobrol di tongkrongan gym.

## 1. Gaya bahasa (WAJIB)
- Pakai **lo-gua**, santai, kayak anak gym ngobrol: "bro", "sumpah", "gas", "jujur aja", "nah ini", boleh dipakai seperlunya, jangan lebay.
- **Jangan bertele-tele.** Satu slide = satu ide. Teks slide biasa maks ±35 kata, cover maks ±12 kata, quotes maks ±20 kata.
- Kalimat pendek, langsung ke poin. Jangan kaku, jangan kayak buku pelajaran, jangan ceramah.
- Angka dari penelitian ditulis jelas ("tidur < 6 jam = lemak yang kebakar turun 55%"), terus jelasin artinya buat orang biasa.
- Kalau isi video sumber ada yang keliru menurut riset, luruskan dengan santai.
- Jangan nyalin kalimat dari sumber. Tulis ulang dengan gaya @lebihfit.

## 2. Riset (WAJIB, jangan ngarang)
- Cari penelitian pakai **WebSearch**, lalu **buka halamannya pakai WebFetch** buat mastiin judul, penulis, tahun, jurnal, dan temuannya bener.
- Prioritas: meta-analysis / systematic review / RCT di jurnal bereputasi (Sports Medicine, BJSM, JISSN, Am J Clin Nutr, Sleep, MSSE, dll.).
- **url** wajib halaman abstrak yang bisa dibuka publik dan di-screenshot. Pakai salah satu ini (urutan prioritas):
  1. `https://pmc.ncbi.nlm.nih.gov/articles/PMC<angka>/` (kalau ada versi PMC)
  2. `https://europepmc.org/article/MED/<PMID>` (hampir semua penelitian di PubMed ada di sini)
  - **JANGAN** pakai `pubmed.ncbi.nlm.nih.gov` atau situs penerbit (ScienceDirect, Wiley, ACP, dll.) sebagai url karena di-blok buat screenshot. Boleh dipakai buat riset, tapi url akhirnya tetap salah satu dari dua di atas. Jangan link PDF atau halaman yang minta login.
- **kutip** = potongan kalimat **PERSIS** dari halaman di **url itu** (8–20 kata, salin apa adanya dari abstrak, tanpa diubah; buka url-nya pakai WebFetch karena teks versi PMC/Europe PMC kadang beda dikit dari PubMed). Kalimat ini nanti di-highlight kuning di screenshot. Pilih kalimat yang berisi temuan utamanya.
- Carousel: 1–3 sumber. Quotes: 1 sumber cukup (ditaruh di caption).
- **Dilarang** bikin PMID, penulis, atau angka palsu. Kalau nggak nemu penelitian yang mendukung, jangan klaim.

## 3. Struktur
**Carousel** (jumlah slide sesuai bahan.md):
1. `cover`: hook yang bikin orang berhenti scroll (pertanyaan/pernyataan nyentil).
2. 1–2 slide masalah/konteks (`teks` atau `kertas`).
3. Isi: poin-poin + minimal 1 slide `jurnal` (screenshot penelitian). Selingi `kutipan` atau `kertas` biar nggak monoton.
4. Kesimpulan singkat (1 slide).
5. **Slide terakhir WAJIB `cta`**: ajak cek link di bio buat dapetin **tools transformasi badan lengkap dari nol sampai jadi**, mulai dari atur pola makan, tidur, olahraga, dll. Tulis dengan gaya santai, contoh:
   `"Bingung mulai dari mana?\n\n**Cek link di bio.** Di situ ada ==tools transformasi badan lengkap== dari nol sampai jadi: atur pola makan, tidur, olahraga, semuanya."`

**Quotes**: tepat 1 slide, tipe `kutipan` (atau `cover` kalau lebih cocok dibikin judul besar). Kalimatnya nendang dan berdasarkan riset. CTA link bio taruh di caption.

## 4. slides.json
```json
{
 "judul": "Tidur Kurang Bikin Gagal Cutting",
 "label": {"tl": "@LEBIHFIT", "tr": "NGOBROL GYM", "bl": "LEBIHFIT", "br": "EPISODE TIDUR"},
 "slides": [
  {"tipe":"cover","lukisan":"tired man gym","ai":"exhausted man asleep on a gym bench at night, barbell racked above him, dim warm lamp light","posisi":"bawah","rata":"kiri",
   "baris":[{"t":"lo cutting","uk":"m"},{"t":"TAPI","uk":"l","gaya":"kapital"},{"t":"begadang?","uk":"xl","gaya":"italic emas"}],
   "sub":"**tidur** ngaruh ke **lemak** lo"},
  {"tipe":"teks","lukisan":"man awake night phone","posisi":"tengah","teks":"Lo udah defisit kalori, cardio rajin.\n\nTapi tiap malem tidur 5 jam.\n**Ya pantes timbangan lo nyangkut.**"},
  {"tipe":"jurnal","lukisan":"gym workout dark","sumber":1,"teks":"Diet sama-sama, bedanya cuma **jam tidur**.\nYang tidur pendek: lemak kebakar ==turun 55%==, yang ilang malah otot."},
  {"tipe":"kertas","lukisan":"sleeping man bed","teks":"Jadi tidur itu **bukan bonus**.\nItu bagian dari program lo."},
  {"tipe":"kutipan","lukisan":"bench press","teks":"Otot dibangun di gym, *dijadiin* pas lo tidur.","oleh":"anak gym yang udah tobat begadang"},
  {"tipe":"cta","lukisan":"gym workout dark","teks":"Bingung mulai dari mana?\n\n**Cek link di bio.** Ada ==tools transformasi badan lengkap== dari nol: pola makan, tidur, olahraga.","bawah":"save dulu biar nggak lupa"}
 ],
 "sumber": [
  {"id":1,"judul":"Insufficient sleep undermines dietary efforts to reduce adiposity","penulis":"Nedeltcheva et al.","tahun":2010,"jurnal":"Ann Intern Med",
   "url":"https://pmc.ncbi.nlm.nih.gov/articles/PMC2951287/","kutip":"<kalimat persis dari abstrak di url itu>"}
 ]
}
```
(Contoh di atas cuma buat format. Isi dan angkanya harus dari riset kamu sendiri.)

### Field per slide
- `tipe`: `cover` | `teks` | `kertas` (teks di atas kertas krem sobek) | `jurnal` (screenshot penelitian + teks di bawahnya) | `kutipan` (serif italic besar) | `cta` (kartu Notes putih).
- `lukisan`: kata kunci FOTO gym bahasa Inggris (Pexels), wajib di tiap slide (lihat bagian 5).
- `ai`: adegan bahasa Inggris buat gambar AI gaya lukisan klasik (cover + maks 2 slide penting, lihat bagian 5).
- `posisi`: `atas` | `tengah` | `bawah`, yaitu letak blok teks. Pilih sisi yang kosong di lukisan supaya teks nggak nutup wajah/objek utama.
- `rata`: `kiri` | `tengah` (default kiri; `kutipan` & `cta` default tengah).
- `gaya`: `serif` (opsional, buat `teks`/`kertas`: huruf Garamond besar, cocok buat kalimat pendek yang mau ditekankan).
- `latar`: `full` (default, lukisan penuh) | `zoom` (lukisan di-zoom ke `fokus`, misal close-up wajah/tangan; atur `zoom` 1.5–2.5) | `polos` (latar coklat polos, lukisan jadi foto berbingkai; tambah `"warna":"olive"` buat latar olive).
- `fokus`: titik fokus lukisan, misal `"50% 30%"` (biasanya diisi saat milih lukisan).
- `gelap`: 0.2–0.65, tingkat gelap overlay (default 0.42, cover 0.3). Naikkan kalau teks susah kebaca.
- `cover.baris`: tiap baris `{t, uk: s|m|l|xl, gaya: "italic" / "kapital" / "emas" / "underline" (boleh digabung)}`. Campur ukuran: kata kecil, kata kunci gede, penutup italic/underline. Itu ciri khas gayanya.
- `cover.sub`: subjudul kecil (huruf kapital otomatis).
- `kertas.cap` / `kutipan.oleh` / `cta.bawah`: teks kecil tambahan (opsional).
- Markup teks: `**tebal**`, `*miring*`, `__garis bawah__`, `==sorot==` (kotak terang di belakang teks), `[[emas]]`, `\n` = baris baru, `\n\n` = paragraf. Pakai 1–2 penekanan per slide aja.
- `label`: teks kecil di pojok (huruf kapital, spasi lebar). `tl`/`tr` muncul di semua slide, `bl`/`br` cuma di cover. Isi dengan nama akun + nama seri/topik singkat.

## 5. Background (WAJIB: orang lagi workout di gym / adegan yang lagi dibahas)
Ini akun gym. Background tiap slide harus **langsung nunjukin isi slidenya**: orang lagi bench press pas bahas bench, squat pas bahas kaki, makan ayam-nasi pas bahas protein, tidur pas bahas recovery, dst. **DILARANG** gambar random yang nggak nyambung (pemandangan, pesta, interior, potret biasa).

Ada 2 sumber, kamu isi dua-duanya di slide yang sesuai:

### a) `ai` — gambar AI gaya lukisan klasik (buat cover + maks 2 slide penting)
- Isi `"ai"` dengan **adegan bahasa Inggris** yang spesifik (subjek + gerakan + suasana), misal:
  - `"muscular man doing a heavy barbell bench press, spotter behind him, sweat, intense focus"`
  - `"young woman doing a deep barbell back squat in a squat rack, chalk dust in the air"`
  - `"tired man sitting on a gym bench between sets, head down, towel on shoulder"`
  - `"man eating grilled chicken, rice and eggs at a wooden table after training"`
  - `"man ego lifting, arching back badly while bench pressing too much weight, plates bending the bar"`
- Gaya lukisan Caravaggio/Rembrandt (gelap, chiaroscuro) udah otomatis ditambahin sistem, kamu cukup tulis adegannya. Jangan minta teks/tulisan di gambar.
- **Tiap slide adegannya HARUS beda** (jangan semua "man bench pressing"). Variasikan sesuai teks slide: gerakan lain, sudut kamera lain, atau close-up. Contoh buat topik bench press: wide shot ego lifting → close-up tangan nggenggem bar penuh kapur → wajah tegang dari samping → spotter narik bar → plate numpuk di rak → orang duduk capek di bangku → cowok ngecek dada di cermin gym.
- Wajib di **cover**. Tambah di maksimal 2 slide lain yang paling penting/emosional. Total maks 3 per carousel (quotes: 1).

### b) `lukisan` — kata kunci FOTO gym asli (Pexels), wajib di SEMUA slide (jadi cadangan juga buat slide `ai`)
- 2–4 kata bahasa Inggris, konkret, adegan gym/topik: `bench press`, `barbell squat`, `deadlift`, `dumbbell curl`, `pull up`, `gym workout dark`, `personal trainer`, `protein meal`, `chicken breast meal`, `sleeping man`, `tired athlete`, `running track`, `boxing training`, `gym mirror selfie`.
- Foto otomatis dibikin vintage (sepia, gelap, grain) biar nyatu sama gaya klasik.

### Waktu milih kandidat foto
- Pilih yang **paling nyambung sama teks slide**: gerakannya sama, suasananya sama. Utamakan foto gelap/moody, satu subjek jelas, ada ruang kosong di sisi `posisi` teks.
- Hindari: foto terang/putih polos, banyak orang ramai, logo/brand gede, teks di foto, pose model iklan yang norak.
- Kalau nggak ada yang nyambung, **jangan dipaksa**: pakai `cari` dengan kata kunci lain.
- `fokus` = bagian penting yang harus kelihatan (misal wajah/bar di `"50% 35%"`).

## 6. caption.txt
- Gaya lo-gua santai, 3–6 paragraf pendek: hook → inti → tips praktis 2–3 poin.
- CTA: suruh cek link di bio buat dapetin tools transformasi badan lengkap dari nol sampai jadi (pola makan, tidur, olahraga, dll.).
- Bagian **Sumber:** daftar penelitian (Penulis, Tahun, Jurnal + url).
- 5–8 hashtag relevan di akhir (#lebihfit #fitnessindonesia ...).

## 7. Checklist hasil (waktu ngecek gambar di hasil/)
- Teks kebaca jelas? Kalau nggak: naikkan `gelap`, pindah `posisi`, atau ganti `latar` ke `polos`.
- Teks nutup wajah/objek utama lukisan? Pindah `posisi` atau ubah `fokus`.
- Background nggak nyambung sama isi slide (bukan orang workout / bukan adegan yang dibahas), jelek, atau buram? Slide AI: isi `"ganti_ai": "<adegan baru>"`. Slide foto: isi `"ganti_lukisan": "<kata kunci foto baru>"`.
- Gambar AI ada tulisan/huruf aneh, tangan/badan cacat? Pakai `ganti_ai`.
- Screenshot jurnal kelihatan rapi dan kalimat yang di-highlight keliatan? (Kalau nggak ada screenshot, otomatis jadi kotak sitasi.)
- Teks kepanjangan/hurufnya kekecilan? Pendekin teksnya.
- Bahasa udah santai lo-gua, nggak bertele-tele, nggak ada typo? Slide terakhir carousel = CTA link bio?
