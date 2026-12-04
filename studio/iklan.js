// Video IKLAN (ads): script dari Google Doc "Script Iklan TOF · MOF · BOF" -> 1 job per (angle x funnel)
// Format doc (export txt): "A1  Judul angle" / "Target: ..." / "TOF · Top of Funnel" / keterangan / tabel Detik | Naskah | Visual
// Antrian ads dipisah dari organik (job.antrian = 'ads'). Aset (PDF ebook/kalender/daftar belanja + foto before/after) di 00_LEBIHFIT/iklan/aset.

const FUNNEL = ['TOF', 'MOF', 'BOF'];

// teks export Google Doc -> [{kode, judul, target, funnel, funnelKet, baris:[{detik, mulai, akhir, teks}]}]
function parseDoc(txt) {
  const L = String(txt).replace(/^﻿/, '').replace(/\r/g, '').split('\n');
  const out = [];
  let angle = null, cur = null;
  for (let i = 0; i < L.length; i++) {
    const raw = L[i], s = raw.trim();
    let m;
    if ((m = /^([A-Z]\d{1,3})\s{2,}(.+)$/.exec(raw)) && !raw.startsWith('\t')) { angle = { kode: m[1], judul: m[2].trim(), target: '' }; cur = null; continue; }
    if (angle && (m = /^Target:\s*(.+)$/.exec(s))) { angle.target = m[1]; continue; }
    if (angle && (m = /^(TOF|MOF|BOF)\s*·\s*(.+)$/.exec(s))) {
      cur = { kode: angle.kode, judul: angle.judul, target: angle.target, funnel: m[1], funnelNama: m[2].trim(), funnelKet: (L[i + 1] || '').trim(), baris: [] };
      out.push(cur); i++; continue;
    }
    if (!cur) continue;
    if ((m = /^(\d+)\s*[–-]\s*(\d+)$/.exec(s))) {
      // isi naskah: mulai baris berikutnya yang nggak kosong, sampai kutip penutup
      let j = i + 1; while (j < L.length && !L[j].trim()) j++;
      const parts = []; let t = '';
      for (; j < L.length; j++) {
        const x = L[j].trim(); if (!x && !parts.length) continue;
        if (/^(\d+)\s*[–-]\s*(\d+)$/.exec(x) || /^Hook WTF/i.test(x)) break;
        parts.push(x); t = parts.join(' ');
        if (/["”]\s*$/.test(t) && t.length > 1) { j++; break; }
      }
      t = t.replace(/^["“]\s*/, '').replace(/\s*["”]$/, '').replace(/\s+/g, ' ').trim();
      if (t) cur.baris.push({ detik: m[1] + '–' + m[2], mulai: +m[1], akhir: +m[2], teks: t });
      i = j - 1;
    }
  }
  return out.filter(x => x.baris.length);
}

// id Google Doc dari link -> url export txt
function exportUrl(link) {
  const m = /docs\.google\.com\/document\/d\/([\w-]{20,})/.exec(String(link || ''));
  return m ? `https://docs.google.com/document/d/${m[1]}/export?format=txt` : null;
}

module.exports = { parseDoc, exportUrl, FUNNEL };
