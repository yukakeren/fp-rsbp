export const Q03_CHEAPEST_WORKSHOP = `
WITH $motorId AS motorId, $symptomIds AS gejalaIds,
     $city AS kota
MATCH (g:HondaCareData:Gejala)-[r:INDIKASI_KERUSAKAN]->
      (k:HondaCareData:Kerusakan)
WHERE g.id IN gejalaIds AND r.bobot IS NOT NULL
WITH k, sum(r.bobot) AS skor, motorId, kota
MATCH (k)-[:UMUM_PADA]->(m:HondaCareData:Motor {id: motorId})
WITH k, m, skor, kota ORDER BY skor DESC LIMIT 1
MATCH (k)-[:DIPERBAIKI_DENGAN]->(t:HondaCareData:Tindakan)
      -[req:MEMBUTUHKAN {mode:'alternatif'}]->
      (p:HondaCareData:SukuCadang)-[:KOMPATIBEL_DENGAN]->(m)
WITH k, m, t, kota,
     min(p.harga_referensi * req.jumlah) AS partTermurah
MATCH (b:HondaCareData:Bengkel)
      -[s:MENYEDIAKAN]->(t)
WHERE toLower(b.kota) = toLower(kota)
WITH k, t, b, s, partTermurah,
     CASE m.id
       WHEN 'M01' THEN s.biaya_jasa_m01
       WHEN 'M02' THEN s.biaya_jasa_m02
       ELSE s.biaya_jasa_m03
     END AS jasa
RETURN b.nama AS bengkel, k.nama AS kerusakan,
       t.nama AS tindakan, partTermurah, jasa,
       partTermurah + jasa AS estimasiTotal,
       s.jenis_tarif AS jenisTarif
ORDER BY estimasiTotal ASC, bengkel
LIMIT 5
`;
