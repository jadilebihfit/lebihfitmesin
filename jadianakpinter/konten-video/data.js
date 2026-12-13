// Data 16 video konten jadianakpinter (sumber: konten/naskah/naskah-narasi-dialog.md)
// s: n = Narasi (Ratna), a = Andi, i = Intan.  e: emosi Cartesia.  t: teks, [kata] = diucapkan bahasa Inggris.
// v (visual, diwarisi baris berikutnya kalau tidak diubah):
//   a/i = pose Andi/Intan ('-' = tidak tampil)  · p = properti tengah · c = teks layar (*kata* = miring)  · x = efek suara
// Poses: diam senang kaget marah sedih tunjuk pegang mikir ngantuk nyanyi jelasin
// Komen & penutup ditambah otomatis (KOMEN).
const KOMEN = {
  MAU: 'Mau anaknya belajar kayak Andi? Komen MAU, nanti aku kirimin aksesnya.',
  BELAJAR: 'Komen BELAJAR, nanti aku kirimin aksesnya buat si kecil.',
  DAMPINGI: 'Mau dampingi anak belajar di rumah? Komen DAMPINGI, nanti aku kirimin aksesnya.',
};
const PENUTUP = [
  { s: 'i', e: 'happy', t: 'Cek sosmed jadianakpinter, ya. Jangan lupa follow dan share, biar bisa belajar bareng teman kamu!', v: { a: 'senang', i: 'jelasin', p: 'follow', c: '' } },
  { s: 'a', e: 'excited', t: 'Dadah!', v: { a: 'dadah', i: 'dadah' } },
];

