
import { NextRequest, NextResponse } from "next/server";
import { openNeo4jSession } from "@/lib/neo4j";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { motorId, symptomIds } = body;

    if (
      typeof motorId !== "string" ||
      !Array.isArray(symptomIds) ||
      symptomIds.length === 0 ||
      !symptomIds.every((id: unknown) => typeof id === "string")
    ) {
      return NextResponse.json(
        {
          success: false,
          message: "Pilih motor dan minimal satu gejala.",
        },
        { status: 400 }
      );
    }

    const { session, closeSession } = openNeo4jSession({
      database: process.env.NEO4J_DATABASE || "neo4j",
    });

    try {
      const result = await session.run(
        `
        MATCH (m:Motor {id: $motorId})
        MATCH (g:Gejala)-[r:INDIKASI_KERUSAKAN]->(k:Kerusakan)
              -[:UMUM_PADA]->(m)
        WHERE g.id IN $symptomIds

        WITH
          k,
          sum(toFloat(r.bobot)) AS skor,
          collect({
            id: g.id,
            nama: g.nama,
            bobot: r.bobot
          }) AS gejalaCocok

        RETURN
          k.id AS id,
          k.nama AS nama,
          k.status_keparahan AS statusKeparahan,
          skor,
          gejalaCocok

        ORDER BY skor DESC
        `,
        { motorId, symptomIds }
      );

      const diagnoses = result.records.map((record) => ({
        id: record.get("id"),
        nama: record.get("nama"),
        statusKeparahan: record.get("statusKeparahan"),
        skor: record.get("skor"),
        gejalaCocok: record.get("gejalaCocok"),
      }));

      return NextResponse.json({
        success: true,
        motorId,
        total: diagnoses.length,
        data: diagnoses,
      });
    } finally {
      await closeSession();
    }
  } catch (error) {
    console.error("Diagnosis error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Terjadi kesalahan saat melakukan diagnosis.",
      },
      { status: 500 }
    );
  }
}
