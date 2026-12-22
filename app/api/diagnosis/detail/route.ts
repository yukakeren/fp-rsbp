
import { NextRequest, NextResponse } from "next/server";
import { openNeo4jSession } from "@/lib/neo4j";

export async function GET(request: NextRequest) {
  const motorId = request.nextUrl.searchParams.get("motorId");
  const faultId = request.nextUrl.searchParams.get("faultId");

  if (!motorId || !faultId) {
    return NextResponse.json(
      {
        success: false,
        message: "motorId dan faultId wajib diisi.",
      },
      { status: 400 }
    );
  }

  const { session, closeSession } = openNeo4jSession({
    database: "motorcare",
  });

  try {
    const result = await session.run(
      `
      MATCH (k:Kerusakan {id: $faultId})
            -[:UMUM_PADA]->(m:Motor {id: $motorId})

      CALL {
        WITH k
        MATCH (k)-[:MENYERANG]->(c:Komponen)
        RETURN collect(DISTINCT {
          id: c.id,
          nama: c.nama,
          kategori: c.sub_label
        }) AS komponen
      }

      CALL {
        WITH k
        MATCH (k)-[:DIPERBAIKI_DENGAN]->(t:Tindakan)
        RETURN collect(DISTINCT {
          id: t.id,
          nama: t.nama,
          durasi: toFloat(t.durasi_standar_menit),
          statusDurasi: t.status_durasi,
          cakupanDurasi: t.cakupan_durasi
        }) AS tindakan
      }

      CALL {
        WITH k, m
        MATCH (k)-[:DIPERBAIKI_DENGAN]->(t:Tindakan)
              -[r:MEMBUTUHKAN]->(s:SukuCadang)
              -[:KOMPATIBEL_DENGAN]->(m)

        RETURN collect(DISTINCT {
          id: s.id,
          nama: s.nama,
          merek: s.merek,
          nomorPart: s.nomor_part,
          hargaEstimasi: toFloat(s.harga_estimasi),
          hargaReferensi: toFloat(s.harga_referensi),
          mataUang: s.mata_uang,
          statusHarga: s.status_harga,
          jumlah: toFloat(r.jumlah),
          mode: r.mode,
          tindakanId: t.id,
          tindakanNama: t.nama
        }) AS sukuCadang
      }

      CALL {
        WITH k
        MATCH p = (k)-[:DAPAT_MEMICU*1..3]->(risk:Kerusakan)
        WHERE k <> risk
          AND all(n IN nodes(p)
            WHERE single(x IN nodes(p) WHERE x = n))

        WITH DISTINCT
          risk.id AS id,
          risk.nama AS nama,
          length(p) AS jumlahHop,
          [n IN nodes(p) | n.nama] AS jalur,
          [r IN relationships(p) | r.catatan] AS kondisi,
          [r IN relationships(p) | r.sumber_url] AS sumber,
          last(relationships(p)).catatan AS catatan,
          last(relationships(p)).bukti AS bukti

        ORDER BY jumlahHop ASC, nama ASC

        RETURN collect({
          id: id,
          nama: nama,
          jumlahHop: toFloat(jumlahHop),
          jalur: jalur,
          kondisi: kondisi,
          sumber: sumber,
          catatan: catatan,
          bukti: bukti
        }) AS risiko
      }

      RETURN {
        id: k.id,
        nama: k.nama,
        bukti: k.bukti,
        statusKeparahan: k.status_keparahan,
        statusTindakan: k.status_tindakan,
        komponen: komponen,
        tindakan: tindakan,
        sukuCadang: sukuCadang,
        risiko: risiko
      } AS detail
      `,
      {
        motorId,
        faultId,
      }
    );

    if (result.records.length === 0) {
      return NextResponse.json(
        {
          success: false,
          message: "Detail kerusakan tidak ditemukan.",
        },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      data: result.records[0].get("detail"),
    });
  } catch (error) {
    console.error("Diagnosis detail error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Gagal mengambil detail kerusakan.",
      },
      { status: 500 }
    );
  } finally {
    await closeSession();
  }
}
