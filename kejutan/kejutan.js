// Kejutan ulang tahun Pranala
// gelap -> lilin & lagu 8-bit -> tiup -> pesta -> kunci (AES-GCM + PBKDF2) -> amplop -> surat diketik
// -> foto per bab (bulan): polaroid jatuh ke meja, "dicuci", menumpuk; latar ikut warna foto -> semua foto membentuk hati.
// Lagu: file milik pengirim (ikut terkunci) di piringan vinyl. Kunci bisa berupa jawaban pertanyaan (lihat rapikanJawaban).
(() => {
  const $ = (id) => document.getElementById(id);
  const tenang = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const tidur = (ms) => new Promise((r) => setTimeout(r, tenang ? Math.min(ms, 150) : ms));
  const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  const acak = (a, b) => a + Math.random() * (b - a);
  const pilih = (arr) => arr[Math.floor(Math.random() * arr.length)];
  const WARNA = ['#ffcf7a', '#f48aa8', '#8ad6aa', '#b9a3ee', '#8cc3f2'];

  // =================== wajah ASCII Pranala (lebar 25, simetris di kolom 12) ===================
  function wajah({ mata = 'O', pipi = '~~', mulut = 'w', lirik = 0, baris = 8, tangan = false } = {}) {
    const L = [
      String.raw`    /\             /\    `,
      String.raw`   /  \___________/  \   `,
      String.raw`  /      \  *  /      \  `,
      String.raw` |        \   /        | `,
      ' |' + ' '.repeat(5 + lirik) + 'E' + ' '.repeat(9) + 'E' + ' '.repeat(5 - lirik) + '| ',
      String.raw` |  CC      M      CC  | `,
      String.raw`  \                   /  `,
      String.raw`   '-._____________.-'   `,
    ];
    if (tangan) { L[2] = 'o' + L[2].slice(1, 24) + 'o'; L[3] = '\\' + L[3].slice(1, 24) + '/'; }   // tangan terangkat
    return L.slice(0, baris).map((l) => esc(l)
      .replace('*', '<span class="bintang-k">*</span>')
      .replace(/E/g, mata)
      .replace(/CC/g, `<span class="pipi">${pipi}</span>`)
      .replace('M', mulut)).join('\n');
  }
  const KUE = [
    String.raw`           | |           `,
    String.raw`     .-----| |-----.     `,
    String.raw`    ( *  *  *  *  * )    `,
    String.raw`  ()|~~~~~~~~~~~~~~~|()  `,
    String.raw`    |  happy b'day  |    `,
    String.raw`    '---------------'    `,
  ].map(esc).join('\n');
  function lilin(t, menyala, angin) {
    let ujung, badan;
    if (menyala) {
      ujung = ' '.repeat(12) + `<span class="api">${[',', "'", '`'][t % 3]}</span>`;
      badan = ' '.repeat(11) + `<span class="api">${['(*)', '( )', '{*}'][t % 3]}</span>`;
    } else {
      ujung = ' '.repeat(10 + (t % 4)) + '~';
      badan = ' '.repeat(12) + "'";
    }
    if (angin) badan = badan.replace(/^ {7}/, '<span class="angin">~ ~ ~</span>  '.padEnd(7));
    return ujung + '\n' + badan + '\n' + KUE;
  }
  function barisNot(t) {                                          // not lagu melayang di atas kepala
    const s = Array(25).fill(' ');
    s[(3 + t) % 6 + 1] = '♪'; s[(t * 2) % 7 + 16] = '♫';
    return '<span class="not">' + s.join('') + '</span>';
  }

  // =================== ketik pelan ===================
  async function ketik(el, teks, cepat = 38) {
    el.textContent = '';
    if (tenang) { el.textContent = teks; return; }
    const kursor = document.createElement('span'); kursor.className = 'kursor';
    const node = document.createTextNode('');
    el.append(node, kursor);
    for (const ch of teks) { node.data += ch; await tidur(/[.!?]/.test(ch) ? cepat * 7 : ch === ',' ? cepat * 3 : cepat); }
    kursor.remove();
  }

  // =================== latar: bintang, lampu tumbler, bendera, bokeh ===================
  let lebarHuruf = 9;
  function ukurHuruf() {
    const c = document.createElement('canvas').getContext('2d');
    c.font = '18px VT323';
    const w = c.measureText('MMMMMMMMMM').width / 10;
    if (w > 4) lebarHuruf = w;
  }
  let gridBintang = [], titikBintang = [];
  function bangunBintang() {
    const cols = Math.ceil(innerWidth / lebarHuruf) + 1, rows = Math.ceil(innerHeight * 0.85 / 18);
    gridBintang = Array.from({ length: rows }, () => Array(cols).fill(' '));
    titikBintang = [];
    const n = Math.floor(cols * rows * 0.02);
    for (let k = 0; k < n; k++) {
      const r = Math.floor(Math.random() * rows), c = Math.floor(Math.random() * cols);
      gridBintang[r][c] = pilih(['.', '.', '.', '*', '+', "'"]);
      titikBintang.push([r, c]);
    }
    $('bintang').textContent = gridBintang.map((r) => r.join('')).join('\n');
  }
  function kerlipBintang() {
    for (let k = 0; k < 8 && titikBintang.length; k++) {
      const [r, c] = pilih(titikBintang);
      gridBintang[r][c] = pilih(['.', '+', '*', "'", '.']);
    }
    $('bintang').textContent = gridBintang.map((r) => r.join('')).join('\n');
  }
  function bangunUntaian() {
    const cols = Math.ceil(innerWidth / lebarHuruf) + 1;
    const KAWAT = ['-', '~', '-', '.', '_', '.', '-', '~'];
    let kawat = '', bola = '';
    for (let c = 0; c < cols; c++) {
      kawat += KAWAT[c % 8];
      bola += c % 8 === 4 ? `<span class="bola" style="--c:${WARNA[(c / 8 | 0) % WARNA.length]}">o</span>` : ' ';
    }
    $('untaian').innerHTML = esc(kawat) + '\n' + bola;
    let bendera = '', tali = '';
    for (let c = 0; c < cols; c++) {
      tali += c % 2 ? '-' : '~';
      const k = c % 5, w = WARNA[(c / 5 | 0) % WARNA.length];
      bendera += k === 1 ? `<span style="--c:${w}">\\</span>` : k === 2 ? `<span style="--c:${w}">/</span>` : ' ';
    }
    $('bendera').innerHTML = tali + '\n' + bendera;
  }
  function kerlipLampu() {
    document.querySelectorAll('.untaian .bola').forEach((b) => b.classList.toggle('redup', Math.random() < 0.3));
  }
  function bangunBokeh() {
    const wadah = $('bokeh');
    const C = ['rgba(255,190,110,.9)', 'rgba(255,150,180,.9)', 'rgba(190,160,240,.9)', 'rgba(255,220,150,.9)'];
    for (let i = 0; i < 10; i++) {
      const s = document.createElement('i'), d = acak(60, 170);
      s.style.cssText = `width:${d}px;height:${d}px;left:${acak(-5, 95)}%;top:${acak(5, 90)}%;--c:${C[i % C.length]};` +
        `--x:${acak(-50, 50)}px;--y:${acak(-40, 40)}px;--d:${acak(14, 26)}s`;
      wadah.appendChild(s);
    }
  }
  function hati() {                                              // hati ASCII melayang naik
    const s = document.createElement('span');
    s.textContent = pilih(['♥', '<3', '♡', '*', '♥']);
    s.style.cssText = `left:${acak(4, 94)}%;--c:${pilih(['#e8658a', '#ffb3c6', '#ffcf7a', '#c2456b'])};--x:${acak(-60, 60)}px;--r:${acak(-30, 30)}deg;--d:${acak(7, 12)}s`;
    $('hati-terbang').appendChild(s);
    setTimeout(() => s.remove(), 12500);
  }
  ukurHuruf();
  bangunBintang(); bangunUntaian(); bangunBokeh();
  if (document.fonts) document.fonts.ready.then(() => { ukurHuruf(); bangunBintang(); bangunUntaian(); });
  let ukurUlang = 0;
  addEventListener('resize', () => { clearTimeout(ukurUlang); ukurUlang = setTimeout(() => { bangunBintang(); bangunUntaian(); }, 250); });
  if (!tenang) { setInterval(kerlipBintang, 700); setInterval(kerlipLampu, 900); }

  // cahaya lilin berdenyut
  let glow = 0, glowOn = false;
  setInterval(() => {
    const target = glowOn ? 0.75 + Math.random() * 0.25 : 0;
    glow += (target - glow) * 0.3;
    document.body.style.setProperty('--glow', glow.toFixed(3));
  }, 120);

  // =================== pindah adegan ===================
  let hatiTimer = 0;
  function ganti(id) {
    document.querySelectorAll('.adegan').forEach((s) => { s.hidden = s.id !== id; });
    document.body.classList.toggle('mode-foto', id === 'a-foto');
    window.scrollTo(0, 0);
    clearInterval(hatiTimer);
    if (!tenang && ['a-amplop', 'a-surat', 'a-foto', 'a-akhir'].includes(id)) hatiTimer = setInterval(hati, 1600);
  }

  // =================== lagu ulang tahun 8-bit (melodi lama milik umum), pelan ===================
  let ac = null, nyala = true;
  const btnSuara = $('suara');
  btnSuara.addEventListener('click', () => {
    nyala = !nyala;
    btnSuara.textContent = 'musik: ' + (nyala ? 'nyala' : 'mati');
    btnSuara.setAttribute('aria-pressed', String(nyala));
    if (ac) (nyala ? ac.resume() : ac.suspend());
  });
  function mainkanLagu() {
    if (!ac) return Promise.resolve();
    const N = { G4: 392, A4: 440, B4: 494, C5: 523, D5: 587, E5: 659, F5: 698, G5: 784 };
    const L = [['G4', .75], ['G4', .25], ['A4', 1], ['G4', 1], ['C5', 1], ['B4', 2],
               ['G4', .75], ['G4', .25], ['A4', 1], ['G4', 1], ['D5', 1], ['C5', 2],
               ['G4', .75], ['G4', .25], ['G5', 1], ['E5', 1], ['C5', 1], ['B4', 1], ['A4', 2],
               ['F5', .75], ['F5', .25], ['E5', 1], ['C5', 1], ['D5', 1], ['C5', 3]];
    const ketuk = 0.42;
    let t = ac.currentTime + 0.15;
    for (const [n, d] of L) {
      const o = ac.createOscillator(), g = ac.createGain();
      o.type = 'square'; o.frequency.value = N[n];
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(0.045, t + 0.02);
      g.gain.exponentialRampToValueAtTime(0.0001, t + d * ketuk * 0.92);
      o.connect(g).connect(ac.destination);
      o.start(t); o.stop(t + d * ketuk);
      t += d * ketuk;
    }
    return new Promise((r) => setTimeout(r, (t - ac.currentTime) * 1000));
  }

  // =================== konfeti ===================
  const cv = $('confetti'), cx = cv.getContext('2d');
  let bits = [];
  function konfeti() {
    if (tenang) return;
    cv.width = innerWidth * devicePixelRatio; cv.height = innerHeight * devicePixelRatio;
    for (let i = 0; i < 150; i++) bits.push({ x: Math.random() * cv.width, y: -Math.random() * cv.height * 0.6, v: 1.5 + Math.random() * 3,
      w: 5 + Math.random() * 6, a: Math.random() * 6, s: (Math.random() - 0.5) * 0.2, c: WARNA[i % WARNA.length] });
    const step = () => {
      cx.clearRect(0, 0, cv.width, cv.height);
      bits = bits.filter((b) => b.y < cv.height + 20);
      for (const b of bits) {
        b.y += b.v * devicePixelRatio; b.x += Math.sin(b.a) * devicePixelRatio; b.a += b.s;
        cx.save(); cx.translate(b.x, b.y); cx.rotate(b.a); cx.fillStyle = b.c; cx.fillRect(-b.w / 2, -b.w / 4, b.w, b.w / 2); cx.restore();
      }
      if (bits.length) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }

  // =================== 1. gelap: Pranala mengintip ===================
  const intip = $('ascii-intip');
  let kedip = 0;
  const gambarIntip = () => {
    const lirik = [0, 0, -1, -1, 0, 0, 1, 1][Math.floor(kedip / 5) % 8];
    intip.innerHTML = wajah({ mata: kedip % 11 === 0 ? '-' : 'O', pipi: '  ', lirik, baris: 5 });
  };
  const intipLoop = setInterval(() => { kedip++; gambarIntip(); }, 260);
  gambarIntip();
  (async () => {
    await tidur(800);
    await ketik($('t-gelap'), 'Sstt... lampunya kumatikan dulu ya.');
    await tidur(400);
    $('b-mulai').hidden = false;
    $('b-mulai').focus();
  })();

  // =================== 2. lilin & harapan ===================
  let tik = 0, menyala = true, angin = false, wajahLilin = { mata: 'O', pipi: '~~', mulut: 'w' };
  const lilinEl = $('ascii-lilin');
  const gambarLilin = () => {
    lilinEl.innerHTML = (menyala ? barisNot(Math.floor(tik / 3)) : ' ') + '\n' + wajah(wajahLilin) + '\n' + lilin(tik, menyala, angin);
  };
  let lilinLoop = 0;
  $('b-mulai').addEventListener('click', async () => {
    clearInterval(intipLoop);
    try { ac = new (window.AudioContext || window.webkitAudioContext)(); } catch (_) { ac = null; }
    if (ac) btnSuara.hidden = false;
    ganti('a-lilin');
    glowOn = true;
    gambarLilin();
    lilinLoop = setInterval(() => {
      tik++;
      if (menyala && !angin) wajahLilin.mata = tik % 14 === 0 ? '-' : 'O';
      gambarLilin();
    }, 180);
    const lagu = mainkanLagu();
    await tidur(900);
    await ketik($('t-lilin'), 'Pejamkan mata, buat satu harapan dulu...');
    await Promise.race([lagu, tidur(15000)]);
    $('b-tiup').hidden = false;
    $('b-tiup').focus();
  });

  // =================== 3. tiup lilin, lampu menyala, pesta ===================
  $('b-tiup').addEventListener('click', async () => {
    $('b-tiup').hidden = true;
    wajahLilin = { mata: '-', pipi: '()', mulut: 'o' };           // pipi menggembung: fuuuh~
    angin = true;
    $('t-lilin').textContent = 'Fuuuh~';
    await tidur(700);
    menyala = false; glowOn = false;
    await tidur(400);
    angin = false; wajahLilin = { mata: '^', pipi: '~~', mulut: 'w' };
    await tidur(1100);
    clearInterval(lilinLoop);
    document.body.classList.add('terang');
    ganti('a-pesta');
    konfeti();
    const pesta = $('ascii-pesta');
    let n = 0;
    const kilau = ['  *    .    *    .    *  ', '  .    *    .    *    .  '];
    const gambarPesta = () => {
      const naik = n % 2 === 0;
      pesta.innerHTML = '<span class="bintang-k">' + kilau[n % 2] + '</span>\n' + (naik ? '' : '\n') +
        wajah({ mata: '^', pipi: '//', mulut: 'w', tangan: naik }) + (naik ? '\n' : '');
    };
    gambarPesta();
    const pestaLoop = setInterval(() => { n++; gambarPesta(); }, 420);
    await tidur(600);
    await ketik($('t-pesta'), 'Selamat ulang tahun! Pranala punya satu hadiah lagi untukmu: kenangan kalian.');
    $('b-hadiah').hidden = false;
    $('b-hadiah').focus();
    $('b-hadiah').addEventListener('click', () => { clearInterval(pestaLoop); bukaKunci(); }, { once: true });
  });

  // =================== 4. kunci kenangan ===================
  // kenangan.dat = "PRNL1\n" + kepala JSON (garam, iv, petunjuk) + "\n" + data terenkripsi (biner)
  let berkas = null;
  function bacaBerkas(buf) {
    const u8 = new Uint8Array(buf);
    const n1 = u8.indexOf(10), n2 = u8.indexOf(10, n1 + 1);
    const td = new TextDecoder();
    if (n1 < 0 || n2 < 0 || td.decode(u8.subarray(0, n1)) !== 'PRNL1') throw new Error('format');
    const kepala = JSON.parse(td.decode(u8.subarray(n1 + 1, n2)));
    kepala.isi = u8.subarray(n2 + 1);
    return kepala;
  }
  async function bukaKunci() {
    ganti('a-kunci');
    btnSuara.hidden = true;
    $('ascii-ngintip').innerHTML = wajah({ mata: 'o', pipi: '  ', baris: 5 });
    try {
      const r = await fetch('kenangan.dat', { cache: 'no-store' });
      if (!r.ok) throw new Error('tidak ada');
      berkas = bacaBerkas(await r.arrayBuffer());
      if (berkas.petunjuk) {                                      // kunci berupa pertanyaan/petunjuk: jawabannya boleh terlihat saat diketik
        const tanya = /\?\s*$/.test(berkas.petunjuk);
        $('judul-kunci').textContent = tanya ? 'Jawab dulu, ya' : 'Hadiah ini terkunci';
        $('pengantar-kunci').textContent = 'Isinya surat, lagu, dan foto-foto kenangan kita. ' +
          (tanya ? 'Pranala mau tanya satu hal dulu.' : 'Ini petunjuk sandinya dari Pranala:');
        $('petunjuk').textContent = berkas.petunjuk;
        $('petunjuk').classList.add('tanya');
        $('petunjuk').hidden = false;
        $('label-sandi').textContent = tanya ? 'Jawabanmu' : 'Sandi';
        $('sandi').type = 'text';
        $('sandi').placeholder = tanya ? 'ketik jawabannya' : 'ketik sandinya';
      }
      $('sandi').focus();
    } catch (_) {
      $('salah').textContent = 'Hadiahnya masih dibungkus. Coba buka lagi nanti ya.';
      $('sandi').disabled = true; $('b-buka').disabled = true;
    }
  }
  const b64 = (s) => Uint8Array.from(atob(s), (c) => c.charCodeAt(0));
  // Jawaban dirapikan sebelum jadi kunci (SAMA dengan alat/kunci-foto.js): huruf kecil, spasi rapi,
  // angka diambil dari teks ("19 tahun" -> "19"), angka dalam kata juga dikenali ("sembilan belas" -> "19").
  const SATUAN = { nol: 0, satu: 1, dua: 2, tiga: 3, empat: 4, lima: 5, enam: 6, tujuh: 7, delapan: 8, sembilan: 9 };
  function rapikanJawaban(s) {
    s = String(s).normalize('NFKC').toLowerCase().replace(/\s+/g, ' ').trim();
    const d = s.match(/\d+/);
    if (d) return String(parseInt(d[0], 10));
    const u = '(dua|tiga|empat|lima|enam|tujuh|delapan|sembilan)', m1 = s.match(new RegExp('\\b' + u + ' ?belas\\b')),
      m2 = s.match(new RegExp('\\b' + u + ' ?puluh(?: (satu|dua|tiga|empat|lima|enam|tujuh|delapan|sembilan))?\\b'));
    if (m1) return String(10 + SATUAN[m1[1]]);
    if (/\bsebelas\b/.test(s)) return '11';
    if (m2) return String(SATUAN[m2[1]] * 10 + (m2[2] ? SATUAN[m2[2]] : 0));
    if (/\bsepuluh\b/.test(s)) return '10';
    const m3 = s.match(/\b(nol|satu|dua|tiga|empat|lima|enam|tujuh|delapan|sembilan)\b/);
    return m3 ? String(SATUAN[m3[1]]) : s;
  }
  async function bukaIsi(sandi) {
    const dasar = await crypto.subtle.importKey('raw', new TextEncoder().encode(sandi), 'PBKDF2', false, ['deriveKey']);
    const kunci = await crypto.subtle.deriveKey({ name: 'PBKDF2', salt: b64(berkas.salt), iterations: berkas.iter, hash: 'SHA-256' },
      dasar, { name: 'AES-GCM', length: 256 }, false, ['decrypt']);
    const polos = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: b64(berkas.iv) }, kunci, berkas.isi);
    return JSON.parse(new TextDecoder().decode(polos));
  }
  let isi = null, salahKe = -1;
  $('f-kunci').addEventListener('submit', async (e) => {
    e.preventDefault();
    if (!berkas) return;
    const btn = $('b-buka');
    btn.disabled = true; btn.textContent = 'membuka...';
    $('salah').textContent = '';
    const kartu = $('f-kunci');
    kartu.classList.remove('goyang');
    try {
      isi = await bukaIsi(rapikanJawaban($('sandi').value));
      $('ascii-ngintip').innerHTML = wajah({ mata: '^', pipi: '//', baris: 5 });
      kartu.classList.add('benar');
      btn.textContent = 'benar!';
      await tidur(1000);
      keAmplop();
    } catch (_) {
      salahKe++;
      $('ascii-ngintip').innerHTML = wajah({ mata: 'o', pipi: '  ', mulut: '-', lirik: -1, baris: 5 });
      $('salah').textContent = berkas.petunjuk ? ['Hmm, bukan itu. Coba lagi ya~', 'Belum cocok. Pelan-pelan saja~', 'Coba sekali lagi, ya'][salahKe % 3]
        : 'Sandinya belum cocok. Coba lagi ya.';
      void kartu.offsetWidth; kartu.classList.add('goyang');
      btn.disabled = false; btn.textContent = 'buka';
      $('sandi').select();
    }
  });

  // =================== piringan vinyl: lagu milik pengirim, ikut terkunci ===================
  const lagu = new Audio();
  lagu.loop = true;
  lagu.preload = 'auto';
  let laguAda = false;
  const vinyl = $('vinyl');
  const mmss = (s) => (isFinite(s) ? Math.floor(s / 60) + ':' + String(Math.floor(s % 60)).padStart(2, '0') : '-:--');
  function siapkanVinyl() {
    const l = isi && isi.lagu;
    if (!l || !l.src) return;                                     // tanpa lagu: halaman tetap jalan, hening
    laguAda = true;
    $('judul-lagu').textContent = l.judul || 'Lagu kita';
    $('artis').textContent = l.artis || '';
    if (l.sampul) { $('sampul').src = l.sampul; $('sampul').hidden = false; $('label-ascii').hidden = true; }
    // data URI -> blob: lebih ringan untuk diputar & digeser
    try {
      const [kepala, data] = l.src.split(',');
      const tipe = (kepala.match(/data:([^;]+)/) || [])[1] || 'audio/mpeg';
      const bin = atob(data), u8 = new Uint8Array(bin.length);
      for (let i = 0; i < bin.length; i++) u8[i] = bin.charCodeAt(i);
      lagu.src = URL.createObjectURL(new Blob([u8], { type: tipe }));
    } catch (_) { lagu.src = l.src; }
    vinyl.hidden = false;
    document.body.classList.add('berlagu');
  }
  lagu.addEventListener('play', () => { vinyl.classList.add('main'); $('vinyl-petunjuk').hidden = true; });
  lagu.addEventListener('pause', () => vinyl.classList.remove('main'));
  setInterval(() => { if (laguAda) $('waktu').textContent = mmss(lagu.currentTime) + ' / ' + mmss(lagu.duration); }, 500);
  $('piringan').addEventListener('click', () => { if (lagu.paused) lagu.play().catch(() => {}); else lagu.pause(); });
  function putarLagu() {
    if (!laguAda) return;
    if (ac) ac.suspend();
    lagu.volume = 0.9;
    lagu.play().catch(() => { $('vinyl-petunjuk').hidden = false; });   // mis. diblokir peramban: ketuk piringan
  }

  // =================== 5. amplop ===================
  function keAmplop() {
    $('alamat').textContent = isi.untuk ? 'untuk ' + isi.untuk : 'untukmu';
    ganti('a-amplop');
    siapkanVinyl();
  }
  $('amplop').addEventListener('click', async () => {
    const a = $('amplop');
    if (a.classList.contains('buka')) return;
    putarLagu();                                                  // ketukan ini sekaligus menyalakan lagu
    a.classList.add('buka');
    $('ketuk').hidden = true;
    await tidur(2300);
    bacaSurat();
  });

  // =================== 6. surat diketik ===================
  async function bacaSurat() {
    ganti('a-surat');
    $('untuk').textContent = isi.untuk ? 'Untuk ' + isi.untuk + ',' : '';
    $('dari').textContent = '';
    const wadah = $('isi-surat');
    wadah.innerHTML = '';
    await tidur(500);
    for (const para of (isi.pesan || '').split(/\n\s*\n/)) {
      const p = document.createElement('p');
      wadah.appendChild(p);
      await ketik(p, para.trim(), 34);
      await tidur(500);
    }
    if (isi.dari) await ketik($('dari'), '— ' + isi.dari, 60);
    await tidur(900);
    $('lanjut').hidden = false;
    await ketik($('lanjut'), '...dan ini kenangan kita ~', 45);
    await tidur(2200);
    $('lanjut').hidden = true;
    mulaiFoto();
  }

  // =================== 7. kenangan: bab per bulan, polaroid jatuh ke meja lalu "dicuci" ===================
  const BULAN = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'];
  const SINGKAT = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];
  const DURASI = 4400;                                            // foto diam setelah judulnya selesai diketik
  const SISA_TUMPUK = 3;                                          // foto lama yang masih terlihat menumpuk di meja
  let fIdx = -1, fJeda = false, fTimer = 0, fAktif = null, fToken = 0, babAktif = null, geserTadi = false;
  const daftar = () => (isi && isi.foto) || [];
  const meja = $('tumpukan'), pita = $('pita');
  const bulanDari = (f) => (f.iso || '').slice(0, 7);
  const namaBab = (f) => { const [y, m] = (f.iso || '').split('-'); return y ? BULAN[+m - 1] + ' ' + y : 'kenangan kita'; };
  function progres() { $('progres').textContent = String(fIdx + 1).padStart(2, '0') + ' / ' + String(daftar().length).padStart(2, '0'); }
  let suasanaKe = 0;                                              // latar ikut warna foto: foto yang sama, besar & sangat buram
  function suasana(src) {
    const img = $('suasana').children;
    suasanaKe ^= 1;
    img[suasanaKe].src = src;
    img[suasanaKe].classList.add('aktif');
    img[suasanaKe ^ 1].classList.remove('aktif');
  }
  function bangunPita() {
    pita.innerHTML = '';
    let bln = '';
    daftar().forEach((f, i) => {
      if (bulanDari(f) && bulanDari(f) !== bln) {
        bln = bulanDari(f);
        const s = document.createElement('span');
        s.className = 'pita-bulan'; s.textContent = SINGKAT[+bln.slice(5) - 1]; s.setAttribute('aria-hidden', 'true');
        pita.appendChild(s);
      }
      const b = document.createElement('button');
      b.type = 'button'; b.className = 'pita-foto'; b.dataset.i = i;
      b.setAttribute('aria-label', 'Foto ' + (i + 1) + ': ' + (f.ket || ''));
      b.innerHTML = '<img alt="">';
      b.firstChild.src = f.src;
      b.addEventListener('click', () => tampilFoto(i, true));
      pita.appendChild(b);
    });
  }
  function sorotPita(i) {
    let aktif = null;
    pita.querySelectorAll('.pita-foto').forEach((b) => {
      const k = +b.dataset.i;
      b.classList.toggle('aktif', k === i); b.classList.toggle('lewat', k < i);
      if (k === i) aktif = b;
    });
    if (aktif) pita.scrollTo({ left: aktif.offsetLeft - pita.clientWidth / 2 + aktif.offsetWidth / 2, behavior: tenang ? 'auto' : 'smooth' });
  }
  function sapuMeja() {                                           // bab baru: meja dibersihkan, foto lama meluncur keluar
    meja.querySelectorAll('.polaroid').forEach((p, k) => {
      p.classList.remove('masuk', 'tumpuk');
      p.style.setProperty('--px', ((k % 2 ? 1 : -1) * acak(70, 110)).toFixed(0) + 'vw');
      p.style.setProperty('--pr', acak(-30, 30).toFixed(0) + 'deg');
      p.classList.add('pergi');
      setTimeout(() => p.remove(), 950);
    });
    fAktif = null;
  }
  function keTumpukan(p) {
    p.classList.remove('masuk');
    p.style.setProperty('--px', acak(-36, 36).toFixed(0) + 'px');
    p.style.setProperty('--py', acak(-24, 18).toFixed(0) + 'px');
    p.style.setProperty('--pr', acak(-13, 13).toFixed(1) + 'deg');
    p.classList.add('tumpuk');
    const t = [...meja.querySelectorAll('.polaroid.tumpuk:not(.pudar)')];
    t.slice(0, Math.max(0, t.length - SISA_TUMPUK)).forEach((q) => { q.classList.add('pudar'); setTimeout(() => q.remove(), 750); });
  }
  function percik(fig, banyak) {                                  // bintang & hati kecil memercik saat foto mendarat
    if (tenang) return;
    const r = fig.getBoundingClientRect(), m = meja.getBoundingClientRect(), n = banyak ? 26 : 12;
    const cx = r.left + r.width / 2 - m.left, cy = r.top + r.height / 2 - m.top, rad = Math.max(r.width, r.height) * 0.6;
    for (let k = 0; k < n; k++) {
      const s = document.createElement('span'), a = (k / n) * Math.PI * 2 + acak(-0.2, 0.2), d = rad * acak(0.85, 1.3);
      s.className = 'percik';
      s.textContent = banyak ? pilih(['♥', '♥', '<3', '♡', '✦']) : pilih(['✦', '*', '+', '✧', '♥', '.']);
      s.style.cssText = `left:${cx}px;top:${cy}px;--c:${pilih(WARNA)};--tx:${(Math.cos(a) * d).toFixed(0)}px;--ty:${(Math.sin(a) * d).toFixed(0)}px;--s:${acak(0.8, 1.6).toFixed(2)}`;
      meja.appendChild(s);
      setTimeout(() => s.remove(), 1300);
    }
  }
  async function tampilBab(f, token) {
    if (tenang) return;                                           // gerak dikurangi: tanpa kartu bab (judul bulan tetap di atas)
    const el = $('bab'), [y, m] = f.iso.split('-');
    el.querySelector('.bab-bulan').textContent = BULAN[+m - 1];
    el.querySelector('.bab-tahun').textContent = y;
    el.hidden = false;
    el.classList.remove('main'); void el.offsetWidth; el.classList.add('main');
    await tidur(2100);
    if (token === fToken) el.hidden = true;
  }
  function ukurBingkai(fig) {
    const img = fig.querySelector('img'), w0 = img.naturalWidth || 4, h0 = img.naturalHeight || 3;
    const maxW = Math.min(Math.min(meja.clientWidth - 32, 640) * 0.86, 460), maxH = Math.max(120, meja.clientHeight - 100);
    const k = Math.min(maxW / w0, maxH / h0), w = Math.round(w0 * k), h = Math.round(h0 * k);
    fig.querySelector('.bingkai').style.cssText = `width:${w}px;height:${h}px`;
    fig.querySelector('figcaption').style.maxWidth = w + 'px';
  }
  async function tampilFoto(i, manual) {
    const L = daftar(), f = L[i];
    if (!f) return;
    const token = ++fToken;
    clearTimeout(fTimer);
    $('bab').hidden = true;
    fIdx = i; progres(); sorotPita(i);
    $('bab-kecil').textContent = namaBab(f);
    if (bulanDari(f) !== babAktif) {                              // bulan baru = bab baru
      const adaFoto = !!meja.querySelector('.polaroid');
      babAktif = bulanDari(f);
      sapuMeja();
      if (!manual && f.iso) {
        if (adaFoto) await tidur(500);
        if (token !== fToken) return;
        await tampilBab(f, token);
        if (token !== fToken) return;
      }
    } else if (fAktif) { keTumpukan(fAktif); fAktif = null; }
    const fig = document.createElement('figure'), kiri = i % 2 === 0;
    fig.className = 'polaroid masuk';
    fig.style.setProperty('--r', ((kiri ? -1 : 1) * acak(1.5, 4.5)).toFixed(1) + 'deg');
    fig.style.setProperty('--dx', ((kiri ? -1 : 1) * acak(8, 22)).toFixed(0) + 'vw');
    fig.innerHTML = '<span class="selotip"></span><div class="bingkai"><img alt=""><span class="kilau"></span><span class="stempel"></span></div>' +
      '<figcaption><span class="ket"></span></figcaption>';
    const img = fig.querySelector('img');
    img.src = f.src; img.alt = f.ket || 'Foto kenangan';
    try { await img.decode(); } catch (_) {}
    if (token !== fToken) return;
    ukurBingkai(fig);
    const z0 = i % 3 === 1 ? 1.14 : 1.02, z1 = i % 3 === 1 ? 1.02 : 1.14;    // gerak pelan: zoom masuk / keluar bergantian
    const gx = acak(-3, 3).toFixed(1), gy = acak(-3, 3).toFixed(1);
    img.style.setProperty('--kb0', `scale(${z0}) translate(${-gx}%, ${-gy}%)`);
    img.style.setProperty('--kb1', `scale(${z1}) translate(${gx}%, ${gy}%)`);
    if (f.iso) fig.querySelector('.stempel').textContent = "'" + f.iso.slice(2, 4) + ' ' + f.iso.slice(5, 7) + ' ' + f.iso.slice(8, 10);
    fig.addEventListener('click', () => { if (geserTadi) { geserTadi = false; return; } jedaLanjut(); });
    meja.appendChild(fig);
    fAktif = fig;
    suasana(f.src);
    const terakhir = i === L.length - 1;
    await tidur(tenang ? 0 : 900);
    if (token !== fToken) return;
    percik(fig, terakhir);
    await ketik(fig.querySelector('.ket'), f.ket || '', 55);
    if (token !== fToken) return;
    jadwal(terakhir ? DURASI * 1.6 : DURASI);
  }
  function jadwal(ms) { clearTimeout(fTimer); if (!fJeda) fTimer = setTimeout(maju, ms || DURASI); }
  function maju() {
    if (fIdx + 1 >= daftar().length) { keAkhir(); return; }
    tampilFoto(fIdx + 1);
  }
  function jedaLanjut() {
    fJeda = !fJeda;
    $('b-jeda').textContent = fJeda ? '[ > ]' : '[ || ]';
    $('b-jeda').setAttribute('aria-label', fJeda ? 'Lanjutkan' : 'Jeda');
    jadwal();
  }
  function mulaiFoto() {
    ganti('a-foto');
    fJeda = true; jedaLanjut();
    clearTimeout(fTimer);
    meja.querySelectorAll('.polaroid, .percik').forEach((p) => p.remove());
    fAktif = null; babAktif = null; fIdx = -1;
    bangunPita();
    tampilFoto(0);
  }
  $('b-maju').addEventListener('click', () => { if (fIdx + 1 < daftar().length) tampilFoto(fIdx + 1, true); else keAkhir(); });
  $('b-mundur').addEventListener('click', () => { if (fIdx > 0) tampilFoto(fIdx - 1, true); });
  $('b-jeda').addEventListener('click', jedaLanjut);
  let sx = null;                                                   // geser foto ke kiri/kanan di HP
  meja.addEventListener('pointerdown', (e) => { sx = e.clientX; });
  meja.addEventListener('pointerup', (e) => {
    if (sx === null) return;
    const dx = e.clientX - sx; sx = null;
    if (Math.abs(dx) > 45) { geserTadi = true; setTimeout(() => { geserTadi = false; }, 400); $(dx < 0 ? 'b-maju' : 'b-mundur').click(); }
  });
  addEventListener('keydown', (e) => {
    if ($('a-foto').hidden || e.target.closest('input, textarea')) return;
    if (e.key === 'ArrowRight') $('b-maju').click();
    else if (e.key === 'ArrowLeft') $('b-mundur').click();
    else if (e.key === ' ' && !e.target.closest('button')) { e.preventDefault(); jedaLanjut(); }
  });
  addEventListener('resize', () => { if (fAktif && !$('a-foto').hidden) ukurBingkai(fAktif); });

  // =================== 8. semua kenangan: foto-foto terbang membentuk hati, urut waktu ===================
  function titikHati(n) {                                         // n titik berjarak sama di sepanjang garis hati: mulai kanan lekuk atas, berputar, berakhir kiri lekuk
    const P = [];
    let total = 0, prev = null, x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9;
    for (let k = 0; k <= 1440; k++) {
      const t = (k / 1440) * Math.PI * 2;
      const x = 16 * Math.sin(t) ** 3, y = -(13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t));
      if (prev) total += Math.hypot(x - prev[0], y - prev[1]);
      P.push([x, y, total]); prev = [x, y];
      x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y);
    }
    // lekuk atas dibiarkan kosong sampai garisnya sudah 10% lebar ke samping: foto pertama & terakhir tidak saling menutupi
    const celah = P.find((p) => (p[0] - x0) / (x1 - x0) >= 0.6)[2], out = [];
    for (let j = 0, k = 0; j < n; j++) {
      const target = n < 2 ? total / 2 : celah + (j / (n - 1)) * (total - 2 * celah);
      while (k < P.length - 1 && P[k][2] < target) k++;
      out.push([(P[k][0] - x0) / (x1 - x0), (P[k][1] - y0) / (y1 - y0)]);
    }
    return out;
  }
  function lihat(f) {
    $('lihat-img').src = f.src; $('lihat-img').alt = f.ket || 'Foto kenangan';
    $('lihat-ket').textContent = [f.ket, f.tgl].filter(Boolean).join(', ');
    $('lihat').showModal();
  }
  let degupTimer = 0;
  function keAkhir() {
    clearTimeout(fTimer); fToken++;
    ganti('a-akhir');
    const g = $('galeri'), L = daftar(), pts = titikHati(L.length);
    g.classList.remove('utuh');
    g.querySelectorAll('.mini').forEach((e) => e.remove());
    const W = g.clientWidth, H = g.clientHeight;
    L.forEach((f, i) => {
      const [X, Y] = pts[i], b = document.createElement('button');
      b.type = 'button'; b.className = 'mini';
      b.style.cssText = `--x:${X.toFixed(4)};--y:${Y.toFixed(4)};--r:${((i % 2 ? 1 : -1) * acak(2, 9)).toFixed(1)}deg;` +
        `--fx:${((0.5 - X) * W).toFixed(0)}px;--fy:${((0.45 - Y) * H).toFixed(0)}px;--d:${tenang ? 0 : 500 + i * 95}ms`;
      b.setAttribute('aria-label', (f.ket || 'Foto kenangan') + (f.tgl ? ', ' + f.tgl : ''));
      b.innerHTML = '<img alt="">';
      b.firstChild.src = f.src;
      b.addEventListener('click', () => lihat(f));
      g.appendChild(b);
    });
    $('hitung').textContent = L.length + ' kenangan\ndan masih banyak lagi';
    $('ascii-akhir').innerHTML = '<span class="hati">  ♥        &lt;3        ♥  </span>\n' +
      wajah({ mata: '<span class="hati">♥</span>', pipi: '//', mulut: 'w' });
    clearTimeout(degupTimer);
    degupTimer = setTimeout(() => { g.classList.add('utuh'); konfeti(); }, tenang ? 0 : 500 + L.length * 95 + 900);
  }
  $('b-ulang').addEventListener('click', mulaiFoto);
  $('b-surat').addEventListener('click', () => { ganti('a-surat'); $('b-ke-akhir').hidden = false; });
  $('b-ke-akhir').addEventListener('click', () => { $('b-ke-akhir').hidden = true; keAkhir(); });
})();