const V = [
  { id: '01', judul: 'HP diambil, anak ngamuk', hook: ['HP diambil,', 'langsung *ngamuk*?'], latar: 'ruang', musik: 'lofi-puppy-love', komen: 'MAU', baris: [
    { s: 'n', e: 'calm', t: 'Andi lagi seru-serunya nonton. Tiba-tiba HP-nya diambil.', v: { a: 'pegang', i: '-', p: 'hp', x: 'whoosh' } },
    { s: 'a', e: 'angry', t: 'Yaah! Belum selesai!', v: { a: 'marah', p: '', c: '*Yaah!*', x: 'gagal' } },
    { s: 'n', e: 'sympathetic', t: 'Ngamuknya bukan karena nakal. Dia kaget, serunya diputus mendadak.', v: { a: 'sedih', c: 'bukan nakal, tapi *kaget*' } },
    { s: 'i', e: 'content', t: 'Andi, lima menit lagi, ya. Abis itu kita main sendok.', v: { a: 'pegang', i: 'jelasin', p: 'timer', c: '*5 menit* lagi', x: 'pop' } },
    { s: 'n', e: 'calm', t: 'Kasih aba-aba sebelum selesai, biar dia siap.', v: { c: 'kasih *aba-aba* dulu' } },
    { s: 'a', e: 'happy', t: 'Udah bunyi, Kak. Nih!', v: { a: 'senang', p: 'hp', c: '', x: 'alarm' } },
    { s: 'n', e: 'content', t: 'Anak lebih gampang berhenti kalau tahu kapan selesainya.', v: { a: 'diam', i: 'senang', p: '', c: 'tahu kapan *selesainya*', x: 'kilau' } },
  ] },
  { id: '02', judul: 'Disuruh tidur malah makin seger', hook: ['Disuruh tidur,', 'malah makin *seger*?'], latar: 'kamar', musik: 'lofi-clouds', komen: 'BELAJAR', baris: [
    { s: 'n', e: 'calm', t: 'Jam delapan malam. Harusnya Andi udah ngantuk.', v: { a: 'senang', i: '-', p: 'jam', x: 'jam' } },
    { s: 'a', e: 'excited', t: 'Belum ngantuk!', v: { a: 'senang', c: '*Belum ngantuk!*', x: 'boing' } },
    { s: 'n', e: 'curious', t: 'Coba lihat sejam tadi. Main HP terus, kepalanya masih rame.', v: { a: 'pegang', p: 'hp', c: 'kepalanya masih *rame*' } },
    { s: 'i', e: 'content', t: 'Yuk, HP-nya bobo duluan. Sikat gigi, ganti baju, terus Kakak bacain buku.', v: { a: 'diam', i: 'jelasin', p: 'urutan', c: 'sikat gigi · baju · *buku*', x: 'pop' } },
    { s: 'n', e: 'calm', t: 'Urutan yang sama tiap malam bikin badannya hafal.', v: { c: 'urutan *sama* tiap malam' } },
    { s: 'a', e: 'calm', t: 'Abis buku, bobo, ya, Kak?', v: { a: 'ngantuk', i: 'pegang', p: 'buku', c: '', x: 'halaman' } },
    { s: 'n', e: 'content', t: 'Anak gampang tidur kalau malamnya bisa ditebak.', v: { i: 'senang', p: 'bulan', c: 'malamnya *bisa ditebak*', x: 'kilau' } },
  ] },
  { id: '03', judul: 'Belajar hitung pakai sendok', hook: ['Alat hitung', 'paling *murah*'], latar: 'dapur', musik: 'freepd-upbeat-ukulele-song', komen: 'DAMPINGI', baris: [
    { s: 'n', e: 'excited', t: 'Alat belajar hitung paling murah ada di laci dapur. Lima sendok.', v: { a: 'senang', i: 'diam', p: 'sendok:0', c: '*5 sendok*', x: 'laci' } },
    { s: 'a', e: 'excited', t: 'Satu, dua, tiga, lima!', v: { a: 'tunjuk', p: 'sendok:salah', c: '1, 2, 3, *5*?', x: 'gagal' } },
    { s: 'n', e: 'content', t: 'Mulutnya cepat, jarinya ketinggalan. Ini wajar.', v: { a: 'mikir', c: 'mulut cepat, *jari ketinggalan*' } },
    { s: 'i', e: 'content', t: 'Geser satu sendok tiap sebut satu angka, ya.', v: { i: 'jelasin', p: 'sendok:0', c: '1 angka = *1 sendok*', x: 'pop' } },
    { s: 'a', e: 'happy', t: 'Satu, dua, tiga, empat, lima!', v: { a: 'tunjuk', p: 'sendok:hitung', c: '', x: 'step' } },
    { s: 'i', e: 'curious', t: 'Jadi ada berapa?', v: { i: 'mikir', c: 'jadi *berapa*?' } },
    { s: 'a', e: 'excited', t: 'Lima!', v: { a: 'senang', p: 'sendok:5', c: '*5!*', x: 'benar' } },
    { s: 'n', e: 'content', t: 'Satu benda, satu angka. Itu dasar berhitung.', v: { i: 'senang', c: '1 benda, *1 angka*', x: 'kilau' } },
  ] },
  { id: '04', judul: 'Anak salah jawab', hook: ['Anak *salah*', 'jawab?'], latar: 'meja', musik: 'lofi-new-shoes', komen: 'MAU', baris: [
    { s: 'a', e: 'excited', t: 'Tiga tambah dua, enam!', v: { a: 'senang', i: 'diam', p: 'soal:3 + 2 = 6?', x: 'gagal' } },
    { s: 'n', e: 'sympathetic', t: 'Refleks kita langsung bilang, "Salah." Niatnya benerin, tapi anak jadi takut jawab.', v: { a: 'sedih', c: 'jadi *takut* jawab' } },
    { s: 'i', e: 'content', t: 'Coba, gimana cara Andi ngitungnya?', v: { a: 'mikir', i: 'jelasin', c: '*gimana* caranya?', x: 'pop' } },
    { s: 'n', e: 'calm', t: 'Tanya caranya dulu, terus ajak hitung lagi pakai jari.', v: { p: 'jari:5', c: 'hitung lagi *pakai jari*' } },
    { s: 'a', e: 'surprised', t: 'Tiga... empat, lima. Eh, lima!', v: { a: 'kaget', p: 'soal:3 + 2 = 5', c: '', x: 'benar' } },
    { s: 'n', e: 'content', t: 'Dia nemu salahnya sendiri. Besok, dia lebih berani nyoba lagi.', v: { a: 'senang', i: 'senang', c: 'lebih *berani* nyoba', x: 'kilau' } },
  ] },
  { id: '05', judul: 'Dari layar ke kertas', hook: ['Habis nonton,', '*jangan* udahan'], latar: 'meja', musik: 'lofi-blue-skies', komen: 'BELAJAR', baris: [
    { s: 'n', e: 'calm', t: 'Andi baru selesai nonton video belajar huruf A. Jangan langsung udahan.', v: { a: 'pegang', i: '-', p: 'tabletA', x: 'klik' } },
    { s: 'n', e: 'content', t: 'Yang barusan dia lihat, masih anget di kepalanya.', v: { a: 'senang', c: 'masih *anget*' } },
    { s: 'i', e: 'excited', t: 'Yuk, tebalkan huruf A yang tadi!', v: { a: 'diam', i: 'jelasin', p: 'kertasA:0', c: '*tebalkan* hurufnya', x: 'pop' } },
    { s: 'n', e: 'calm', t: 'Sepuluh menit pakai kertas dan pensil udah cukup.', v: { a: 'pegang', p: 'kertasA:1', c: '*10 menit* cukup', x: 'pensil' } },
    { s: 'a', e: 'excited', t: 'Kak, lihat! Hurufku!', v: { a: 'senang', p: 'kertasA:2', c: '', x: 'benar' } },
    { s: 'n', e: 'content', t: 'Yang tadi cuma ditonton, sekarang dikerjain pakai tangannya sendiri.', v: { i: 'senang', c: 'dikerjain *pakai tangan*', x: 'kilau' } },
  ] },
  { id: '06', judul: 'Hafal ABC tapi belum bisa baca', hook: ['Hafal ABC,', 'tapi *belum bisa baca*?'], latar: 'meja', musik: 'chill-childhood', komen: 'DAMPINGI', baris: [
    { s: 'a', e: 'happy', t: 'A, B, C, D, E...', v: { a: 'nyanyi', i: 'diam', p: 'not', x: 'pop' } },
    { s: 'n', e: 'curious', t: 'Andi hafal A sampai Z. Tapi coba tunjuk satu huruf.', v: { a: 'diam', c: 'hafal *A sampai Z*' } },
    { s: 'i', e: 'curious', t: 'Ini huruf apa?', v: { i: 'pegang', p: 'kartu:B', c: '', x: 'kartu' } },
    { s: 'a', e: 'sad', t: 'Emm...', v: { a: 'mikir', c: '*Emm...*' } },
    { s: 'n', e: 'calm', t: 'Hafal urutan itu beda sama kenal huruf. Mulai dari bentuk dan bunyinya.', v: { a: 'diam', i: 'diam', c: 'hafal ≠ *kenal huruf*' } },
    { s: 'i', e: 'content', t: 'B bunyinya "beh". Digabung sama A, jadi?', v: { i: 'jelasin', p: 'kartu:B+A', c: 'B + A = *?*', x: 'pop' } },
    { s: 'a', e: 'excited', t: 'Ba!', v: { a: 'senang', p: 'kartu:BA', c: '*BA!*', x: 'benar' } },
    { s: 'n', e: 'content', t: 'Kenal hurufnya dulu, baru digabung.', v: { i: 'senang', c: 'kenal dulu, *baru digabung*', x: 'kilau' } },
  ] },
  { id: '07', judul: 'Tebak-tebakan 2 menit', hook: ['Anak bosan?', 'Main *tebak-tebakan*'], latar: 'ruang', musik: 'freepd-upbeat-happy-whistling-ukulele', komen: 'MAU', baris: [
    { s: 'n', e: 'calm', t: 'Andi bosan, HP lagi nggak boleh. Intan punya ide.', v: { a: 'sedih', i: 'senang', p: 'ide', x: 'kilau' } },
    { s: 'i', e: 'excited', t: 'Aku lihat sesuatu, warnanya merah.', v: { a: 'mikir', i: 'jelasin', p: 'mata', c: '"Aku lihat sesuatu…"', x: 'pop' } },
    { s: 'a', e: 'excited', t: 'Bantal!', v: { a: 'tunjuk', p: 'bantal', c: '*merah* → bantal', x: 'benar' } },
    { s: 'n', e: 'content', t: 'Diam-diam dia lagi belajar warna dan nama benda.', v: { a: 'senang', c: 'belajar *warna & nama benda*' } },
    { s: 'i', e: 'curious', t: 'Sekarang susah. Bunyinya dimulai dari "bbb".', v: { a: 'mikir', i: 'jelasin', p: 'huruf:B', c: 'naik level: *bunyi awal*', x: 'naik' } },
    { s: 'a', e: 'excited', t: 'Bbb... bola!', v: { a: 'tunjuk', p: 'bola', c: '*B*ola!', x: 'benar' } },
    { s: 'n', e: 'content', t: 'Belajar nggak harus di meja. Bisa nyelip di obrolan sehari-hari.', v: { a: 'senang', i: 'senang', p: '', c: 'nyelip di *obrolan*', x: 'kilau' } },
  ] },
  { id: 'M1', judul: 'Tambah tanpa ngitung dari satu', hook: ['7 + 2, ngitung', 'dari *satu* lagi?'], latar: 'meja', musik: 'lofi-poor-but-happy', komen: 'BELAJAR', baris: [
    { s: 'a', e: 'content', t: 'Tujuh tambah dua... satu, dua, tiga...', v: { a: 'mikir', i: 'diam', p: 'soal:7 + 2', x: 'step' } },
    { s: 'n', e: 'sympathetic', t: 'Ngitung dari satu lagi, jarinya keburu habis.', v: { a: 'sedih', p: 'jari:10', c: 'jarinya *keburu habis*', x: 'gagal' } },
    { s: 'i', e: 'content', t: 'Simpan tujuh di kepala. Terus lanjut pakai dua jari.', v: { a: 'diam', i: 'jelasin', p: 'kepala7', c: 'simpan *7* di kepala', x: 'pop' } },
    { s: 'a', e: 'excited', t: 'Tujuh... delapan, sembilan!', v: { a: 'senang', p: 'soal:7 + 2 = 9', c: '7 → 8 → *9*', x: 'benar' } },
    { s: 'n', e: 'content', t: 'Mulai dari angka yang besar, baru tambah yang kecil. Lebih cepat, lebih jarang salah.', v: { i: 'senang', c: 'mulai dari *yang besar*', x: 'kilau' } },
  ] },
  { id: 'M2', judul: 'Teman sepuluh', hook: ['Rahasia di', '*dua tangan* anak'], latar: 'meja', musik: 'freepd-upbeat-funshine', komen: 'DAMPINGI', baris: [
    { s: 'n', e: 'curious', t: 'Di dua tangan anak, ada pelajaran yang kepakai sampai SD.', v: { a: 'senang', i: 'diam', p: 'jari:10', c: '*10 jari*', x: 'kilau' } },
    { s: 'i', e: 'curious', t: 'Tujuh jari berdiri. Berapa yang tidur?', v: { a: 'mikir', i: 'jelasin', p: 'jari:7', c: '7 berdiri, *berapa tidur?*', x: 'pop' } },
    { s: 'a', e: 'excited', t: 'Tiga!', v: { a: 'senang', c: '*3!*', x: 'benar' } },
    { s: 'n', e: 'content', t: 'Tujuh dan tiga itu teman. Kalau ketemu, jadi sepuluh.', v: { p: 'soal:7 + 3 = 10', c: '*teman sepuluh*', x: 'kilau' } },
    { s: 'i', e: 'curious', t: 'Enam berdiri?', v: { a: 'mikir', p: 'jari:6', c: '6 berdiri?', x: 'pop' } },
    { s: 'a', e: 'excited', t: 'Empat tidur!', v: { a: 'senang', c: '*4 tidur!*', x: 'benar' } },
    { s: 'n', e: 'content', t: 'Hafal teman sepuluh, nanti tambah-kurang angka besar jauh lebih gampang.', v: { i: 'senang', p: 'soal:6 + 4 = 10', c: 'kepakai *sampai SD*' } },
  ] },
  { id: 'M3', judul: 'Lebih besar atau lebih kecil', hook: ['Tanda > dan <', 'sering *ketuker*?'], latar: 'meja', musik: 'freepd-upbeat-ukulele-song', komen: 'MAU', baris: [
    { s: 'n', e: 'curious', t: 'Lima atau delapan, mana yang lebih besar? Tandanya sering ketuker.', v: { a: 'mikir', i: 'diam', p: 'buaya:5:8:0', x: 'pop' } },
    { s: 'i', e: 'excited', t: 'Bayangin ini mulut buaya lapar. Dia maunya yang lebih banyak.', v: { a: 'diam', i: 'jelasin', p: 'buaya:5:8:1', c: 'mulut *buaya lapar*', x: 'hap' } },
    { s: 'a', e: 'excited', t: 'Mangap ke delapan!', v: { a: 'tunjuk', p: 'buaya:5:8:2', c: '5 *<* 8', x: 'benar' } },
    { s: 'n', e: 'content', t: 'Pakai tangan anak jadi mulut buayanya, biar nempel.', v: { a: 'senang', p: 'buaya:9:4:1', c: 'tangan jadi *mulut buaya*' } },
    { s: 'a', e: 'excited', t: 'Hap! Sembilan!', v: { a: 'tunjuk', p: 'buaya:9:4:2', c: '9 *>* 4', x: 'hap' } },
    { s: 'n', e: 'content', t: 'Bagian yang terbuka selalu menghadap angka yang lebih besar.', v: { a: 'senang', i: 'senang', c: 'terbuka → *lebih besar*', x: 'kilau' } },
  ] },
  { id: 'E1', judul: 'Jangan mulai dari daftar kata', hook: ['Hafal kata Inggris,', 'besoknya *lupa*?'], latar: 'dapur', musik: 'lofi-new-shoes', komen: 'BELAJAR', baris: [
    { s: 'n', e: 'sympathetic', t: 'Andi hafal sepuluh kata Inggris. Besoknya, lupa semua.', v: { a: 'sedih', i: '-', p: 'daftar', x: 'gagal' } },
    { s: 'n', e: 'calm', t: 'Kata yang cuma dihafal nggak ada nempelnya. Pakai benda yang dia pegang tiap hari.', v: { a: 'diam', i: 'diam', p: '', c: 'pakai *benda sehari-hari*' } },
    { s: 'i', e: 'happy', t: 'Andi, ini namanya... [Cup.]', v: { i: 'pegang', p: 'cup', c: '*cup*', x: 'pop' } },
    { s: 'a', e: 'excited', t: '[Cup!]', v: { a: 'senang' } },
    { s: 'i', e: 'curious', t: 'Mana cup-nya?', v: { i: 'jelasin', c: 'mana *cup*-nya?' } },
    { s: 'a', e: 'excited', t: 'Ini cup!', v: { a: 'pegang', c: 'ini *cup!*', x: 'benar' } },
    { s: 'n', e: 'content', t: 'Satu benda, dipakai berhari-hari. Kata yang dipakai tiap hari, itu yang nempel.', v: { a: 'senang', i: 'senang', c: 'dipakai *tiap hari*', x: 'kilau' } },
  ] },
  { id: 'E2', judul: 'Tiga kata ajaib', hook: ['3 kata Inggris', 'buat *hari ini*'], latar: 'dapur', musik: 'freepd-upbeat-happy-whistling-ukulele', komen: 'DAMPINGI', baris: [
    { s: 'n', e: 'excited', t: 'Tiga kata Inggris yang bisa anak pakai hari ini juga.', v: { a: 'diam', i: 'diam', p: 'kata3:0', x: 'kilau' } },
    { s: 'a', e: 'happy', t: '[Cookie, please!]', v: { a: 'tunjuk', i: 'pegang', p: 'kue', c: '*please*', x: 'pop' } },
    { s: 'n', e: 'content', t: '[Please,] kalau minta.', v: { p: 'kata3:1', c: '*please* = kalau minta' } },
    { s: 'a', e: 'excited', t: '[Thank you,] Kak!', v: { a: 'senang', i: 'senang', p: 'kue', c: '*thank you*', x: 'benar' } },
    { s: 'n', e: 'content', t: '[Thank you,] kalau dikasih.', v: { p: 'kata3:2', c: '*thank you* = kalau dikasih' } },
    { s: 'a', e: 'surprised', t: 'Ups, [sorry!]', v: { a: 'kaget', i: 'kaget', p: 'gelas', c: '*sorry*', x: 'jatuh' } },
    { s: 'n', e: 'content', t: '[Sorry,] kalau nggak sengaja salah. Ayah Bunda pakai juga, anak paling cepat niru yang dia dengar.', v: { a: 'senang', i: 'senang', p: 'kata3:3', c: 'Ayah Bunda *pakai juga*', x: 'kilau' } },
  ] },
  { id: 'E3', judul: 'Warna di piring makan', hook: ['Piring makan =', '*buku warna*'], latar: 'dapur', musik: 'lofi-puppy-love', komen: 'MAU', baris: [
    { s: 'n', e: 'excited', t: 'Piring makan Andi itu buku warna yang paling seru.', v: { a: 'senang', i: 'diam', p: 'piring:0', x: 'kilau' } },
    { s: 'i', e: 'happy', t: 'Ini tomat. Warnanya [red.]', v: { i: 'jelasin', p: 'piring:1', c: '*red*', x: 'pop' } },
    { s: 'a', e: 'excited', t: '[Red!]', v: { a: 'senang' } },
    { s: 'i', e: 'curious', t: 'Mana yang [green?]', v: { a: 'mikir', p: 'piring:3', c: 'mana yang *green*?', x: 'pop' } },
    { s: 'a', e: 'excited', t: 'Ini [green!]', v: { a: 'tunjuk', c: '*green!*', x: 'benar' } },
    { s: 'n', e: 'content', t: 'Satu warna sekali makan. Besok ganti warna lain, belajarnya ikut jadwal makan.', v: { a: 'senang', i: 'senang', p: 'piring:0', c: '*1 warna* sekali makan', x: 'kilau' } },
  ] },
  { id: 'U1', judul: 'Kenapa langit biru', hook: ['Kenapa langit', 'warnanya *biru*?'], latar: 'taman', musik: 'chill-childhood', komen: 'BELAJAR', baris: [
    { s: 'a', e: 'curious', t: 'Kak, kenapa langit biru?', v: { a: 'tunjuk', i: 'diam', p: 'langit:0', x: 'pop' } },
    { s: 'n', e: 'calm', t: 'Jawaban "emang gitu" bikin anak berhenti nanya.', v: { a: 'mikir', c: 'jangan *"emang gitu"*' } },
    { s: 'i', e: 'content', t: 'Cahaya matahari itu campuran banyak warna. Pas masuk udara, yang biru paling gampang mantul ke mana-mana.', v: { a: 'diam', i: 'jelasin', p: 'langit:1', c: 'biru *mantul ke mana-mana*', x: 'kilau' } },
    { s: 'a', e: 'surprised', t: 'Jadi birunya mantul-mantul!', v: { a: 'senang', p: 'langit:2', c: '*mantul-mantul!*', x: 'boing' } },
    { s: 'n', e: 'content', t: 'Pertanyaan anak itu pintu. Dijawab, dia makin pengen tahu.', v: { i: 'senang', c: 'pertanyaan = *pintu*', x: 'kilau' } },
  ] },
  { id: 'U2', judul: 'Kenapa daun hijau', hook: ['Kenapa daun', '*hijau* semua?'], latar: 'taman', musik: 'lofi-blue-skies', komen: 'DAMPINGI', baris: [
    { s: 'a', e: 'curious', t: 'Kak, kenapa daun hijau?', v: { a: 'pegang', i: 'diam', p: 'daun:0', x: 'pop' } },
    { s: 'i', e: 'content', t: 'Di dalamnya ada klorofil. Tugasnya nangkap cahaya matahari.', v: { a: 'diam', i: 'jelasin', p: 'daun:1', c: '*klorofil*', x: 'kilau' } },
    { s: 'n', e: 'content', t: 'Pakai cahaya, air, dan udara, daun masak makanan buat pohonnya.', v: { p: 'daun:2', c: 'daun = *dapur pohon*' } },
    { s: 'a', e: 'curious', t: 'Kalau yang kuning?', v: { a: 'tunjuk', p: 'daun:3', c: '', x: 'jatuh' } },
    { s: 'i', e: 'calm', t: 'Udah tua. Hijaunya hilang, warna lain jadi kelihatan.', v: { a: 'mikir', i: 'jelasin', c: 'hijaunya *hilang*' } },
    { s: 'n', e: 'content', t: 'Daun hijau karena lagi kerja. Daun itu dapurnya pohon.', v: { a: 'senang', i: 'senang', p: 'daun:2', c: 'hijau = *lagi kerja*', x: 'kilau' } },
  ] },
  { id: 'U3', judul: 'Cuci tangan pakai sabun', hook: ['Cuci tangan', 'cuma *pakai air*?'], latar: 'kamarmandi', musik: 'freepd-upbeat-funshine', komen: 'MAU', baris: [
    { s: 'a', e: 'happy', t: 'Udah cuci tangan!', v: { a: 'senang', i: 'diam', p: 'tangan:0', x: 'air' } },
    { s: 'n', e: 'calm', t: 'Cuma dibilas air, kotoran yang berminyak masih nempel.', v: { a: 'kaget', p: 'tangan:1', c: 'air aja *belum cukup*', x: 'gagal' } },
    { s: 'i', e: 'content', t: 'Pakai sabun dulu. Gosok telapak, punggung tangan, sela jari, sama kuku.', v: { a: 'diam', i: 'jelasin', p: 'tangan:2', c: 'telapak · punggung · sela · *kuku*', x: 'busa' } },
    { s: 'n', e: 'curious', t: 'Lamanya? Dua kali lagu ulang tahun.', v: { p: 'not', c: '*2x* lagu ulang tahun' } },
    { s: 'a', e: 'happy', t: 'Selamat ulang tahun...', v: { a: 'nyanyi', i: 'senang', p: 'tangan:3', c: '', x: 'busa' } },
    { s: 'n', e: 'content', t: 'Sabun, gosok semua, jangan buru-buru. Itu baru cuci tangan.', v: { a: 'senang', c: '*sabun*, gosok, jangan buru-buru', x: 'kilau' } },
  ] },
];
// tempel ajakan komen + penutup
for (const v of V) v.baris.push({ s: 'n', e: 'excited', t: KOMEN[v.komen], v: { a: 'senang', i: 'senang', p: 'komen:' + v.komen, c: '', x: 'kilau' } }, ...PENUTUP);
module.exports = V;
