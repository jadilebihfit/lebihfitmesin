# Render semua halaman PDF aset iklan jadi JPG + indeks teks per halaman (buat Claude milih halaman yang dipreview).
# py -I halaman.py <folder_pdf> <folder_cache>   -> <cache>/<nama_pdf>/p001.jpg ... + <cache>/indeks.md
# Cache: PDF yang nggak berubah (ukuran+mtime sama) nggak dirender ulang.
import sys, os, json, re
import pymupdf

src, out = sys.argv[1], sys.argv[2]
os.makedirs(out, exist_ok=True)
indeks = ['# Indeks halaman PDF aset iklan', '',
          'Pakai di vids.js: halaman("hal/<nama>/pNNN.jpg", x, y, lebar, t, mulai, {rasio}). rasio = tinggi/lebar.', '']
for f in sorted(os.listdir(src)):
    if not f.lower().endswith('.pdf'):
        continue
    p = os.path.join(src, f)
    nama = re.sub(r'[^a-z0-9_]+', '_', os.path.splitext(f)[0].lower()).strip('_')
    d = os.path.join(out, nama)
    os.makedirs(d, exist_ok=True)
    st = os.stat(p)
    key = f'{st.st_size}-{int(st.st_mtime)}'
    kf = os.path.join(d, '.key')
    doc = pymupdf.open(p)
    lama = open(kf).read().strip() if os.path.exists(kf) else ''
    if lama != key:
        for i, pg in enumerate(doc):
            z = 1000 / pg.rect.width          # lebar 1000 px (tajam buat preview + zoom)
            pg.get_pixmap(matrix=pymupdf.Matrix(z, z)).save(os.path.join(d, f'p{i + 1:03d}.jpg'), jpg_quality=88)
        open(kf, 'w').write(key)
    r0 = doc[0].rect
    indeks += [f'## {nama}  ({f}, {doc.page_count} halaman, rasio {r0.height / r0.width:.3f})', '']
    for i, pg in enumerate(doc):
        t = re.sub(r'\s+', ' ', pg.get_text()).strip()
        rr = pg.rect
        ras = f' [rasio {rr.height / rr.width:.3f}]' if abs(rr.height / rr.width - r0.height / r0.width) > 0.02 else ''
        indeks.append(f'- hal/{nama}/p{i + 1:03d}.jpg{ras}: {t[:260]}')
    indeks.append('')
open(os.path.join(out, 'indeks.md'), 'w', encoding='utf-8').write('\n'.join(indeks))
print('ok')
