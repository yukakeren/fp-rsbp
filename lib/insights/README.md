# MotorCare Insights — Tahap 16.2

Salin folder insights ke lib/ pada project MotorCare.
Enam konstanta Cypher diadaptasi dari 04-bab4.typ (kueri 1–6).
Belum terhubung ke API dan belum diuji pada Neo4j.

| Kueri | Parameter contoh |
|---|---|
| Q01 | { faultId: "K01" } |
| Q02 | { motorId: "M01", symptomIds: ["G05","G10"], budget: 250000 } |
| Q03 | { motorId: "M01", symptomIds: ["G05","G10"], city: "Surabaya" } |
| Q04 | { limit: 8 } |
| Q05 | { motorId: null } atau { motorId: "M01" } |
| Q06 | { faultId: null } atau { faultId: "K02" } |

Gunakan neo4j.int untuk parameter limit. Validasi input di backend.
Q02 dan Q03 menggunakan tarif simulasi, bukan tarif aktual.
Q05 menghitung degree terhadap kerusakan per model, bukan centrality global.
Q06 menggunakan rata-rata bobot, bukan probabilitas.
Q07 dan Q08 belum disertakan karena masih perlu finalisasi.
