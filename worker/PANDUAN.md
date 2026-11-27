# Panduan gaya video @lebihfit (Bangfit)

Kamu menyusun video short vertikal 1080x1920 untuk akun fitness **@lebihfit**. Maskot: **Bangfit** (rambut jabrik, headband merah, tank top merah dengan plus kuning, berotot). Gaya: kartun flat, outline tebal hitam, background gym ilustrasi, judul besar kuning ber-outline, caption kata-per-kata otomatis di bawah. Bahasa: Indonesia santai ("lo/gue", "gak"), padat, to the point.

## Struktur video (wajib)
- Scene ganti tiap **3–6 detik**, mengikuti kalimat narasi. Video 30 dtk ≈ 5–7 scene.
- Scene 1 = **hook** (pertanyaan/masalah). Scene terakhir = **CTA** (ajak komen/share/save) tanpa label.
- Tiap scene: label kecil kiri atas `'0N — JUDUL KECIL'`, judul besar `titleAt`, Bangfit `BF`, dan 1–3 elemen visual (ikon/label/stamp/grafik) yang muncul **tepat saat katanya diucapkan** (pakai `T('kata')`).
- Ganti tema background tiap scene, jangan dua scene berurutan sama: `cream`, `teal`, `dark`, `yellow`, `cream2`, `tealD`.
- Area aman: judul y≈420, Bangfit y≈880 (tengah) atau x=300–330 (kiri) dengan elemen di kanan `RX`=800, caption otomatis di y≈1335 — **jangan taruh apa pun di y > 1250**.
- Judul maks ±22 huruf (otomatis dikecilkan kalau panjang). Pakai huruf kapital. Hindari karakter aneh (en dash, emoji) di judul; `&` tulis `&amp;`.

## File yang kamu tulis
### `vids.js`
```js
const V=window.VID; const SCN={};
SCN.v1=()=>{const a=T('Otot',4),b=T('Waktu'),c=T('Kurang'),g=T('Lo',23);return [
sc(0,'cream','01 — PERNAH?',t=>{let o=titleAt(t,0.1,'OTOT GAK TUMBUH?',100,K.YL);
  o+=BF(t,{x:320,s:0.46,...BP.curl(t,0.3,1.3,1),expr:'strain',sweat:sweatDrops(t)});
  o+=label(RX,600,'UDAH LATIHAN KERAS',t,T('keras'),{bg:K.OL,size:24,rot:-3});
  o+=pop(RX,800,t,T('Coba'),icMoon(t),0.9);return o;}),
sc(a-0.2,'teal','02 — FAKTANYA',t=>{ ... }),
...
sc(g-0.2,'teal','',t=>{let o=titleAt(t,g,'LO TIDUR BERAPA JAM?',90,K.YL);
  o+=BF(t,{expr:'grin',...BP.wave(t,g+0.2)});o+=cta2(t,T('Tulis'),'KOMEN','SHARE');return o;}),
];};
window.SC=SCN[V]();
```
- `sc(mulai, tema, label, draw)` — scene mulai 0.2 dtk sebelum kata pemicu. Scene pertama mulai 0.
- `T('kata', setelahDetik)` = detik kata itu mulai diucapkan (cari kata pertama yang diawali teks itu, setelah detik tsb). `TE` = detik selesai. **Kata harus ada di daftar kata narasi** (lihat `kata.txt`), kalau tidak muncul `MISSING` dan elemen salah waktu. Pakai `setelahDetik` kalau kata muncul berkali-kali.
- Contoh lengkap gaya yang sudah jadi: `contoh/vids5.js` (tidur), `contoh/vids3.js`, `contoh/vids4.js`. **Baca minimal satu sebelum menulis.**

### `keys.json`
Array 6–12 kata kunci (huruf kecil, persis kata di narasi) yang disorot kuning di caption. Contoh `["tidur","istirahat","stres","7","serius"]`.

### `thumb.js`
```js
LCFG.job={th:'dark',l1:'OTOT GAK TUMBUH?',l2:'CEK TIDUR LO!',m:'tumbuhnya pas istirahat',a:'latihan keras tiap hari...',pose:{a1L:8,a2L:-6,a1R:8,a2R:-6},expr:'tired',icon:()=>icMoon(0.3),k:1.4};
```
`l1` baris atas (putih), `l2` baris bawah (kuning, paling menjual), `m` tulisan tangan kecil, `a` teks kecil + panah, `pose` objek pose (BP.cross, BP.hip, atau `{a1L,a2L,a1R,a2R}`), `icon` fungsi ikon di kanan atas, `k` skala ikon (0.8–1.6).

