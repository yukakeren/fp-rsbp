export const Q05_DEGREE_CENTRALITY = `
MATCH
    (k:HondaCareData:Kerusakan)-[:UMUM_PADA]->
    (m:HondaCareData:Motor)

MATCH
    (k)-[:MENYERANG]->
    (c:HondaCareData:Komponen)

WHERE $motorId IS NULL OR m.id = $motorId

WITH
    m,
    c,
    collect(DISTINCT k.nama) AS daftarKerusakan,
    count(DISTINCT k) AS degreeCentrality

RETURN
    m.model AS tipeMotor,
    c.nama AS komponen,
    daftarKerusakan AS namaKerusakan,
    degreeCentrality AS nilaiCentrality

ORDER BY
    tipeMotor,
    nilaiCentrality DESC,
    komponen
`;
