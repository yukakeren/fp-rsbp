export type InsightId = "Q01" | "Q02" | "Q03" | "Q04" | "Q05" | "Q06" | "Q07" | "Q08";
export type InsightRow = Record<string, unknown>;
export type InsightSection = { id: string; title: string; rows: InsightRow[] };
export type InsightRequest = { queryId: InsightId; params: Record<string, unknown> };
export type InsightResponse = { success: true; queryId: InsightId; data: InsightSection[] } | { success: false; message: string };
