# MotorCare — Knowledge Graph-Based Motorcycle Care

MotorCare adalah aplikasi web berbasis Knowledge Graph untuk membantu pengguna motor matic Honda mengenali gejala kerusakan, menelusuri tindakan perbaikan dan suku cadang kompatibel, merencanakan biaya, mencari bengkel, serta memantau perawatan berkala.

Project ini dikembangkan untuk Final Project Rekayasa Sistem Berbasis Pengetahuan (RSBP), kemudian dikembangkan menjadi versi V2 dengan integrasi delapan pertanyaan bisnis ke fitur aplikasi. MotorCare merupakan prototipe pendukung keputusan, bukan pengganti pemeriksaan mekanik atau penawaran harga resmi.

## Daftar Isi

- [Fitur](#fitur)
- [Teknologi](#teknologi)
- [Struktur paket](#struktur-paket)
- [Instalasi](#instalasi)
- [Penggunaan](#penggunaan)
- [Knowledge Graph dan kueri vital](#knowledge-graph-dan-kueri-vital)
- [Pengujian](#pengujian)
- [Batasan dan troubleshooting](#batasan-dan-troubleshooting)
- [Distribusi melalui Google Drive](#distribusi-melalui-google-drive)

## Fitur

| Fitur | Deskripsi |
| --- | --- |
| Landing Page dan Beranda | Informasi aplikasi, akses cepat, profil motor dan ringkasan diagnosis/perawatan. |
| Diagnosis | Pemilihan model motor, identifikasi gejala, ranking kandidat dan prioritas pertanyaan lanjutan. |
| Repair & Parts | Rekomendasi tindakan serta part kompatibel berdasarkan Knowledge Graph. |
| Failure Risk Alert | Menelusuri kemungkinan kerusakan lanjutan beserta kondisi dan referensinya. |
| Cost Estimation | Rincian biaya part dan jasa, pilihan alternatif dan rekomendasi berdasarkan anggaran. |
| Workshop Finder | Informasi bengkel, penyaringan layanan, perbandingan estimasi, peta dan jarak jika lokasi diizinkan. |
| Motorcycle Profile | Profil kendaraan, odometer, riwayat dan informasi perawatan. |
| Maintenance Reminder | Pengingat berdasarkan jadwal, riwayat, kilometer, serta konfirmasi referensi. |
| Maintenance Priority | Prioritas perawatan dan estimasi harga part yang relevan. |
| Parts Priority | Analisis prioritas part berdasarkan cakupan model dan gejala; untuk perencanaan bengkel, bukan stok aktual. |
| Knowledge Graph Insights | Menjalankan dan melihat hasil kueri Q01–Q08. |

Cakupan model awal: Honda BeAT eSP (M01), Honda Scoopy eSP (M02), Honda Vario 125 (M03), sesuai data pada database yang digunakan.

## Teknologi

- Next.js App Router, React dan TypeScript
- Tailwind CSS dan Lucide React
- Neo4j Graph Database, Cypher, dan Neo4j JavaScript Driver
- REST API melalui Next.js Route Handlers
- Browser storage untuk data profil, riwayat, konfirmasi dan konteks diagnosis pada implementasi saat ini

Versi dependency yang sebenarnya mengikuti `package.json` dan `package-lock.json` di dalam paket source code.

## Struktur paket

Susunan folder distribusi yang disarankan:

```text
MotorCare-V2/
├── motorcare/
│   ├── app/
│   │   ├── (publik)/
│   │   └── api/
│   ├── components/
│   ├── lib/
│   │   └── insights/
│   ├── public/
│   ├── types/
│   ├── tests/
│   ├── package.json
│   ├── package-lock.json
│   ├── tsconfig.json
│   ├── next.config.ts
│   ├── eslint.config.mjs
│   ├── .gitignore
│   └── README.md
├── database/
│   ├── neo4j.dump           # contoh nama; gunakan nama dump yang sebenarnya
│   └── CHANGELOG.md         # jika tersedia
└── dokumentasi/
    └── bukti-pengujian/     # opsional
```

Folder `database/` dapat disertakan di luar source code agar file dump tidak ikut dibaca sebagai aset web. Nama folder dan nama dump dapat disesuaikan. Pastikan paket benar-benar memuat file dump hasil ekspor database pengguna (README bukan file database).

## Instalasi

### 1. Prasyarat

- Node.js versi yang sesuai dengan dependency Next.js di project; direkomendasikan Node.js 24 untuk pengujian helper TypeScript.
- npm (terpasang bersama Node.js).
- Neo4j Desktop atau server Neo4j dengan versi yang kompatibel dengan dump.
- Browser modern; Visual Studio Code dan PowerShell untuk panduan ini.

Periksa instalasi:

```powershell
node --version
npm --version
```

### 2. Ekstrak source code

Unduh paket dari Drive, ekstrak seluruh isinya, lalu buka folder yang berisi `package.json` dengan Visual Studio Code.

```powershell
cd "C:\path\MotorCare-V2\motorcare"
npm ci
```

Ganti path sesuai lokasi hasil ekstraksi. Gunakan `npm ci` jika lockfile tersedia dan sesuai dengan package.json. Apabila lockfile tidak tersedia, `npm install` dapat dipakai, namun versi dependency dapat berbeda. Jangan menyalin node_modules dari komputer lain.

### 3. Pulihkan database Neo4j

Panduan berikut menggunakan Neo4j Desktop lokal. Nama menu dapat berbeda menurut versi aplikasi.

1. Buka Neo4j Desktop dan buat instance lokal dengan versi Neo4j yang sesuai dengan database sumber.
2. Tentukan password instance sendiri dan catat URI koneksinya.
3. Hentikan instance sebelum memuat dump.
4. Di menu pengelolaan instance, pilih **Load database** (atau menu pemulihan yang setara), kemudian pilih file .dump yang disertakan.
5. Lakukan import dan jalankan instance apabila belum aktif.
6. Perhatikan nama database hasil import. Pada Neo4j Desktop terkini, nama tersebut mengikuti nama file dump dan harus berbeda dari database yang sudah ada. Jika namanya bentrok, gunakan instance/database tujuan yang terpisah; jangan menimpa database penting.
7. Buka Query/Neo4j Browser dan pilih database hasil import, bukan database system.

Panduan resmi: [Neo4j Desktop — Database management](https://neo4j.com/docs/desktop/current/operations/database-management/).

Untuk server CLI, gunakan prosedur pemulihan sesuai versi dan edisi Neo4j di [Neo4j Operations Manual — Restore a database dump](https://neo4j.com/docs/operations-manual/current/backup-restore/restore-dump/). Jangan menjalankan overwrite terhadap database yang masih dibutuhkan.

Pastikan terdapat data:

```cypher
MATCH (n) RETURN count(n) AS totalNode;
```

```cypher
MATCH ()-[r]->() RETURN count(r) AS totalRelasi;
```

```cypher
MATCH (m:Motor)
RETURN m.id AS id, m.model AS model
ORDER BY id;
```

Hasil harus memuat model motor dan jumlah data yang sesuai dengan dump yang diterima. Jumlah node/relasi V2 belum dicantumkan karena perlu diverifikasi dari database terbaru; angka 161 node dan 702 relasi adalah angka laporan versi awal, bukan target wajib V2.

### 4. Konfigurasi koneksi

Buat file `.env.local` pada root source code, sejajar dengan `package.json`.

```env
NEO4J_URI=bolt://localhost:7687
NEO4J_USERNAME=neo4j
NEO4J_PASSWORD=ISI_PASSWORD_INSTANCE_ANDA
NEO4J_DATABASE=neo4j
```

Ganti URI, username, password, serta nama database sesuai instance yang digunakan. Apabila nama database hasil impor adalah motorcare-v2, misalnya, gunakan nilai motorcare-v2 pada NEO4J_DATABASE. Nilai di atas adalah contoh, bukan kredensial proyek. Jangan menggunakan awalan NEXT_PUBLIC_ untuk kredensial Neo4j.

### 5. Jalankan aplikasi

```powershell
npx tsc --noEmit
npm run dev
```

Buka [http://localhost:3000](http://localhost:3000). Jika port berbeda karena sudah digunakan, gunakan alamat yang ditampilkan terminal dan sesuaikan alamat pengujian berikut. Aktifkan Neo4j selama website berjalan.

Pemeriksaan koneksi:
- [http://localhost:3000/api/health](http://localhost:3000/api/health)
- [http://localhost:3000/api/motors](http://localhost:3000/api/motors)
- [http://localhost:3000/api/symptoms](http://localhost:3000/api/symptoms)

Health check harus berhasil dan daftar model/gejala harus terbaca. Build produksi opsional:

```powershell
npm run build
npm start
```

Hentikan dev server dahulu jika memakai port yang sama. Build juga memerlukan konfigurasi environment yang valid dan akses ke sumber daya yang dipakai Next.js.

## Penggunaan

| Halaman | URL lokal |
| --- | --- |
| Landing page | / |
| Beranda | /beranda |
| Diagnosis | /diagnosis |
| Estimasi biaya | /cost-estimation |
| Bengkel | /bengkel |
| Motor saya | /my-motorcycle |
| Prioritas suku cadang | /parts-priority |
| Insights | /insights |

Akses halaman Q04 secara langsung apabila tautannya belum dipasang pada menu versi yang digunakan. Fungsi utama tidak mensyaratkan autentikasi produksi; jangan menggunakan data pribadi sungguhan saat pengujian.

Alur penggunaan:

1. Pilih model kendaraan dari halaman Diagnosis.
2. Jawab pertanyaan gejala berdasarkan skenario uji. Jawaban Ya digunakan untuk kecocokan kandidat.
3. Periksa ranking kerusakan, pola gejala terkait, risiko lanjutan, tindakan, dan part kompatibel.
4. Lanjutkan ke Estimasi Biaya untuk memilih tindakan, bengkel, alternatif part, serta anggaran.
5. Buka Bengkel untuk membandingkan estimasi pada tindakan dan part yang sama. Lokasi bersifat opsional.
6. Buka Motor Saya, buat profil uji, masukkan odometer dan riwayat servis. Konfirmasi referensi hanya jika sesuai dengan skenario.
7. Periksa pengingat, prioritas perawatan, dan keterkaitan komponen. Profil uji dan riwayat disimpan secara lokal pada browser versi saat ini.
8. Gunakan Insights untuk menjalankan kueri vital dan membandingkan hasilnya dengan fitur website.

## Knowledge Graph dan kueri vital

Label utama meliputi Motor, Gejala, Kerusakan, Komponen, Tindakan, SukuCadang, Bengkel, dan JadwalPerawatan. Relasi antara entitas menyatakan indikasi kerusakan, tindakan penanganan, kompatibilitas part, layanan bengkel, keterkaitan risiko, dan jadwal perawatan. Data dan metadata sumber berada di database Neo4j.

| ID | Pertanyaan bisnis / fungsi | Integrasi fitur |
| --- | --- | --- |
| Q01 | Potensi dampak lanjutan kerusakan | Failure Risk Alert |
| Q02 | Alternatif perbaikan berdasarkan gejala dan anggaran | Estimasi Biaya |
| Q03 | Bengkel dengan estimasi biaya terendah | Workshop Finder |
| Q04 | Prioritas part berdasarkan cakupan model dan gejala | Parts Priority |
| Q05 | Komponen dengan keterkaitan kerusakan tertinggi per model | Peta Kerusakan Komponen |
| Q06 | Pasangan gejala dengan bobot rata-rata tertinggi | Pola Gejala Terkait |
| Q07 | Ranking kerusakan dan pertanyaan gejala pembeda | Diagnosis adaptif |
| Q08 | Prioritas perawatan, tindakan, dan estimasi harga part | Maintenance Priority |

Kueri asli final terdapat di `lib/insights/`. Pengembangan fitur dapat memanfaatkan hasil kueri tersebut bersama detail API, validasi dan pengolahan tambahan. Perhitungan fitur tertentu memiliki batas konteks berbeda, sehingga perbandingan harus menggunakan parameter yang setara:
- Q02/Q03: kandidat, model, tindakan, alternatif part dan cakupan jasa harus sesuai.
- Q04: urutan part–kerusakan berdasarkan cakupan model, jumlah gejala dan bobot maksimum; bukan prediksi permintaan.
- Q05: jumlah keterkaitan per model; bukan risiko atau peluang.
- Q06: bobot pasangan gejala; bukan probabilitas.
- Q07: prioritas pertanyaan pembeda tanpa menghapus pertanyaan lain. Jika terjadi ketidaksesuaian API atau tidak tersedia pembeda, alur dasar tetap digunakan.
- Q08: kueri asli memakai interval kilometer reguler; fitur Maintenance Priority dapat mengikuti status Maintenance Reminder yang mendukung siklus eksplisit V-belt. Harga part tetap berasal dari Q08. Perbedaan status karena metode interval perlu dicatat ketika menguji.

### API utama

| Metode | Endpoint | Fungsi |
| --- | --- | --- |
| GET | /api/health | Pemeriksaan koneksi |
| GET | /api/motors | Daftar model |
| GET | /api/symptoms | Daftar gejala |
| POST | /api/diagnosis | Ranking diagnosis |
| GET | /api/diagnosis/detail?motorId=M01&faultId=K01 | Detail tindakan, part dan risiko |
| GET | /api/cost-estimation?motorId=M02&faultId=K06 | Estimasi perbaikan |
| GET | /api/workshops?motorId=M02&faultId=K06 | Daftar bengkel dan layanan |
| GET | /api/maintenance?motor=M01 | Jadwal perawatan |
| POST | /api/insights | Eksekusi kueri vital yang telah ditentukan |

## Pengujian

Jalankan pengujian dengan Neo4j aktif dan server Next.js berjalan. Gunakan terminal kedua untuk pengujian API. Jangan menguji dengan menghapus dataset atau memasukkan data pribadi yang sebenarnya.

### A. Pemeriksaan kode dan helper

```powershell
npx tsc --noEmit
```

Jika file pengujian dari paket pengembangan tersedia:

```powershell
node tests/test-q04.mjs
node tests/test-q05-q06.mjs
node tests/test-q07-q08.mjs
```

Helper menguji logika lokal dan fixture; hasil PASS tidak membuktikan website dan Neo4j telah lulus pengujian end-to-end. ExperimentalWarning terkait pemrosesan TypeScript di Node.js bukan kegagalan jika proses keluar dengan kode 0.

### B. Smoke test koneksi dan endpoint

```powershell
$base = "http://localhost:3000"

Invoke-RestMethod "$base/api/health"
Invoke-RestMethod "$base/api/motors"
Invoke-RestMethod "$base/api/symptoms"

$diagnosis = @{
    motorId = "M01"
    symptomIds = @("G05", "G10")
} | ConvertTo-Json

Invoke-RestMethod "$base/api/diagnosis" `
    -Method POST `
    -ContentType "application/json" `
    -Body $diagnosis

Invoke-RestMethod "$base/api/diagnosis/detail?motorId=M01&faultId=K01"
Invoke-RestMethod "$base/api/cost-estimation?motorId=M02&faultId=K06"
Invoke-RestMethod "$base/api/workshops?motorId=M02&faultId=K06"
Invoke-RestMethod "$base/api/maintenance?motor=M01"
```

Pastikan respons berhasil dan data cocok dengan model/kerusakan yang dikirim. Bila server belum aktif, perintah dapat gagal terhubung; jalankan server dulu.

### C. Uji seluruh Q01–Q08 melalui API website

Contoh parameter pengujian sesuai skenario dataset pengembangan. Riwayat Q08 berikut adalah data simulasi, bukan riwayat kendaraan nyata.

```powershell
$base = "http://localhost:3000"

$history = @(
    @{ jadwalId = "JP-M01-01"; km = 14250 }
    @{ jadwalId = "JP-M01-02"; km = 8000 }
    @{ jadwalId = "JP-M01-03"; km = 0 }
    @{ jadwalId = "JP-M01-04"; km = 16000 }
    @{ jadwalId = "JP-M01-05"; km = 11700 }
    @{ jadwalId = "JP-M01-06"; km = 16050 }
)

$tests = @(
    @{ queryId = "Q01"; params = @{ faultId = "K01" } }
    @{ queryId = "Q02"; params = @{
        motorId = "M01"; symptomIds = @("G05","G10"); budget = 250000
    } }
    @{ queryId = "Q03"; params = @{
        motorId = "M01"; symptomIds = @("G05","G10"); city = "Surabaya"
    } }
    @{ queryId = "Q04"; params = @{ limit = 8 } }
    @{ queryId = "Q05"; params = @{ motorId = "M01" } }
    @{ queryId = "Q06"; params = @{ faultId = $null } }
    @{ queryId = "Q07"; params = @{
        motorId = "M01"; symptomIds = @("G05","G10")
    } }
    @{ queryId = "Q08"; params = @{
        motorId = "M01"
        odometer = 18500
        history = $history
        confirmedScheduleIds = @($history | ForEach-Object { $_.jadwalId })
    } }
)

foreach ($test in $tests) {
    Write-Host "`n========== $($test.queryId) =========="
    try {
        $body = $test | ConvertTo-Json -Depth 10
        $result = Invoke-RestMethod "$base/api/insights" `
            -Method POST `
            -ContentType "application/json" `
            -Body $body

        if (-not $result.success -or $result.queryId -ne $test.queryId) {
            throw "Respons aplikasi tidak sesuai."
        }
        $expected = if ($test.queryId -eq "Q07") { @("Q07A","Q07B") } else { @($test.queryId) }
        foreach ($id in $expected) {
            $section = @($result.data | Where-Object { $_.id -eq $id })
            if ($section.Count -ne 1) {
                throw "Bagian hasil $id tidak ditemukan atau ganda."
            }
            Write-Host "$id : $(@($section[0].rows).Count) baris"
        }

        Write-Host "PASS respons API; verifikasi isi hasil secara manual."
        $result | ConvertTo-Json -Depth 20
    } catch {
        Write-Host "FAIL: $($_.Exception.Message)"
    }
}
```

PASS pada skrip ini hanya menandakan respons API memiliki struktur dan bagian yang diharapkan; jumlah, isi, dan kebenaran hasil harus diperiksa berdasarkan dump yang digunakan. Hasil kosong yang sah tidak selalu merupakan error.

### D. Pengujian fungsional melalui browser

| ID | Skenario | Hasil yang diharapkan |
| --- | --- | --- |
| UI-01 | Buka beranda, navigasi, dan halaman utama | Halaman dapat dimuat, header/footer konsisten |
| UI-02 | Lakukan diagnosis baru setelah diagnosis sebelumnya | Hasil lama tidak tertukar dengan hasil baru; estimasi dan bengkel mengikuti konteks terpilih |
| Q01-01 | Diagnosis dengan kandidat K01 (V-belt aus atau retak) | Risiko muncul jika jalur tercatat; kondisi dan sumber dapat ditelusuri. Pada data uji sebelumnya K10, K02, K11 tercatat sebagai dampak bersyarat |
| Q02-01 | Buka estimasi Honda Scoopy eSP, ubah tindakan dan part | Hanya part kompatibel, biaya jasa + alternatif part terpilih dihitung secara benar |
| Q02-02 | Ubah anggaran, bandingkan kelompok rekomendasi | Sesuai/melebihi anggaran berubah; harga tidak mengubah ranking diagnosis |
| Q03-01 | Bandingkan bengkel untuk M02/K06, tindakan T24, part 16450K03N31 | Bandingkan tindakan dan part yang sama; hasil historis Rp420.000–430.000 jika tarif dan harga belum berubah |
| Q03-02 | Ubah urutan, filter, radius; coba lokasi tanpa izin | Filter bekerja; fitur lokasi tidak menjadi syarat untuk membaca daftar bengkel |
| Q04-01 | Buka /parts-priority, pilih batas 8 dan 20, cari nomor part | Hasil sama dengan Q04 Insights, ranking mempertahankan urutan asli, hasil seri setara, pencarian tidak mengubah ranking |
| Q05-01 | Buat profil M01, ganti ke M02/M03 | Peta keterkaitan komponen mengikuti model profil dan Q05 Insights |
| Q06-01 | Buka hasil diagnosis, ganti kandidat yang sedang dilihat | Pasangan gejala mengikuti faultId yang dipilih, bukan skor probabilitas |
| Q07-01 | Jawab Ya pada gejala yang memiliki beberapa kandidat | Ranking dan pertanyaan pembeda mengikuti Q07A/Q07B jika tersedia |
| Q07-02 | Jawab Tidak/Tidak Yakin, klik Sebelumnya dan Selanjutnya | Jawaban terpelihara; pertanyaan terjawab tidak diulang sebagai pembeda; diagnosis tetap berjalan |
| Q08-01 | Buat profil M01 dengan odometer 18.500 km dan riwayat uji | Status dan urutan mengikuti Reminder; part dan harga cocok dengan Q08 |
| Q08-02 | Nonaktifkan konfirmasi atau kosongkan riwayat | Jadwal belum valid/tanpa riwayat ditandai; tidak dibuat jarak pemakaian palsu |
| Q08-03 | Ubah odometer atau tambahkan riwayat yang valid | Progress, status dan prioritas dihitung ulang |
| UI-03 | Refresh halaman profil/diagnosis sesuai mekanisme penyimpanan yang diterapkan | Data yang memang disimpan tetap tersedia pada browser yang sama |
| UI-04 | Uji layar desktop dan HP | Menu, card, tabel, dan daftar scroll dapat digunakan |
| UI-05 | Masukkan input tidak valid atau jalankan analisis tanpa data cocok | Muncul pesan error/empty state, bukan data palsu |
| UI-06 | Hentikan Neo4j pada instance uji, panggil endpoint, lalu aktifkan lagi | Gangguan ditangani dan hasil dapat dipulihkan setelah koneksi normal |

Contoh pembanding Q03:
[http://localhost:3000/bengkel?motor=M02&fault=K06&action=T24&option=P16450K03N31](http://localhost:3000/bengkel?motor=M02&fault=K06&action=T24&option=P16450K03N31)

Pada skenario Q08 API reguler sebelumnya, pemeriksaan V-belt dan penggantian oli tercatat jatuh tempo, roller CVT mendekati jadwal, dan beberapa komponen belum memiliki harga part. Baseline KM 0 pada contoh API hanyalah fixture. Pada website nyata tanpa riwayat, jangan memasukkan KM 0 secara otomatis. Untuk pengujian UI, catat riwayat per komponen/jenis perawatan secara terpisah dan sesuaikan dengan jadwal yang benar.

### E. Bukti dan pencatatan hasil

Untuk setiap kasus pengujian, simpan screenshot dari website, bukan hanya Neo4j Browser. Gunakan pola nama `Q01_01_risk_alert.png`, `Q02_01_estimasi.png`, dan seterusnya. Catat parameter, hasil harapan, hasil aktual, dan status PASS/FAIL. Tandai NOT TESTED jika belum diuji. Jika hasil berbeda, periksa versi dataset, parameter, serta batasan metode sebelum menandai kasus sebagai gagal.

## Batasan dan troubleshooting

- Skor diagnosis adalah kecocokan gejala, bukan probabilitas kerusakan. Kandidat diagnosis perlu diperiksa oleh mekanik.
- Hubungan risiko bersifat kondisional, bukan kepastian bahwa kerusakan lanjutan akan terjadi.
- Harga part merupakan data referensi; tarif jasa sintetis adalah simulasi. Ketersediaan part, tarif, jadwal operasional dan kontak bengkel perlu dikonfirmasi.
- Part alternatif bukan daftar part yang semuanya harus dibeli. Harga tidak tersedia bukan berarti Rp0.
- Q04 adalah indikator cakupan graph, bukan data inventaris dan transaksi.
- Reminder menggunakan jadwal serta riwayat yang tersedia. Interval waktu belum selalu diperhitungkan; status tanpa riwayat harus dinyatakan belum tersedia.
- Browser storage tidak menyinkronkan profil atau riwayat antarperangkat; dump Neo4j tidak otomatis menyimpan data browser tersebut.
- Lokasi pengguna bersifat opsional; peta atau layanan eksternal mungkin memerlukan akses internet.

| Masalah | Solusi |
| --- | --- |
| npm atau node tidak dikenali | Instal Node.js yang kompatibel dan buka ulang terminal |
| npm ci gagal | Pastikan berada di folder package.json dan package-lock.json sesuai |
| Unable to connect to remote server | Jalankan npm run dev dan cek port |
| Koneksi Neo4j gagal | Pastikan instance aktif, URI/password/nama database benar; restart Next.js setelah mengubah .env.local |
| Data kosong setelah restore | Periksa database yang dipilih; pastikan bukan system atau database kosong |
| Port 3000 sudah dipakai | Gunakan port yang diberikan terminal dan sesuaikan URL |
| Q04 tidak tampak di navbar | Buka /parts-priority; akses menu bergantung versi Navbar yang disertakan |
| Lokasi tidak tersedia | Izinkan akses lokasi jika diperlukan, atau gunakan daftar bengkel tanpa filter radius |
| Error memori build/dev | Tutup aplikasi atau instance yang tidak diperlukan, hentikan dev server ganda, lalu mulai kembali; jangan hapus dataset |
| Next.js masih menampilkan cache lama | Hentikan server, hapus .next (cache), lalu jalankan kembali |

## Distribusi melalui Google Drive

1. Buat salinan source code terpisah; jangan hapus file pada project kerja.
2. Pada salinan, keluarkan node_modules, .next, .git, .vercel, coverage, out, build (jika hanya hasil build), *.tsbuildinfo dan file log.
3. Keluarkan semua file environment yang berisi rahasia, kredensial, token atau private key. Template kosong boleh disertakan. README ini sudah menyediakan contoh konfigurasi.
4. Pertahankan package.json, package-lock.json, seluruh source code, konfigurasi, aset public dan tests.
5. Masukkan file dump database terbaru pada folder database. Catat nama database, versi Neo4j sumber, tanggal ekspor dan jumlah node/relasi aktual dalam CHANGELOG.md. Jika data tersebut belum tersedia, isi setelah validasi. Jangan menyertakan database system atau direktori data Neo4j mentah.
6. Kompres folder MotorCare-V2 menjadi ZIP. Pastikan folder source benar-benar memuat package.json, app, lib/insights, public, dan README.
7. Uji hasil ekstraksi pada folder baru: npm ci, setup .env.local sendiri, pulihkan dump ke instance uji, lalu npm run dev. Lakukan pengujian di atas sebelum menyatakan paket siap.
8. Unggah ZIP ke Drive, atur akses sesuai kebutuhan tim/pengumpul tugas, dan uji bahwa penerima dapat mengunduhnya.

Untuk mengekspor dump via Neo4j Desktop saat ini: hentikan instance, buka menu pengelolaan instance, pilih **Export databases**, pilih database pengguna (bukan system), lalu ekspor ke folder yang diinginkan. Selalu simpan salinan database awal sebelum migrasi atau pemulihan. Lihat panduan resmi pengelolaan database pada bagian instalasi.

Berkas .dump diperlukan untuk menjalankan skenario dengan data yang sama. CSV dan catatan perubahan dapat disertakan sebagai bukti provenance, tetapi bukan pengganti dump yang sudah teruji.

---

MotorCare | Final Project Rekayasa Sistem Berbasis Pengetahuan (RSBP) — Pengembangan V2
