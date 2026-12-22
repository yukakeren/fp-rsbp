// Interval kilometer reguler; harga part referensi, bukan biaya jasa.
// history: [{jadwalId: string, km: number}]
export const Q08_MAINTENANCE_PRIORITY = `
WITH $motorId AS motorId, $odometer AS odometer,
     $history AS riwayat, $confirmedScheduleIds AS jadwalDikonfirmasi
MATCH (m:HondaCareData:Motor {id: motorId})
      -[:MEMILIKI_JADWAL]->(j:JadwalPerawatan)
      -[:UNTUK_KOMPONEN]->(c:Komponen)
WITH m,j,c,odometer,jadwalDikonfirmasi,
    reduce(terakhir = null, h IN [x IN riwayat
        WHERE x.jadwalId = j.id AND x.km >= 0 AND x.km <= odometer] |
        CASE WHEN terakhir IS NULL OR h.km > terakhir THEN h.km ELSE terakhir END
    ) AS kmServisTerakhir
WITH m,j,c,odometer,kmServisTerakhir,
    CASE WHEN j.boleh_digunakan_otomatis = true OR j.id IN jadwalDikonfirmasi
         THEN true ELSE false END AS jadwalValid
WITH m,j,c,kmServisTerakhir,jadwalValid,
    CASE WHEN jadwalValid AND kmServisTerakhir IS NOT NULL AND j.interval_km > 0
         THEN odometer - kmServisTerakhir ELSE null END AS jarakPemakaian
WITH m,j,c,kmServisTerakhir,jadwalValid,jarakPemakaian,
    CASE WHEN jarakPemakaian IS NOT NULL THEN 100.0 * jarakPemakaian / j.interval_km ELSE null END AS progress,
    CASE WHEN jarakPemakaian IS NOT NULL THEN j.interval_km - jarakPemakaian ELSE null END AS sisaKm
OPTIONAL MATCH (c)-[:DIRAWAT_DENGAN]->(t:Tindakan)
WHERE toLower(t.nama) STARTS WITH 'penggantian'
OPTIONAL MATCH (t)-[r:MEMBUTUHKAN]->(p:SukuCadang)-[:KOMPATIBEL_DENGAN]->(m)
WHERE p.harga_referensi IS NOT NULL AND r.jumlah > 0 AND r.mode = 'alternatif'
WITH m,j,c,kmServisTerakhir,jadwalValid,jarakPemakaian,progress,sisaKm,
    collect(DISTINCT CASE WHEN p IS NOT NULL THEN {
        namaPart: p.nama, nomorPart: p.nomor_part, hargaSatuan: p.harga_referensi,
        jumlah: r.jumlah, subtotal: p.harga_referensi * r.jumlah
    } ELSE null END) AS alternatifPart,
    min(p.harga_referensi * r.jumlah) AS estimasiMinimum,
    max(p.harga_referensi * r.jumlah) AS estimasiMaksimum
RETURN m.model AS modelMotor,j.id AS idJadwal,c.nama AS komponen,
    j.nama AS tindakanPerawatan,j.jenis_perawatan AS jenisPerawatan,
    j.interval_km AS intervalKm,kmServisTerakhir,jarakPemakaian,
    round(progress,2) AS progressPersen,sisaKm,
    CASE WHEN NOT jadwalValid THEN 'Perlu konfirmasi jadwal'
         WHEN kmServisTerakhir IS NULL THEN 'Belum ada riwayat'
         WHEN progress IS NULL THEN 'Data tidak lengkap'
         WHEN progress >= 100 THEN 'Jatuh tempo'
         WHEN progress >= 80 THEN 'Mendekati jadwal'
         ELSE 'Belum jatuh tempo' END AS statusPrioritas,
    alternatifPart,estimasiMinimum,estimasiMaksimum,
    CASE WHEN size(alternatifPart) = 0 THEN 'Data harga belum tersedia'
         WHEN j.jenis_perawatan = 'pemeriksaan' THEN 'Estimasi jika penggantian diperlukan'
         ELSE 'Estimasi biaya penggantian part' END AS keteranganBiaya,
    j.sumber_url AS sumberJadwal
ORDER BY CASE WHEN progress IS NULL THEN 1 ELSE 0 END,
    progress DESC,sisaKm ASC,idJadwal
`;
