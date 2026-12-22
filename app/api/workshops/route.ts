import { NextRequest, NextResponse } from "next/server";
import { openNeo4jSession } from "@/lib/neo4j";
import { enrichWorkshopEstimates, type WorkshopWithRawServices } from "@/lib/workshop-estimation";

export async function GET(request: NextRequest) {
  const searchParams = request.nextUrl.searchParams;

  const motorId = searchParams.get("motorId") || "M01";
  const faultId = searchParams.get("faultId") || null;

  const latitudeParam = searchParams.get("latitude");
  const longitudeParam = searchParams.get("longitude");

  const latitude =
    latitudeParam !== null && latitudeParam.trim() !== ""
      ? Number(latitudeParam)
      : null;

  const longitude =
    longitudeParam !== null && longitudeParam.trim() !== ""
      ? Number(longitudeParam)
      : null;

  const hasLocation =
    latitude !== null &&
    longitude !== null &&
    Number.isFinite(latitude) &&
    Number.isFinite(longitude) &&
    latitude >= -90 &&
    latitude <= 90 &&
    longitude >= -180 &&
    longitude <= 180;

  if (!["M01", "M02", "M03"].includes(motorId)) {
    return NextResponse.json(
      {
        success: false,
        message: "ID motor tidak valid.",
      },
      { status: 400 }
    );
  }

  if (
    (latitudeParam !== null || longitudeParam !== null) &&
    !hasLocation
  ) {
    return NextResponse.json(
      {
        success: false,
        message: "Koordinat pengguna tidak valid.",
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

      MATCH (b:Bengkel)-[r:MENYEDIAKAN]->(t:Tindakan)

      WHERE coalesce(b.layak_rekomendasi, false) = true

      AND (
        $faultId IS NULL
        OR EXISTS {
          MATCH (k:Kerusakan {id: $faultId})
                -[:DIPERBAIKI_DENGAN]->(t)
          MATCH (k)-[:UMUM_PADA]->(m)
        }
      )

      // Hitung kebutuhan part sebelum penyaringan kompatibilitas model.
      // Tindakan tanpa relasi kebutuhan dan tindakan yang part-nya
      // tidak kompatibel tidak boleh dianggap sama.
      CALL {
        WITH t
        MATCH (t)-[req:MEMBUTUHKAN]->(:SukuCadang)
        RETURN count(req) AS jumlahKebutuhan
      }

      CALL {
        WITH t, m
        MATCH (t)-[req:MEMBUTUHKAN]->(p:SukuCadang)
              -[:KOMPATIBEL_DENGAN]->(m)
        RETURN collect(DISTINCT {
          id: p.id,
          nama: p.nama,
          merek: p.merek,
          nomorPart: p.nomor_part,
          harga: toFloat(p.harga_estimasi),
          mataUang: p.mata_uang,
          jumlah: toFloat(req.jumlah),
          mode: req.mode,
          statusHarga: p.status_harga
        }) AS sukuCadang
      }

      WITH b, t, r, jumlahKebutuhan, sukuCadang,

      CASE $motorId
        WHEN "M01" THEN toFloat(r.biaya_jasa_m01)
        WHEN "M02" THEN toFloat(r.biaya_jasa_m02)
        WHEN "M03" THEN toFloat(r.biaya_jasa_m03)
        ELSE toFloat(r.biaya_jasa)
      END AS biaya

      ORDER BY t.nama

      WITH b, collect({
        id: t.id,
        nama: t.nama,
        biayaJasa: biaya,
        cakupan: r.cakupan_biaya,
        jenisTarif: r.jenis_tarif,
        statusLayanan: r.status_layanan,
        durasi: toFloat(t.durasi_standar_menit),
        cakupanDurasi: t.cakupan_durasi,
        cakupanBiaya: t.cakupan_biaya,
        jumlahKebutuhan: toFloat(jumlahKebutuhan),
        sukuCadang: sukuCadang
      }) AS layanan

      WITH b, layanan,

      CASE
        WHEN $hasLocation = true
          AND b.lokasi IS NOT NULL
        THEN point.distance(
          point({
            latitude: $latitude,
            longitude: $longitude
          }),
          b.lokasi
        ) / 1000.0
        ELSE null
      END AS jarakKm

      RETURN {
        id: b.id,
        nama: b.nama,
        jenis: b.jenis,
        jaringan: b.jaringan,
        merek: b.merek,
        alamat: b.alamat,
        kota: b.kota,

        latitude: toFloat(b.latitude),
        longitude: toFloat(b.longitude),
        jarakKm: jarakKm,

        statusRating: b.status_rating,
        statusOperasional: b.status_operasional,
        statusKoordinat: b.status_koordinat,
        statusKeanggotaanAhass:
          b.status_keanggotaan_ahass,

        sumberUrl: b.sumber_url,
        layanan: layanan
      } AS bengkel

      ORDER BY
        CASE WHEN jarakKm IS NULL THEN 1 ELSE 0 END,
        jarakKm ASC,
        b.nama ASC
      `,
      {
        motorId,
        faultId,
        hasLocation,
        latitude: hasLocation ? latitude : null,
        longitude: hasLocation ? longitude : null,
      }
    );

    const data = result.records.map((record) =>
      enrichWorkshopEstimates(record.get("bengkel") as WorkshopWithRawServices)
    );

    return NextResponse.json(
      {
        success: true,
        total: data.length,
        data,
      },
      {
        headers: {
          "Cache-Control": "no-store",
        },
      }
    );
  } catch {
    return NextResponse.json(
      {
        success: false,
        message: "Gagal mengambil data bengkel.",
      },
      { status: 500 }
    );
  } finally {
    await closeSession();
  }
}
