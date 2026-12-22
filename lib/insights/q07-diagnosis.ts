export const Q07_DIAGNOSIS = `
MATCH (g:HondaCareData:Gejala)-[r:INDIKASI_KERUSAKAN]->(k:HondaCareData:Kerusakan)-[:UMUM_PADA]->(m:HondaCareData:Motor)
WHERE m.id = $motorId AND g.id IN $symptomIds AND r.bobot IS NOT NULL
RETURN k.id AS idKerusakan, k.nama AS kandidatKerusakan,
 count(DISTINCT g) AS jumlahGejalaCocok, collect(DISTINCT g.nama) AS gejalaCocok,
 round(sum(r.bobot), 2) AS skorKecocokan
ORDER BY skorKecocokan DESC, jumlahGejalaCocok DESC, idKerusakan
`;

export const Q07_FOLLOW_UP = `
MATCH (g:HondaCareData:Gejala)-[r:INDIKASI_KERUSAKAN]->(k:HondaCareData:Kerusakan)-[:UMUM_PADA]->(m:HondaCareData:Motor)
WHERE m.id = $motorId AND g.id IN $symptomIds AND r.bobot IS NOT NULL
WITH k, sum(r.bobot) AS skor ORDER BY skor DESC, k.id
WITH collect(k) AS kandidat WHERE size(kandidat) > 1
UNWIND kandidat AS k
MATCH (g:HondaCareData:Gejala)-[r:INDIKASI_KERUSAKAN]->(k)
WHERE NOT (g.id IN $symptomIds) AND r.bobot IS NOT NULL
WITH g, size(kandidat) AS totalKandidat, count(DISTINCT k) AS kandidatTerkait,
 collect(DISTINCT k.nama) AS kerusakanTerkait, max(r.bobot) AS bobotMaksimum
WHERE kandidatTerkait < totalKandidat
RETURN g.id AS idGejala, g.nama AS gejalaPembeda, kerusakanTerkait, kandidatTerkait,
 totalKandidat-kandidatTerkait AS kandidatTidakTerkait, bobotMaksimum
ORDER BY kandidatTerkait*kandidatTidakTerkait DESC, bobotMaksimum DESC, idGejala
`;
