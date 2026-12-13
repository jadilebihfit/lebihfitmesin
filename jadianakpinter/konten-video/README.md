# Mesin konten jadianakpinter (video 9:16 + thumbnail)

Salinan dari `DarDerDor Studio/project/jadianakpinter/konten/video` (tempat kerja aslinya: di sana ada `tl/`, `klip/`, `cek/`).
Edit di folder project, lalu salin ulang ke sini sebelum commit.

- `data.js` naskah + visual per baris · `suara.js` VO Cartesia (key dari `worker/kunci.json`, tidak di-commit)
- `mesin.html` animasi SVG gaya Lembut Gradasi + Inter · `render.js` frame 30fps + audio -> `output/`
- `thumb.html` + `thumb.js` thumbnail KHUSUS (brain bag. 3: teks + muka + benda = satu cerita), bukan frame video:
  `node thumb.js <id,..|semua> [--cek]` -> menimpa `output/<folder>/<nama>.jpg` (frame lama dicadangkan ke `thumb_lama/`)
