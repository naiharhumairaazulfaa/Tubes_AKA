# Pencarian Gaji Karyawan dengan Binary Search Iteratif dan Rekursif 

## Nama Anggota dan NIM
| Nama Anggota | NIM |
| Afifah Khairun Niswah | 103022500029 |
| Naihar Humairaa Zulfaa | 103022500041 |
| Raina Gilby Diawara | 103022500118 |

## Deskripsi Studi Kasus
Aplikasi ini menguji pencarian data karyawan berdasarkan gaji pokok menggunakan dataset

## Tujuan
- Mengimplementasikan **Binary Search Iteratif** dan **Binary Search Rekursif** (serta pengurutan awal di luar blok pengukuran waktu) dalam aplikasi web berbasis HTML, CSS, dan JavaScript murni.
- Membandingkan running time murni kedua versi Binary Search pada berbagai ukuran data uji (`n`) dari dataset asli.

## Struktur Folder
Tubes_AKA/
├── README.md
├── data/
│   └── employee_payroll.csv
├── screenshots/
└── src/
    ├── index.html
    ├── script.js
    └── style.css

## Implementasi Algoritma
### 1. Algoritma Rekursif

Algoritma rekursif merupakan algoritma yang memanggil dirinya sendiri untuk melakukan pencarian data hingga kondisi dasar (base case) terpenuhi.

![Algoritma Rekursif](./screenshots/rekursif.png)

- **Parameter:**
  1. `a`: array data karyawan (sudah terurut menaik berdasarkan `gaji`).
  2. `x`: target nilai `gaji` yang dicari.
  3. `log` (opsional): array untuk menyimpan jejak langkah `[l, m, r]` saat pencarian berlangsung.

- **Nilai kembali:** indeks data yang cocok (`m`), atau `-1` jika tidak ditemukan.

- **Cara kerjanya:**
  1. Mulai dari batas kiri `l = 0` dan batas kanan `r = a.length - 1`.
  2. Selama `l <= r`, ambil indeks tengah `m = (l + r) >> 1`.
  3. Kalau `log` diisi, catat posisi `[l, m, r]`.
  4. Jika `a[m].gaji === x`, langsung kembalikan `m`.
  5. Jika lebih kecil dari `x`, cari ke kanan (`l = m + 1`); jika lebih besar, cari ke kiri (`r = m - 1`).
  6. Jika perulangan selesai dan belum ketemu, kembalikan `-1`[cite: 17].

### 2. Algoritma Iteratif
Algoritma iteratif merupakan algoritma yang menggunakan perulangan untuk melakukan pencarian data hingga kondisi tertentu terpenuhi.

![Algoritma Iteratif](./screenshots/iteratif.jpg.png)

## Hasil Pengujian dan Analisis
### 1. Angka Hasil Uji (ns)
Tabel berikut menunjukkan hasil pengujian waktu eksekusi algoritma iteratif dan rekursif untuk pencarian gaji pokok sebesar 5207.

![Angka Hasil Uji](./screenshots/angka%20hasil%20uji%20(ns).jpeg)

### 2. Grafik Best Case
Grafik berikut menunjukkan perbandingan waktu eksekusi algoritma iteratif dan rekursif pada kondisi terbaik (best case).

![Grafik Best Case](./screenshots/grafik%20best%20case(ns).jpeg)

Rata-rata waktunya hampir sama (iteratif sekitar 12,6 ns, rekursif sekitar 13,1 ns). Karena target pas di posisi tengah, cukup satu kali cek (O(1)). Perbedaan kecil di titik-titik grafik cuma efek overhead pemanggilan fungsi dan optimasi engine JavaScript di browser.

### 3. Grafik Worst Case
Grafik berikut menunjukkan perbandingan waktu eksekusi algoritma iteratif dan rekursif pada kondisi terburuk (worst case).

![Grafik Worst Case](./screenshots/grafik%20worst%20case.jpeg)

Di sini iteratif jauh lebih cepat (rata-rata 25,8 ns vs 49,9 ns, selisih sekitar 48,2%). Saat target tidak ada, pencarian membelah ruang data sampai habis—keduanya tetap logaritmik (O(log n)), tapi rekursif kena biaya tambahan call stack di tiap pemanggilan.

### 4. Grafik Jumlah Langkah Worst Case
Grafik berikut menunjukkan jumlah langkah pencarian berdasarkan ukuran dataset pada kondisi terburuk.

![Grafik Jumlah Langkah Worst Case](./screenshots/grafik%20jumlah%20langkah%20worst%20case.jpeg)

Saat ukuran data (n) naik dari 1 ke 10.000, jumlah langkahnya cuma naik dari 1 ke 14. Ini bukti nyata pertumbuhan logaritmik (O(log n)), dan jumlah langkah kedua versi memang selalu sama untuk n yang sama.

## Analisis Kompleksitas Algoritma
### 1. Binary Search Iteratif
- Pada setiap putaran while (l <= r), ruang pencarian dibagi dua lewat m = (l + r) >> 1.
- Best Case — O(1): Target langsung ketemu di tengah pada cek pertama.
- Worst Case — O(log n): Target tidak ada (atau di ujung), jadi ruang dibagi dua terus sampai l > r. Jumlah langkah maksimalnya sekitar ceil(log2(n + 1)).
- Kompleksitas Ruang — O(1): Hanya pakai variabel tetap (l, r, m) tanpa menambah stack frame baru.

### 2. Binary Search Iteratif
Fungsi memanggil dirinya sendiri untuk mempersempit rentang [l, r] sampai ketemu atau l > r.

Relasi Rekurens & Penjelasan:
T(n) = 1,          jika n = 1
T(n) = T(n/2) + 1, jika n > 1

Penjabaran:
T(n) = T(n/2) + 1
     = T(n/4) + 2
     = ...
     = T(n / 2^k) + k

Artinya: tiap 1 kali belah data (n/2) dihitung 1 langkah (+1).
Saat n / 2^k = 1 -> k = log2(n), maka totalnya O(log n).

- Best Case — O(1): Target langsung cocok di pemanggilan pertama.
- Worst Case — O(log n): Kedalaman rekursi mengikuti jumlah pembelahan data (ceil(log2(n + 1))).
- Kompleksitas Ruang — O(log n): Setiap pemanggilan rekursif menumpuk stack frame baru di call stack sampai kedalaman log2(n).

## Kesimpulan
Kedua versi Binary Search berada di kelas waktu yang sama (O(log n) untuk kasus rata-rata dan terburuk, O(1) untuk kasus terbaik). Namun, Binary Search Iteratif lebih direkomendasikan karena lebih hemat memori (O(1) dibanding O(log n)) dan lebih stabil pada skenario worst case. Angka nanodetik di perangkat lain bisa sedikit berbeda karena optimasi engine JavaScript di browser.