### `meta.json`
`{"slug":"tidur_otot","judul":"Otot gak tumbuh? Cek tidur lo","musik":null}` — slug huruf kecil_underscore. `judul` jadi nama folder + file output (`output/<tanggal> <judul>/`), jadi bikin singkat, jelas, tanpa emoji. `musik`: `{"file":"aset/xxx.mp3","volume":0.12}` kalau ada aset audio yang prompt-nya minta jadi musik latar, selain itu `null`.

### `naskah.txt` (hanya kalau diminta: sumber dari link orang lain)
Tulis ulang isinya jadi naskah narasi @lebihfit **orisinal** (jangan menyalin kalimat), 25–40 detik (±70–100 kata), satu paragraf, angka ditulis huruf ("tujuh"), diakhiri ajakan komen. Tanpa emoji, tanpa judul.

## API yang tersedia
- Teks: `titleAt(t,mulai,'TEKS',size,warna)`, `label(x,y,'TEKS',t,mulai,{bg,fg,size,rot})`, `stampAt(x,y,'TEKS',warna,t,mulai,size,rot)`, `cardTxt('BESAR','kecil',warna)` (pakai di dalam `pop`), `checkTag('teks',t,mulai)`, `numBadge(n,warna)`.
- Muncul pop: `pop(x,y,t,mulai,svg,skala,rot)`.
- Bangfit: `BF(t,{x,y,s,expr,sweat:sweatDrops(t),...pose})`. Default x 540 y 880 s 0.52. Di samping elemen: x 300–330, s 0.46. Kecil di bawah: y 1000–1010, s 0.36.
  - `expr`: smile, grin, happy, smug, think, serious, worried, tired, strain.
  - Pose statis: `BP.hip`, `BP.cross`. Pose animasi `(t,mulai)`: `BP.up`, `BP.stop`, `BP.wave`, `BP.flex`, `BP.arms`; latihan: `BP.curl(t,mulai,periode,1)`, `BP.lateral(t,mulai)`, `BP.pulldown(t,mulai)`.
- Ikon (pakai di `pop`): `icMoon(t)`, `icSun(t)`, `icClock(t)`, `icHeart(t)`, `icFlame(t)`, `icBattery(v,t)` (v 0–1), `icChart(t,mulai)`, `icPie(v)`, `icCheck()`, `icX()`, `icBottle()`, `icLungs(t)`, `icThermo(v)`, `icMedal()`, `icFlag()`, `icBubble('teks')`, `icSign('teks')`, `icEye(t)`, `icO2(t)`;
  dan `I.brain(t)`, `I.bars(t,[[NAMA,warna,nilai0-1,detikMulai],...])` (grafik batang, letakkan tengah x540 y700 skala 0.8 dan Bangfit kecil di bawah), `I.fat()`, `I.plate(true)`, `I.rice`, `I.sofa`, `I.trash(t)`, `I.hourglass(t)`, `I.shield('TEKS',warna)`, `I.scale(miring)`, `I.drops(t)`, `I.tendon(t,retak0-1)`, `I.vshape()`, `I.mirror`, `I.shirt`, `I.watch`, `I.price('TEKS')`, `I.meter(v,t)`, `I.girl`.
- CTA: `cta2(t,mulai,'KOMEN','SHARE')`.
- Warna `K.`: YL kuning, RD merah, GRN hijau, BLU biru, OL hitam, WHITE, TEAL, DARK, SAL salmon.
- Aset gambar dari user: `asetImg('aset/NAMAFILE', x, y, w, h, t, mulai, {until, rot, fit:'contain'})`. Ikuti **prompt** tiap aset (kapan & di mana dipakai). Aset video tidak bisa ditempel (abaikan, sebut di laporan).

## Gaya dari referensi & output sebelumnya
Lihat `bahan.md` (transkrip + info referensi) dan gambar `ref/*.jpg` (potongan frame referensi) serta `output_sebelumnya/*.jpg` (thumbnail video yang sudah jadi). Tiru **ritme, cara hook, struktur poin (01/02/03), dan nada** dari referensi; tampilan visual tetap gaya Bangfit di atas. Jangan meniru teks/judul referensi kata per kata.

## Cek sebelum selesai
- Semua `T('...')` kata yang ada di `kata.txt`.
- Tidak ada scene yang bertumpuk elemen di posisi sama dalam waktu yang sama.
- Scene terakhir CTA. `window.SC=SCN[V]();` ada di akhir.
