# Pencarian Gaji Karyawan dengan Binary Search Iteratif dan Rekursif 

## Nama Anggota dan NIM
| Nama Anggota | NIM |
| Afifah Khairun Niswah | 103022500029 |
| Naihar Humairaa Zulfaa | 103022500041 |
| Raina Gilby Diawara | 103022500118 |

## Deskripsi Studi Kasus
Aplikasi ini menguji pencarian data karyawan berdasarkan gaji pokok menggunakan dataset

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

### 3. Grafik Worst Case

Grafik berikut menunjukkan perbandingan waktu eksekusi algoritma iteratif dan rekursif pada kondisi terburuk (worst case).

![Grafik Worst Case](./screenshots/grafik%20worst%20case.jpeg)

### 4. Grafik Jumlah Langkah Worst Case

Grafik berikut menunjukkan jumlah langkah pencarian berdasarkan ukuran dataset pada kondisi terburuk.

![Grafik Jumlah Langkah Worst Case](./screenshots/grafik%20jumlah%20langkah%20worst%20case.jpeg)