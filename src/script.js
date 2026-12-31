const $ = id => document.getElementById(id);
const rp = x => x.toLocaleString('id-ID');

let urut = [];
let data = [];
let sink = 0;

function parseCSV(text) {
  const lines = text.trim().split(/\r?\n/);
  if (lines.length < 2) return [];
  const sep = ';';
  const headers = lines[0].split(sep).map(h => h.trim().toLowerCase());
  const idx = name => headers.indexOf(name);

  return lines.slice(1)
    .map(line => line.split(sep).map(c => c.trim()))
    .filter(cols => cols.length >= headers.length)
    .map((cols, i) => ({
      id: i + 1,
      dept: cols[idx('department')] ?? '',
      jabatan: cols[idx('job role')] ?? '',
      level: cols[idx('job level')] ?? '',
      gaji: Number(String(cols[idx('monthly income')] ?? 0).replace(/[^\d.-]/g, ''))
    }))
    .filter(row => Number.isFinite(row.gaji) && row.gaji > 0);
}

// untuk uji: n <= jumlah data memakai data asli, selebihnya data buatan
const buat = n => n <= urut.length
  ? urut.slice(0, n)
  : Array.from({ length: n }, (_, i) => ({ gaji: 1000 + i * 2 }));

function iteratif(a, x, log) {
  let l = 0, r = a.length - 1;
  while (l <= r) {
    const m = (l + r) >> 1;
    if (log) log.push([l, m, r]);
    if (a[m].gaji === x) return m;
    if (a[m].gaji < x) l = m + 1;
    else r = m - 1;
  }
  return -1;
}

function rekursif(a, x, l = 0, r = a.length - 1) {
  if (l > r) return -1; 
  const m = (l + r) >> 1;
  if (a[m].gaji === x) return m;
  return a[m].gaji < x ? rekursif(a, x, m + 1, r) : rekursif(a, x, l, m - 1);
}

function tabel(awal, akhir) {
  $('tb').innerHTML = data.map((d, i) =>
    `<tr class="${i >= awal && i <= akhir ? 'hit' : ''}"><td>${i + 1}</td><td>${d.id}</td><td>${d.dept}</td><td>${d.jabatan}</td><td>${d.level}</td><td>${rp(d.gaji)}</td></tr>`
  ).join('');
}

function cari() {
  const x = Number($('q').value), log = [];
  if (!x) {
    $('hasil').textContent = 'Isi dulu gaji yang dicari, contoh 5993.';
    return;
  }
  const i = iteratif(data, x, log), j = rekursif(data, x);
  // gaji bisa kembar: cek tetangga kiri dan kanan
  let awal = i, akhir = i;
  if (i >= 0) {
    while (awal > 0 && data[awal - 1].gaji === x) awal--;
    while (akhir < data.length - 1 && data[akhir + 1].gaji === x) akhir++;
  }
  $('hasil').textContent = i < 0
    ? `Gaji ${rp(x)} tidak ada (${log.length} langkah).`
    : `Ditemukan ${akhir - awal + 1} karyawan bergaji ${rp(x)}. Iteratif: baris ${i + 1}, rekursif: baris ${j + 1}, ${log.length} langkah.`;
  $('langkah').innerHTML = log.map(([l, m, r]) =>
    `<li>kiri ${l + 1}, tengah ${m + 1} (${rp(data[m].gaji)}), kanan ${r + 1}</li>`
  ).join('');
  tabel(awal, akhir);
  if (i >= 0) {
    const b = $('tb').closest('.box');
    b.scrollTop = $('tb').rows[awal].offsetTop - 100;
  }
}

function ukur(f, a, x) {
  const N = 200000, t = [];
  for (let k = 0; k < 5; k++) {
    const s = performance.now();
    for (let i = 0; i < N; i++) sink += f(a, x);
    t.push((performance.now() - s) * 1e6 / N);
  }
  return t.sort((p, q) => p - q)[2]; // median
}

const f = y => y.toFixed(1), avg = a => a.reduce((s, y) => s + y, 0) / a.length;

