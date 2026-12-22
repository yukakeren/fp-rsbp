
import { NextResponse } from "next/server";
import { openNeo4jSession } from "@/lib/neo4j";

export async function GET() {
  const { session, closeSession } = openNeo4jSession({
    database: process.env.NEO4J_DATABASE || "neo4j",
  });

  try {
    const result = await session.run(`
      MATCH (g:Gejala)
      RETURN
        g.id AS id,
        g.nama AS nama,
        g.kategori AS kategori
      ORDER BY g.nama
    `);

    const symptoms = result.records.map((record) => ({
      id: record.get("id"),
      nama: record.get("nama"),
      kategori: record.get("kategori"),
    }));

    return NextResponse.json({
      success: true,
      total: symptoms.length,
      data: symptoms,
    });
  } catch (error) {
    console.error("Get symptoms error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Gagal mengambil data gejala.",
      },
      { status: 500 }
    );
  } finally {
    await closeSession();
  }
}
