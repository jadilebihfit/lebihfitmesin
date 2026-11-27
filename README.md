# LEBIHFIT Studio + Kit video @lebihfit (Bangfit)

Tools buat konten short @lebihfit:
1. **Studio (web)**: tempel link TikTok / Instagram / YouTube Shorts, lalu video didownload ke `raw/`, link referensi opsional ke `referensi/`, dan tiap video otomatis "dibaca" (transkrip Whisper + 6 frame + judul/caption).
2. **Pantau IG**: reels baru dari akun yang dipantau otomatis masuk `referensi/` (butuh cookies IG).
3. **Kit video**: animasi Bangfit 1080x1920 60fps dari narasi (SVG + Chrome headless + ffmpeg) + thumbnail.

## Struktur folder di NAS
```
00_LEBIHFIT/          <- nama jangan diubah
  raw/                video dari link
  referensi/          video + thumbnail acuan gaya
  output/             hasil: video .mp4 + thumbnail .jpg (nama sama)
  _kit/               repo ini
```

## Jalankan
**Di NAS (Synology Container Manager)**: project `docker/` (lihat `docker/compose.yaml`, volume = folder `00_LEBIHFIT`). Web: `http://<ip-nas>:4321`.

**Di Windows**: `npm install`, `py -m pip install faster-whisper "yt-dlp[default,curl-cffi]" gallery-dl`, lalu `node studio/server.js` (atau shortcut yang memanggil `studio/buka.vbs`).

Cookies IG (opsional, buat pantau profil): export `instagram.com_cookies.txt` (ekstensi *Get cookies.txt LOCALLY*) ke `_kit/.cookies/`. **Jangan di-commit** (sudah di `.gitignore`).

## API studio
| Endpoint | Fungsi |
|---|---|
| `POST /api/job` `{link, referensi, catatan}` | download + analisis |
| `GET /api/jobs`, `GET /api/files` | antrian, isi folder |
| `GET/POST /api/pantau` `{aksi: tambah/hapus/cek/interval}` | pantau akun IG |
| `POST /api/restart` | restart server (Docker menyalakan lagi) |
| `GET /api/izin` | cek owner/izin file |

## Kit video
- `prep.py OUT.js v1=narasi.mp3` : timestamp kata + gerak mulut -> `wordsN.js` (env `WMODEL=small`)
- `vidsN.js` : daftar scene (`sc(T('kata'), tema, label, draw)`), `ls_v1.html` = page contoh
- `render.js` : render frame (env `PAGE`, `DUR`, `OUT`, `RW` = tab paralel, `CHROME`)
- `make.sh PAGE.html AUDIO OUT.mp4` : render + encode + cek frame loncat (`jump.py`)
- `thumbL.js` : thumbnail (`LCFG.<id>`), `snap.js` : preview frame
- `example/` : batch lama (vids3/vids4)