// grafik garis SVG, sumbu x berskala log10(n)
function grafik(id, ns, seri) {
  const max = Math.max(...seri.flatMap(s => s.d)) * 1.15 || 1;
  const X = n => 45 + Math.log10(n) / 4 * 388, Y = v => 200 - v / max * 180;
  let g = '';
  for (let i = 0; i <= 4; i++) {
    const v = max * i / 4;
    g += `<line x1="45" x2="445" y1="${Y(v)}" y2="${Y(v)}" stroke="var(--line)"/><text x="38" y="${Y(v) + 4}" text-anchor="end">${Math.round(v)}</text>`;
  }
  [1, 10, 100, 1000, 10000].forEach(n => {
    g += `<text x="${X(n)}" y="218" text-anchor="middle">${n}</text>`;
  });
  seri.forEach((s, i) => {
    g += `<polyline fill="none" stroke="${s.c}" stroke-width="2.5" ${i ? 'stroke-dasharray="7 4"' : ''} points="${ns.map((n, k) => X(n) + ',' + Y(s.d[k])).join(' ')}"/>`;
    g += ns.map((n, k) => `<circle cx="${X(n)}" cy="${Y(s.d[k])}" r="3.5" fill="${s.c}"><title>${s.nama}, n=${n}: ${f(s.d[k])}</title></circle>`).join('');
    g += `<rect x="${60 + i * 130}" y="232" width="14" height="4" fill="${s.c}"/><text x="${80 + i * 130}" y="238">${s.nama}</text>`;
  });
  $(id).innerHTML = `<svg viewBox="0 0 460 245" role="img" aria-label="Grafik ${id}">${g}</svg>`;
}

const banding = (it, re) => {
  const a = avg(it), b = avg(re), d = Math.abs(a - b) / Math.max(a, b) * 100;
  return `Rata-rata iteratif ${f(a)} ns dan rekursif ${f(b)} ns. ` + (d < 5 ? 'Keduanya hampir sama.' : `${a < b ? 'Iteratif' : 'Rekursif'} lebih cepat, selisih ${f(d)}%.`);
};

function analisis(ns, h, langkah) {
  const z = ns.length - 1, dua = (i, j) => [
    { nama: 'Iteratif', c: 'var(--a)', d: h[i] },
    { nama: 'Rekursif', c: 'var(--b)', d: h[j] }
  ];
  $('hasilUji').hidden = false;
  grafik('gWorst', ns, dua(1, 3));
  grafik('gBest', ns, dua(0, 2));
  grafik('gStep', ns, [{ nama: 'Kedua versi', c: 'var(--a)', d: langkah }]);
  $('eWorst').textContent = banding(h[1], h[3]) + ' Target tidak ada, sehingga pencarian berjalan sampai data habis.';
  $('eBest').textContent = banding(h[0], h[2]) + ' Target ada di tengah, sehingga cukup satu pemeriksaan: O(1).';
  $('eStep').textContent = `Saat n naik dari ${ns[0]} ke ${ns[z]}, langkah hanya naik dari ${langkah[0]} ke ${langkah[z]}. Ini menunjukkan O(log n).`;
  $('eAkhir').textContent = 'Kedua versi memiliki kelas waktu yang sama. Iteratif lebih hemat memori, O(1) dibanding O(log n). Selisih waktu dapat berubah antar perangkat karena optimasi JavaScript di browser.';
}

async function init() {
  try {
    const res = await fetch('../data/employee.csv');
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const text = await res.text();
    urut = parseCSV(text).sort((p, q) => p.gaji - q.gaji);
    data = urut;
    tabel(-1, -1);
  } catch (err) {
    $('hasil').textContent = `Gagal memuat employee.csv: ${err.message}`;
  }

  $('cari').onclick = cari;
  $('q').onkeydown = e => { if (e.key === 'Enter') cari(); };
  $('acak').onclick = () => {
    if (!data.length) return;
    $('q').value = data[Math.floor(Math.random() * data.length)].gaji;
    cari();
  };

  $('uji').onclick = async () => {
    if (!urut.length) return;
    for (let i = 0; i < 50000; i++) sink += iteratif(urut, i) + rekursif(urut, i); // pemanasan
    const ns = [1, 10, 20, 50, 100, 500, 1000, 1470, 5000, 10000], h = [[], [], [], []], langkah = [];
    $('uji').disabled = true;
    $('hsl').innerHTML = '';
    for (const n of ns) {
      $('uji').textContent = 'Menguji n = ' + n;
      await new Promise(r => setTimeout(r, 30));
      const a = buat(n), best = a[(n - 1) >> 1].gaji, worst = a[n - 1].gaji + 1;
      const v = [ukur(iteratif, a, best), ukur(iteratif, a, worst), ukur(rekursif, a, best), ukur(rekursif, a, worst)];
      v.forEach((y, i) => h[i].push(y));
      const log = [];
      iteratif(a, worst, log);
      langkah.push(log.length);
      $('hsl').innerHTML += `<tr><td>${n}</td>${v.map(y => `<td>${y.toFixed(1)}</td>`).join('')}<td>${log.length}</td></tr>`;
    }
    $('uji').disabled = false;
    $('uji').textContent = 'Jalankan uji';
    analisis(ns, h, langkah);
  };

  document.querySelectorAll('nav button').forEach(b => b.onclick = () => {
    document.querySelectorAll('nav button').forEach(x => x.classList.toggle('on', x === b));
    document.querySelectorAll('section').forEach(x => x.hidden = x.id !== b.dataset.t);
  });
}

init();