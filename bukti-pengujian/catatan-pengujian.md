# Bukti pengujian MotorCare · Q01–Q08

**Tanggal** 22 Desember 2026 (WIB)  
**Halaman** Knowledge Graph Insights, `http://127.0.0.1:3003/insights`  
**Acuan** *RSBP04_Laporan FP MotorCare*, §4.3.1–4.3.8 dan Tabel 4.17 (§4.5.2)

Kueri dijalankan melalui tombol **Run Query** di Chrome. Setiap PNG menampilkan formulir dan hasil yang dirender website. Seluruh permintaan `POST /api/insights` mendapat HTTP 200. Pengujian ulang memakai build produksi MotorCare dan dump bawaan proyek yang dipulihkan ke Neo4j Community 2026.11.0. Tangkapan dipotong ke area formulir dan hasil, dengan indikator pengembangan Next.js disembunyikan.

**Kode skenario** · M01 = Honda BeAT eSP K81. G05 = tarikan awal terasa berat. G10 = bunyi kasar berulang dari CVT.

| Bukti | Parameter yang dijalankan | Hasil web / laporan | Insight utama |
|---|---|---:|---|
| [Q01.png](Q01.png) · Failure Risk | K01, V-belt aus atau retak | 3 / 3 | Dalam graph, K01 dapat memicu V-belt putus (1 hop), roller CVT aus atau berubah bentuk (2 hop), lalu rumah roller rusak (3 hop). Rantai ini bersifat kondisional. |
| [Q02.png](Q02.png) · Repair Budget | M01, G05 + G10, Rp250.000 | 4 / 4 | Tiga opsi roller (22123K44V00, 22123K81N00, 2212AK44V00) cocok dengan dua gejala, masing-masing Rp98.000–Rp106.000. V-belt 23100K44V01 cocok dengan satu gejala, Rp179.500–Rp190.500. Estimasi mencakup tarif jasa simulasi. |
| [Q03.png](Q03.png) · Cheapest Workshop | M01, G05 + G10, Surabaya | 5 / 5 | ABC Motor, Arafat Motor, Emma Jaya II Motor, dan Putra Merdeka Motor sama-sama Rp98.000 untuk skenario penggantian roller CVT. Benteng Motor tercatat Rp100.000. |
| [Q04.png](Q04.png) · Parts Priority | Batas 8 hasil | 8 / 8 | Aki YTZ6-V (31500KZR601) berperingkat pertama dengan kompatibilitas tiga model, lima gejala terkait, dan bobot maksimum 1,00. |
| [Q05.png](Q05.png) · Degree Centrality | M01 | 6 / 6 | Aki, busi, injektor, kampas ganda, roller CVT, dan V-belt masing-masing memiliki degree 1. |
| [Q06.png](Q06.png) · Symptom Pattern | ID kerusakan kosong, semua kerusakan | 6 / 6 | Pasangan teratas adalah starter berbunyi klik tanpa mesin berputar dan starter elektrik tidak bereaksi, terkait Aki lemah atau rusak dengan rata-rata bobot 0,95. |
| [Q07.png](Q07.png) · Diagnosis Ranking & Follow-up Symptoms | M01, G05 + G10 | 2 + 4 / 2 + 4 | K02 (roller CVT) memimpin dengan skor 1,70 dari dua gejala, diikuti K01 (V-belt) dengan skor 0,60 dari satu gejala. Gejala pembeda yang ditampilkan berurutan G07, G18, G15, G19. |
| [Q08.png](Q08.png) · Maintenance Priority | M01, odometer 18.500 km, enam riwayat dan konfirmasi di bawah | 6 / 6 | Pemeriksaan V-belt menjadi prioritas pertama (131,25%, terlambat 2.500 km). Totalnya dua jadwal jatuh tempo, satu mendekati jadwal, dan tiga belum jatuh tempo. |

### Parameter Q08

Seluruh jadwal dikonfirmasi seperti pada Tabel 4.13. Nilai 0 km adalah baseline simulasi.

| ID jadwal | Tindakan | KM terakhir |
|---|---|---:|
| JP-M01-01 | Penggantian oli mesin | 14.250 |
| JP-M01-02 | Pemeriksaan V-belt | 8.000 |
| JP-M01-03 | Penggantian V-belt | 0 |
| JP-M01-04 | Pemeriksaan kampas rem depan | 16.000 |
| JP-M01-05 | Pemeriksaan roller CVT | 11.700 |
| JP-M01-06 | Penggantian filter udara | 16.050 |

### Perbandingan dengan laporan

- **Q01** · Nama dampak hop 2 di website adalah “Roller CVT aus atau berubah bentuk”. Tabel 4.5 menyingkatnya sebagai “Roller CVT berubah bentuk”. Jumlah dan urutan dampak sama.
- **Q04** · Urutan dan nilai kedelapan part pada pengujian ulang cocok dengan Tabel 4.8.
- **Q05** · Screenshot mengambil skenario M01 sesuai pengujian integrasi (6 baris). Eksekusi tambahan dengan pilihan **Semua model** menghasilkan 16 baris, sesuai §4.3.5. Semua degree bernilai 1.
- **Q06** · Enam pasangan dan skornya pada pengujian ulang sesuai dengan keluaran yang terlihat pada Gambar 4.12. Kueri memilih satu pasangan tanpa pengurutan tambahan ketika nilai rata-ratanya seri.
- **Q08** · Urutan, persentase penggunaan interval, sisa kilometer, dan status keenam jadwal cocok dengan Tabel 4.14. Pemeriksaan V-belt dan penggantian V-belt menampilkan estimasi part Rp129.500. Pemeriksaan roller CVT menampilkan Rp62.000. Tiga tindakan lainnya menampilkan keterangan bahwa data harga belum tersedia, sesuai Tabel 4.15.
- **Total** · Pengujian ulang mengembalikan 44 baris dari sembilan kelompok keluaran, sesuai Tabel 4.17.

### Riwayat pengujian

Pengujian awal memakai instance Neo4j lokal lain yang belum memuat node `JadwalPerawatan`. Q08 saat itu mengembalikan 0 hasil, urutan seri tiga busi pada Q04 berbeda, dan Q06 memilih pasangan seri yang berbeda untuk Aki, Roller CVT, dan V-belt. Neo4j Community 2026.10.1 menolak format Block pada dump bawaan. Pemulihan berhasil dengan Neo4j Community 2026.11.0. Seluruh PNG di folder ini merekam pengujian ulang terhadap database dari dump tersebut.
