
import { NextRequest, NextResponse } from "next/server";
import { openNeo4jSession } from "@/lib/neo4j";

export async function GET(request: NextRequest) {
  const motorId = request.nextUrl.searchParams.get("motorId");
  const faultId = request.nextUrl.searchParams.get("faultId");

  if (
    !motorId ||
    !faultId ||
    !["M01", "M02", "M03"].includes(motorId)
  ) {
    return NextResponse.json(
      {
        success: false,
        message: "Model motor atau kerusakan tidak valid.",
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

      MATCH (k)-[:DIPERBAIKI_DENGAN]->(t:Tindakan)

      CALL {
        WITH t, m

        MATCH (b:Bengkel)-[r:MENYEDIAKAN]->(t)

        WITH b, r,
          CASE m.id
            WHEN 'M01' THEN toFloat(r.biaya_jasa_m01)
            WHEN 'M02' THEN toFloat(r.biaya_jasa_m02)
            WHEN 'M03' THEN toFloat(r.biaya_jasa_m03)
            ELSE null
          END AS biaya

        WHERE biaya IS NOT NULL AND biaya >= 0

        ORDER BY biaya ASC, b.nama ASC

        RETURN collect({
          id: b.id,
          nama: b.nama,
          alamat: b.alamat,
          kota: b.kota,
          biayaJasa: biaya,
          cakupan: r.cakupan_biaya,
          jenisTarif: r.jenis_tarif,
          statusLayanan: r.status_layanan
        }) AS bengkel
      }

      CALL {
        WITH t, m

        MATCH (t)-[r:MEMBUTUHKAN]->(s:SukuCadang)
              -[:KOMPATIBEL_DENGAN]->(m)

        RETURN collect(DISTINCT {
          id: s.id,
          nama: s.nama,
          merek: s.merek,
          nomorPart: s.nomor_part,
          harga: toFloat(s.harga_estimasi),
          mataUang: s.mata_uang,
          jumlah: toFloat(r.jumlah),
          mode: r.mode,
          statusHarga: s.status_harga
        }) AS sukuCadang
      }

      CALL {
        WITH t

        MATCH (t)-[r:MEMBUTUHKAN]->(:SukuCadang)

        RETURN count(r) AS jumlahKebutuhan
      }

      RETURN
        {
          id: m.id,
          model: m.model,
          tahun: m.tahun,
          cc: toFloat(m.cc)
        } AS motor,

        {
          id: k.id,
          nama: k.nama
        } AS kerusakan,

        {
          id: t.id,
          nama: t.nama,
          durasi: toFloat(t.durasi_standar_menit),
          cakupanDurasi: t.cakupan_durasi,
          cakupanBiaya: t.cakupan_biaya,
          jumlahKebutuhan: toFloat(jumlahKebutuhan),
          bengkel: bengkel,
          sukuCadang: sukuCadang
        } AS tindakan

      ORDER BY t.nama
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
          message: "Data estimasi perbaikan belum tersedia.",
        },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      data: {
        motor: result.records[0].get("motor"),
        kerusakan: result.records[0].get("kerusakan"),
        tindakan: result.records.map((record) =>
          record.get("tindakan")
        ),
      },
    });
  } catch (error) {
    console.error("Cost estimation error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Gagal mengambil estimasi biaya.",
      },
      { status: 500 }
    );
  } finally {
    await closeSession();
  }
}
