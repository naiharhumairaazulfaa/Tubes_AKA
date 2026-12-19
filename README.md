# Analisis Perbandingan Binary Search Iteratif dan Rekursif untuk Pencarian Data Karyawan Berdasarkan Gaji Pokok

## Nama Anggota dan NIM
| Nama Anggota | NIM |
| Afifah Khairun Niswah | 103022500029 |
| Naihar Humairaa Zulfaa | 103022500041 |
| Raina Gilby Diawara | 103022500118 |

## Deskripsi Studi Kasus
Aplikasi ini menguji pencarian data karyawan berdasarkan gaji pokok menggunakan dataset


## Implementasi Algoritma

### 1. Algoritma Rekursif

Algoritma rekursif merupakan algoritma yang memanggil dirinya sendiri hingga mencapai kondisi dasar (base case).

![Algoritma Rekursif](./screenshots/rekursif.jpg.png)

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

Algoritma iteratif menggunakan perulangan untuk menjalankan proses secara berulang hingga kondisi tertentu terpenuhi.

![Algoritma Iteratif](./screenshots/iteratif.jpg.png)

- **Parameter:**
  1. `a`: array data karyawan (sudah terurut menaik berdasarkan `gaji`).
  2. `x`: target nilai `gaji` yang dicari.
  3. `l` (opsional, default `0`): batas indeks kiri ruang pencarian.

  4. `r` (opsional, default `a.length - 1`): batas indeks kanan ruang pencarian.
- **Nilai kembali:** indeks data yang cocok (`m`), atau `-1` jika tidak ditemukan.

- **Cara kerjanya:**
  1. Jika `l > r` (*base case*), rentang pencarian habis dan fungsi mengembalikan `-1`.
  2. Ambil indeks tengah `m = (l + r) >> 1`.
  3. Jika `a[m].gaji === x`, langsung kembalikan `m`.
  4. Jika `a[m].gaji < x`, panggil ulang ke sisi kanan (`m + 1` sampai `r`); jika lebih besar, panggil ulang ke sisi kiri (`l` sampai `m - 1`)[cite: 16].

  ## Grafik Running Time
  - **Best Case**
  - **Worst Case**
  - **Jumlah Langkah**
