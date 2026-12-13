// Suara konten: Cartesia sonic-3.6 key cartesiaModul (USER 12 Des 2026: boleh buat konten).
// Andi & Intan = suara modul, Narasi = Ratna. [kata] = bahasa Inggris (language en, suara yang sama).
// node suara.js [id,id]   -> klip/<id>/<nn>.mp3 + klip/<id>/suara.json
const fs = require('fs'), path = require('path'), { execFileSync } = require('child_process');
const KUNCI = require('W:/TimACRE_AMARK/DarDerDor Studio/_kit/worker/kunci.json').cartesiaModul;
const KREDIT = 'W:/TimACRE_AMARK/DarDerDor Studio/project/jadianakpinter/Anak Pinter/cetak/kredit.json';   // counter bersama key berbayar
const BATAS = 99000;
const SUARA = { a: 'a053f6bc-7df4-40de-96d4-de026bc47ce8', i: 'f3b7c445-d015-40f7-a665-9595e0bc0c90', n: 'e78f5fbd-2445-42a2-bddc-2dee624330eb' };
const TEMPO = { a: .97, i: 1.0, n: 1.0 };
const V = require('./data.js');
const pilih = process.argv[2] ? process.argv[2].split(',') : null;
const dur = f => +execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', f]).toString().trim();

async function tts(s, teks, bahasa, emosi, keWav) {
  const K = JSON.parse(fs.readFileSync(KREDIT, 'utf8'));
  if (K.bayar + teks.length > BATAS) throw new Error('BATAS KREDIT ' + BATAS + ' (terpakai ' + K.bayar + ')');
  for (let coba = 0; coba < 5; coba++) {
    const body = { model_id: 'sonic-3.6', transcript: teks, voice: { mode: 'id', id: SUARA[s] }, language: bahasa,
      output_format: { container: 'wav', encoding: 'pcm_s16le', sample_rate: 44100 },
      generation_config: { emotion: emosi, speed: TEMPO[s], volume: 1 } };
    const r = await fetch('https://api.cartesia.ai/tts/bytes', { method: 'POST', signal: AbortSignal.timeout(120e3),
      headers: { Authorization: 'Bearer ' + KUNCI, 'Cartesia-Version': '2026-08-14', 'Content-Type': 'application/json' }, body: JSON.stringify(body) })
      .catch(e => ({ ok: false, status: 0, text: async () => String(e) }));
    if (r.ok) { fs.writeFileSync(keWav, Buffer.from(await r.arrayBuffer())); K.bayar += teks.length; fs.writeFileSync(KREDIT, JSON.stringify(K, null, 1)); return; }
    const err = await r.text();
    if (r.status === 400 && emosi !== 'content') { console.log('  emosi', emosi, 'ditolak -> content'); emosi = 'content'; continue; }
    if ([401, 402, 403, 404].includes(r.status)) throw new Error('Cartesia ' + r.status + ': ' + err.slice(0, 200));
    await new Promise(x => setTimeout(x, 4000 * (coba + 1)));
  }
  throw new Error('Cartesia gagal terus');
}

(async () => {
  for (const v of V) {
    if (pilih && !pilih.includes(v.id)) continue;
    const dir = path.join(__dirname, 'klip', v.id); fs.mkdirSync(dir, { recursive: true });
    const out = [];
    for (const [k, b] of v.baris.entries()) {
      const f = path.join(dir, String(k).padStart(2, '0') + '-' + b.s + '.mp3');
      if (!fs.existsSync(f)) {
        // pecah jadi segmen id / en
        const seg = []; b.t.split(/(\[[^\]]+\])/).forEach(x => { x = x.trim(); if (!x) return; const en = /^\[/.test(x); seg.push({ en, t: en ? x.slice(1, -1) : x }); });
        const wavs = [];
        for (const [j, sg] of seg.entries()) { const w = f + '.' + j + '.wav'; await tts(b.s, sg.t, sg.en ? 'en' : 'id', b.e, w); wavs.push(w); }
        // rapikan tiap segmen, gabung (jeda 0.08s), normalisasi
        const trim = 'silenceremove=start_periods=1:start_threshold=-45dB,areverse,silenceremove=start_periods=1:start_threshold=-45dB,areverse';
        const inp = wavs.flatMap(w => ['-i', w]);
        const fc = wavs.map((_, j) => `[${j}]${trim},aresample=44100,aformat=channel_layouts=mono,apad=pad_dur=${j < wavs.length - 1 ? 0.08 : 0}[s${j}]`).join(';') + ';' + wavs.map((_, j) => `[s${j}]`).join('') + `concat=n=${wavs.length}:v=0:a=1,loudnorm=I=-16:TP=-1.5:LRA=11[o]`;
        execFileSync('ffmpeg', ['-v', 'error', '-y', ...inp, '-filter_complex', fc, '-map', '[o]', '-ar', '44100', '-ac', '1', '-b:a', '160k', f]);
        wavs.forEach(w => fs.unlinkSync(w));
      }
      out.push({ k, s: b.s, file: path.basename(f), dur: +dur(f).toFixed(3) });
      console.log(v.id, k, b.s, out.at(-1).dur + 's');
    }
    fs.writeFileSync(path.join(dir, 'suara.json'), JSON.stringify(out, null, 1));
    console.log(v.id, 'total suara', out.reduce((a, x) => a + x.dur, 0).toFixed(1) + 's');
  }
  console.log('kredit bayar', JSON.parse(fs.readFileSync(KREDIT, 'utf8')).bayar);
})().catch(e => { console.error('GAGAL', e.message); process.exit(1); });
