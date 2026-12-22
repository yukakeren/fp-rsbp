export const Q04_PARTS_PRIORITY = `
MATCH (k:HondaCareData:Kerusakan)-[:DIPERBAIKI_DENGAN]->
      (:HondaCareData:Tindakan)-[:MEMBUTUHKAN]->
      (p:HondaCareData:SukuCadang)
OPTIONAL MATCH (g:HondaCareData:Gejala)
      -[r:INDIKASI_KERUSAKAN]->(k)
WITH p, k, count(DISTINCT g) AS jumlahGejala,
     max(r.bobot) AS bobotMaks
OPTIONAL MATCH (p)-[:KOMPATIBEL_DENGAN]->
      (m:HondaCareData:Motor)
WITH p, k, jumlahGejala, bobotMaks,
     count(DISTINCT m) AS jumlahModel
RETURN p.nama AS sukuCadang, p.nomor_part AS nomorPart,
       k.nama AS kerusakan, jumlahModel, jumlahGejala,
       bobotMaks, p.harga_referensi AS harga
ORDER BY jumlahModel DESC, jumlahGejala DESC,
         bobotMaks DESC
LIMIT $limit
`;
