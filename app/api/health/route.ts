
import { NextResponse } from "next/server";
import { openNeo4jSession } from "@/lib/neo4j";

export async function GET() {
  const { session, closeSession } = openNeo4jSession({
    database: process.env.NEO4J_DATABASE || "neo4j",
  });

  try {
    const result = await session.run("RETURN 1 AS status");

    return NextResponse.json({
      success: true,
      message: "Koneksi Neo4j berhasil!",
      result: Number(result.records[0].get("status")),
    });
  } catch (error) {
    console.error("Neo4j connection error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Koneksi Neo4j gagal.",
      },
      { status: 500 }
    );
  } finally {
    await closeSession();
  }
}