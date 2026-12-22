
import { NextResponse } from "next/server";
import { openNeo4jSession } from "@/lib/neo4j";

export async function GET() {
  const { session, closeSession } = openNeo4jSession({
    database: process.env.NEO4J_DATABASE || "neo4j",
  });

  try {
    const result = await session.run(`
      MATCH (m:Motor)
      RETURN
        m.id AS id,
        m.model AS model,
        m.tipe AS tipe,
        m.cc AS cc,
        m.tahun AS tahun
      ORDER BY m.model
    `);

    const motors = result.records.map((record) => {
      const cc = record.get("cc");
      const tahun = record.get("tahun");

      return {
        id: record.get("id"),
        model: record.get("model"),
        tipe: record.get("tipe"),
        cc: cc?.toNumber ? cc.toNumber() : cc,
        tahun: tahun?.toNumber ? tahun.toNumber() : tahun,
      };
    });

    return NextResponse.json({
      success: true,
      total: motors.length,
      data: motors,
    });
  } catch (error) {
    console.error("Get motors error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Gagal mengambil data motor.",
      },
      { status: 500 }
    );
  } finally {
    await closeSession();
  }
}
