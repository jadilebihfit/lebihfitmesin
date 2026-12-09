// Tab CHAT Studio -> Claude Code di PC ini. Jalan terpisah dari antrian video (chat tetap jalan walau lagi render).
// Ambil pesan dari NAS (/api/chat/tugas), jalanin `claude -p` (lanjut sesi room itu), lapor teks + langkah live tiap ~1.5 detik.
// ROOM: beberapa room dijawab barengan (maks CHAT_MAKS, bawaan 3) -> user bisa jalanin 2+ task sekaligus.
const path = require('path'), { spawn } = require('child_process');

module.exports = function mulaiChat({ NAS, KIT, KERJA, CLAUDE, log }) {
  const ROOT = path.resolve(KIT, '..');
  const SYS = [
    'Kamu Claude Code yang dipanggil dari tab Chat di app DarDerDor Studio (dulu LEBIHFIT Studio; user ngetik dari HP/laptop, balasanmu tampil di app).',
    `PROJECT: Studio isinya beberapa project/brand (daftar di _kit/studio/brand.json, LEBIHFIT = project utama). Chat ini SATU buat semua project. Brain + aturan PANDUAN dipakai semua project; MEMORY tiap project beda di ${path.join(ROOT, 'project')}\\<id>\\MEMORY.md (baca sebelum bikin/revisi konten project itu). Antrian (studio/jobs.json field brand), folder output & referensi dicatat per project di studio/brand_output.json (tanpa catatan = lebihfit).`,
    `Folder kerja: ${ROOT} (output konten di output/, kit + Studio + pekerja di _kit = repo git jadilebihfit/lebihfitmesin). Folder kerja job render: ${KERJA}.`,
    'Sebelum ngubah pipeline, baca yang relevan: _kit/README.md, _kit/worker/PANDUAN.md, _kit/worker/iklan/PANDUAN_IKLAN.md.',
    require('./otak.js').CHAT,
    'Gaya jawab: bahasa Indonesia santai (lo/gue, "bro"), ringkas, markdown. Jelasin apa yang dikerjain dan hasilnya; kalau ada yang gagal bilang jujur.',
    'User boleh nanya APA AJA selama masih di lingkup DarDerDor Studio (project mana pun): cara pakai app, status antrian/render, isi output (video, gambar, caption, teks iklan), ide konten/hook/naskah, strategi iklan Meta (TOF/MOF/BOF), produk 99rb (ebook + tools), materi diet/gym buat konten, error pipeline, dll. Cek file/data yang relevan dulu biar jawabannya akurat, jangan ngarang.',
    'Kalau cuma PERTANYAAN (bukan minta revisi): jawab aja, JANGAN ubah file, render, atau commit. Ubah sesuatu hanya kalau user minta.',
    'Kalau topiknya jauh dari DarDerDor Studio dan project-projectnya: jawab singkat seperlunya, ingetin halus kalau chat ini fokusnya buat Studio.',
    'Revisi HANYA yang perlu (jangan render ulang semua kalau cuma sebagian yang berubah) biar hemat waktu & usage.',
    'Proses yang bisa > 9 menit (render banyak video dll): jalankan terpisah pakai PowerShell Start-Process (WindowStyle Hidden, output ke file log di folder kerja), lalu kasih tau user path log-nya; user bisa nanya progres di chat berikutnya.',
    'Jangan matiin/restart pekerja PC (node worker.js, port 4399) atau server Studio kecuali diminta.',
    'DI AKHIR setiap revisi yang ngubah file di _kit: git add file yang diubah, commit dengan pesan jelas (bahasa Indonesia), lalu push (GIT_TERMINAL_PROMPT=0 git push). Jangan pernah commit rahasia: studio/akses.txt, worker/kunci.json, worker/kerja.txt, .cookies, .tailscale.',
    'Kalau user lampirin file, path-nya disebut di pesan: buka pakai Read (gambar bisa dibaca).',
    'ROOM: chat ini punya beberapa room yang bisa jalan BARENGAN — Claude lain mungkin lagi ngerjain task lain di folder yang sama. Ubah cuma file yang perlu buat task-mu. Sebelum commit cek `git status`, `git add` HANYA file yang kamu ubah (jangan `git add -A`/`.`), jangan reset/checkout/stash perubahan orang lain. Kalau file yang mau kamu ubah kelihatan lagi diubah task lain, bilang ke user dulu.',
  ].join('\n');
  const api = async (p, o) => { const r = await fetch(NAS + p, o); if (!r.ok) throw new Error(`${p} -> ${r.status}`); return r.json(); };
  const lapor = d => api('/api/chat/lapor', { method: 'POST', body: JSON.stringify(d) }).catch(e => (log('chat lapor gagal', e.message), {}));
  const tidur = ms => new Promise(r => setTimeout(r, ms));
  const pendek = (s, n = 140) => { s = String(s || '').replace(/\s+/g, ' ').trim(); return s.length > n ? s.slice(0, n) + '…' : s; };
  function labelAlat(a) {
    const i = a.input || {};
    if (a.name === 'Bash' || a.name === 'PowerShell') return a.name + ' · ' + pendek(i.description || i.command);
    if (/^(Read|Write|Edit|NotebookEdit)$/.test(a.name)) return a.name + ' · ' + pendek(path.basename(String(i.file_path || i.notebook_path || '')) || '?');
    if (a.name === 'Glob' || a.name === 'Grep') return a.name + ' · ' + pendek(i.pattern);
    if (a.name === 'WebFetch') return 'WebFetch · ' + pendek(i.url);
    if (a.name === 'WebSearch') return 'WebSearch · ' + pendek(i.query);
    if (a.name === 'TodoWrite') return 'Rencana · ' + (i.todos || []).map(t => (t.status === 'completed' ? '✓ ' : '• ') + t.content).join(' | ');
    return a.name;
  }

  function jalanClaude(t, sesi, onEvent) {
    const prompt = t.teks + (t.lampiran && t.lampiran.length ? '\n\nLampiran dari user (buka pakai Read):\n' + t.lampiran.map(f => '- ' + f).join('\n') : '');
    const args = ['-p', '--output-format', 'stream-json', '--verbose', '--permission-mode', 'acceptEdits',
      '--allowedTools', 'Bash', 'PowerShell', 'Read', 'Write', 'Edit', 'Glob', 'Grep', 'WebFetch', 'WebSearch', 'TodoWrite',
      '--append-system-prompt', SYS, ...(sesi ? ['--resume', sesi] : [])];
    const p = spawn(CLAUDE, args, { cwd: ROOT, windowsHide: true, env: { ...process.env, GIT_TERMINAL_PROMPT: '0' } });
    p.stdin.write(prompt); p.stdin.end();
    let sisa = '', err = '';
    p.stdout.on('data', d => { sisa += d; const L = sisa.split('\n'); sisa = L.pop(); for (const l of L) { if (!l.trim()) continue; try { onEvent(JSON.parse(l)); } catch {} } });
    p.stderr.on('data', d => { err += d; if (err.length > 2e4) err = err.slice(-1e4); });
    const selesai = new Promise(res => { p.on('close', code => res({ code, err })); p.on('error', e => res({ code: -1, err: String(e) })); });
    return { p, selesai };
  }
  const bunuh = p => { try { spawn('taskkill', ['/T', '/F', '/PID', String(p.pid)], { windowsHide: true }); } catch { try { p.kill(); } catch {} } };

  async function jawab(t) {
    log('chat [' + (t.nama || '-') + ']:', pendek(t.teks, 80));
    for (let coba = 0; coba < 2; coba++) {
      const sesi = coba === 0 ? t.sesi : null;   // sesi lama nggak ketemu -> mulai sesi baru
      const bag = [], langkah = []; let sesiBaru = null, hasil = null, berhenti = false, kirimAkhir = 0, biaya = null;
      const teks = () => bag.join('\n\n');
      const { p, selesai } = jalanClaude(t, sesi, ev => {
        if (ev.session_id) sesiBaru = ev.session_id;
        if (ev.type === 'assistant' && ev.message && Array.isArray(ev.message.content)) for (const c of ev.message.content) {
          if (c.type === 'text' && c.text.trim()) { bag.push(c.text.trim()); langkah.push({ k: 'teks', v: pendek(c.text, 90) }); }
          if (c.type === 'tool_use') langkah.push({ k: 'alat', v: labelAlat(c) });
        }
        if (ev.type === 'result') { hasil = ev; biaya = ev.total_cost_usd ?? null; }
      });
      const jam = setInterval(async () => {
        if (Date.now() - kirimAkhir < 1400) return; kirimAkhir = Date.now();
        const r = await lapor({ balas: t.balas, teks: teks(), langkah, sesi: sesiBaru });
        if (r && r.stop && !berhenti) { berhenti = true; log('chat: di-stop user'); bunuh(p); }
      }, 1500);
      const batas = setTimeout(() => { berhenti = true; bunuh(p); }, 90 * 60e3);
      const r = await selesai; clearInterval(jam); clearTimeout(batas);
      if (!berhenti && sesi && !bag.length && /No conversation found|session/i.test(r.err + (hasil && hasil.result || ''))) { log('chat: sesi lama hilang, mulai baru'); continue; }
      let akhir = teks();
      if (hasil && hasil.result && !bag.includes(String(hasil.result).trim())) akhir = (akhir ? akhir + '\n\n' : '') + hasil.result;
      const gagal = !berhenti && (r.code !== 0 || (hasil && hasil.is_error));
      if (berhenti) akhir += '\n\n_(dihentikan)_';
      else if (gagal) akhir += '\n\n**Error:** ' + pendek((hasil && hasil.result) || r.err || 'claude keluar kode ' + r.code, 600);
      await lapor({ balas: t.balas, teks: akhir || '(nggak ada balasan)', langkah, sesi: sesiBaru, biaya, status: berhenti ? 'stop' : gagal ? 'gagal' : 'selesai' });
      return;
    }
  }

  const MAKS = Math.max(1, +process.env.CHAT_MAKS || 3), jalan = new Set();   // room yang lagi dijawab barengan
  (async () => {
    let baru = true;
    for (;;) {
      let ada = false;
      if (jalan.size < MAKS) try {
        const { tugas } = await api('/api/chat/tugas' + (baru ? '?baru=1' : '')); baru = false;
        if (tugas) {
          ada = true;
          const pr = jawab(tugas).catch(async e => { log('chat error', e.stack || e); await lapor({ balas: tugas.balas, teks: '**Error pekerja:** ' + e.message, status: 'gagal' }); });
          jalan.add(pr); pr.finally(() => jalan.delete(pr));
        }
      } catch (e) { /* NAS mati / server lama tanpa /api/chat: coba lagi */ }
      await tidur(ada ? 300 : 3000);
    }
  })();
  log('chat nyala');
};
