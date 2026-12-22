
import { NextRequest, NextResponse } from "next/server";
import { openNeo4jSession } from "@/lib/neo4j";

export async function GET(request: NextRequest) {
  const motorId = request.nextUrl.searchParams.get("motor");

  if (!motorId || !/^M\d{2}$/.test(motorId)) {
    return NextResponse.json(
      {
        success: false,
        message: "ID motor tidak valid.",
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
      MATCH (m:Motor {id: $motorId})

      OPTIONAL MATCH
        (m)-[:MEMILIKI_JADWAL]->
        (j:JadwalPerawatan)-[:UNTUK_KOMPONEN]->
        (c:Komponen)

      WITH m, j, c
      ORDER BY j.id

      RETURN
        {
          id: m.id,
          model: m.model,
          kodeModel: m.kode_model,
          tahun: m.tahun,
          tipe: m.tipe,
          cc: toFloat(m.cc)
        } AS motor,

        collect(
          CASE WHEN j IS NULL THEN null ELSE {
            id: j.id,
            nama: j.nama,
            jenisPerawatan: j.jenis_perawatan,

            komponen: {
              id: c.id,
              nama: c.nama
            },

            intervalKm: toFloat(j.interval_km),
            intervalAwalKm: toFloat(j.interval_awal_km),
            intervalBulan: toFloat(j.interval_bulan),
            intervalAwalBulan:
              toFloat(j.interval_awal_bulan),

            siklusKm: toFloat(j.siklus_km),
            offsetSiklusKm: [
              x IN coalesce(j.offset_siklus_km, [])
              | toFloat(x)
            ],

            tahunReferensi:
              toFloat(j.tahun_referensi),

            kodeModelReferensi:
              j.kode_model_referensi,

            kodeModelTarget:
              j.kode_model_target,

            rentangTahunTarget:
              j.rentang_tahun_target,

            statusVerifikasi:
              j.status_verifikasi,

            statusValidasiCakupan:
              j.status_validasi_cakupan,

            modePenggunaan:
              j.mode_penggunaan,

            perluKonfirmasi:
              coalesce(
                j.perlu_konfirmasi_pengguna,
                true
              ),

            bolehDigunakanOtomatis:
              coalesce(
                j.boleh_digunakan_otomatis,
                false
              ),

            sumberUrl: j.sumber_url,
            sumberPendukungUrl:
              j.sumber_pendukung_url,

            halamanReferensi:
              j.halaman_referensi,

            catatan: j.catatan

          } END
        ) AS jadwal
      `,
      { motorId }
    );

    if (result.records.length === 0) {
      return NextResponse.json(
        {
          success: false,
          message: "Motor tidak ditemukan.",
        },
        { status: 404 }
      );
    }

    const record = result.records[0];

    const motor = record.get("motor");
    const jadwal = record.get("jadwal");

    return NextResponse.json(
      {
        success: true,
        total: jadwal.length,
        data: {
          motor,
          jadwal,
        },
      },
      {
        headers: {
          "Cache-Control": "no-store",
        },
      }
    );
  } catch (error) {
    console.error("Maintenance API Error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Gagal mengambil jadwal perawatan.",
      },
      { status: 500 }
    );
  } finally {
    await closeSession();
  }
}
