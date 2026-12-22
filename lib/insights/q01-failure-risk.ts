export const Q01_FAILURE_RISK = `
MATCH p = (awal:HondaCareData:Kerusakan {id: $faultId})
  -[:DAPAT_MEMICU*1..3]->(dampak:HondaCareData:Kerusakan)
WHERE awal <> dampak
RETURN awal.nama AS kerusakanAwal,
       dampak.nama AS potensiDampak,
       length(p) AS jumlahHop,
       [n IN nodes(p) | n.nama] AS jalur,
       [r IN relationships(p) | r.catatan] AS kondisi,
       [r IN relationships(p) | r.sumber_url] AS sumber
ORDER BY jumlahHop, potensiDampak
`;
