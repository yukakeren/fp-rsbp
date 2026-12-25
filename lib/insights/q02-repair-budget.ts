const MATCH_REPAIR_ALTERNATIVES = `
WITH $motorId AS motorId, $symptomIds AS gejalaIds,
     $budget AS budget
MATCH (g:HondaCareData:Gejala)-[r:INDIKASI_KERUSAKAN]->
      (k:HondaCareData:Kerusakan)
WHERE g.id IN gejalaIds AND r.bobot IS NOT NULL
WITH k, count(DISTINCT g) AS gejalaCocok,
     avg(r.bobot) AS rataBobot, motorId, budget
MATCH (k)-[:UMUM_PADA]->(m:HondaCareData:Motor)
WHERE m.id = motorId
MATCH (k)-[:DIPERBAIKI_DENGAN]->(t:HondaCareData:Tindakan)
      -[req:MEMBUTUHKAN]->(p:HondaCareData:SukuCadang)
      -[:KOMPATIBEL_DENGAN]->(m)
MATCH (b:HondaCareData:Bengkel)-[s:MENYEDIAKAN]->(t)
WHERE req.mode = 'alternatif'
  AND p.harga_referensi IS NOT NULL
  AND req.jumlah IS NOT NULL
  AND s.jenis_tarif = 'sintetis'
WITH k, p, gejalaCocok, rataBobot, budget,
     p.harga_referensi * req.jumlah AS subtotalPart,
     CASE motorId
       WHEN 'M01' THEN s.biaya_jasa_m01
       WHEN 'M02' THEN s.biaya_jasa_m02
       WHEN 'M03' THEN s.biaya_jasa_m03
     END AS jasa
WITH k, p, gejalaCocok, rataBobot, budget,
     subtotalPart + jasa AS estimasiTotal
WHERE estimasiTotal <= budget`;

export const Q02_REPAIR_BUDGET = `${MATCH_REPAIR_ALTERNATIVES}
RETURN k.nama AS kandidat,
       p.nomor_part AS nomorPart,
       gejalaCocok,
       min(estimasiTotal) AS estimasiMinimum,
       max(estimasiTotal) AS estimasiMaksimum
ORDER BY kandidat, nomorPart
`;

export const Q02_REPAIR_BUDGET_GRAPH = `${MATCH_REPAIR_ALTERNATIVES}
WITH k, p, gejalaCocok, budget,
     min(estimasiTotal) AS estimasiMinimum,
     max(estimasiTotal) AS estimasiMaksimum
RETURN k AS kandidat,
       apoc.create.vRelationship(
         k,
         'ALTERNATIF_SESUAI_ANGGARAN',
         {
           gejalaCocok: gejalaCocok,
           anggaran: budget,
           estimasiMinimum: estimasiMinimum,
           estimasiMaksimum: estimasiMaksimum
         },
         p
       ) AS vRelationship,
       p AS sukuCadang
ORDER BY kandidat.nama, sukuCadang.nomor_part
`;
