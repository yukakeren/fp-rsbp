import { NextRequest, NextResponse } from "next/server";
import neo4j from "neo4j-driver";
import { openNeo4jSession } from "@/lib/neo4j";
import { InputError, prepareInsight } from "@/lib/insights";
import type { InsightSection } from "@/types/insights";

function jsonValue(value: unknown): unknown {
  if (neo4j.isInt(value)) return value.inSafeRange() ? value.toNumber() : value.toString();
  if (Array.isArray(value)) return value.map(jsonValue);
  if (value !== null && typeof value === "object") return Object.fromEntries(Object.entries(value).map(([k, v]) => [k, jsonValue(v)]));
  return value;
}
export async function POST(request: NextRequest) {
  try {
    let body: unknown;
    try { body = await request.json(); } catch { throw new InputError("JSON tidak valid."); }
    const plan = prepareInsight(body);
    const { session, closeSession } = openNeo4jSession({ database: process.env.NEO4J_DATABASE || "neo4j", defaultAccessMode: neo4j.session.READ });
    try {
      const data = await session.executeRead(async tx => {
        const sections: InsightSection[] = [];
        for (const section of plan.sections) {
          const result = await tx.run(section.cypher, plan.params);
          sections.push({ id: section.id, title: section.title, rows: result.records.map(record => Object.fromEntries(record.keys.map(key => [String(key), jsonValue(record.get(key))]))) });
        }
        return sections;
      });
      return NextResponse.json({ success: true, queryId: plan.queryId, data });
    } finally { await closeSession(); }
  } catch (error) {
    if (error instanceof InputError) return NextResponse.json({ success: false, message: error.message }, { status: 400 });
    console.error("Insights error:", error);
    return NextResponse.json({ success: false, message: "Gagal menjalankan analisis knowledge graph." }, { status: 500 });
  }
}
