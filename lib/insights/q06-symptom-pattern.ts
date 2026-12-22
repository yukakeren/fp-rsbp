export const Q06_SYMPTOM_PATTERN = `
MATCH
    (g1:HondaCareData:Gejala)-[r1:INDIKASI_KERUSAKAN]->(k:HondaCareData:Kerusakan)
    <-[r2:INDIKASI_KERUSAKAN]-(g2:HondaCareData:Gejala)

WHERE g1.id < g2.id
  AND ($faultId IS NULL OR k.id = $faultId)

WITH
    k,
    g1,
    g2,
    r1.bobot AS cf1,
    r2.bobot AS cf2,
    round(((r1.bobot + r2.bobot) / 2) * 100) / 100.0 AS rataRataCF

ORDER BY k.nama, rataRataCF DESC

WITH
    k,
    collect({
        gejalaPertama: g1.nama,
        bobotCFGejalaPertama: cf1,
        gejalaKedua: g2.nama,
        bobotCFGejalaKedua: cf2,
        rataRataCF: rataRataCF
    })[0] AS pasanganTerbaik

RETURN
    k.nama AS kerusakan,
    pasanganTerbaik.gejalaPertama AS gejalaPertama,
    pasanganTerbaik.bobotCFGejalaPertama AS bobotCFGejalaPertama,
    pasanganTerbaik.gejalaKedua AS gejalaKedua,
    pasanganTerbaik.bobotCFGejalaKedua AS bobotCFGejalaKedua,
    pasanganTerbaik.rataRataCF AS rataRataCF

ORDER BY kerusakan
`;
