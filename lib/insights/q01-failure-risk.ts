const MATCH_FAILURE_PATHS = `
MATCH p = (awal:HondaCareData:Kerusakan {id: $faultId})
  -[:DAPAT_MEMICU*1..3]->(dampak:HondaCareData:Kerusakan)
WHERE awal <> dampak`;

export const Q01_FAILURE_RISK = `${MATCH_FAILURE_PATHS}
RETURN awal.nama AS kerusakanAwal,
       dampak.nama AS potensiDampak,
       length(p) AS jumlahHop,
       [n IN nodes(p) | n.nama] AS jalur,
       [r IN relationships(p) | r.catatan] AS kondisi,
       [r IN relationships(p) | r.sumber_url] AS sumber
ORDER BY jumlahHop, potensiDampak
`;

export const Q01_FAILURE_RISK_GRAPH = `${MATCH_FAILURE_PATHS}
RETURN awal,
       apoc.create.vRelationship(
         awal,
         'POTENSI_DAMPAK',
         {
           jumlahHop: length(p),
           jalur: [n IN nodes(p) | n.nama],
           kondisi: [r IN relationships(p) | r.catatan],
           sumber: [r IN relationships(p) | r.sumber_url]
         },
         dampak
       ) AS vRelationship,
       dampak
ORDER BY length(p), dampak.nama
`;
