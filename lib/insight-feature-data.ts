import type { InsightResponse, InsightRow } from "@/types/insights";

export interface ComponentConnections {
  tipeMotor: string;
  komponen: string;
  namaKerusakan: string[];
  nilaiCentrality: number;
}

export interface SymptomPattern {
  kerusakan: string;
  gejalaPertama: string;
  bobotCFGejalaPertama: number | null;
  gejalaKedua: string;
  bobotCFGejalaKedua: number | null;
  rataRataCF: number | null;
}

export type PatternQueryId = "Q05" | "Q06";

export function selectInsightRows(response: InsightResponse, queryId: PatternQueryId): InsightRow[] {
  if (!response.success) throw new Error(response.message || "Analisis belum berhasil dimuat.");
  const section = response.data.find(item => item.id === queryId);
  if (response.queryId !== queryId || !section || !Array.isArray(section.rows)) {
    throw new Error("Format hasil analisis tidak sesuai.");
  }
  return section.rows;
}

function requiredText(value: unknown): string {
  if (typeof value !== "string" || !value.trim()) throw new Error("Nama entitas pada hasil analisis belum lengkap.");
  return value;
}

function optionalNumber(value: unknown): number | null {
  if (value === null || value === undefined) return null;
  if (typeof value !== "number" || !Number.isFinite(value)) throw new Error("Nilai bobot pada hasil analisis tidak valid.");
  return value;
}

export function parseComponentConnections(rows: InsightRow[]): ComponentConnections[] {
  return rows.map(row => {
    const value = row.nilaiCentrality;
    const faults = row.namaKerusakan;
    if (typeof value !== "number" || !Number.isSafeInteger(value) || value < 0 ||
      !Array.isArray(faults)) throw new Error("Data keterhubungan komponen tidak valid.");
    return {
      tipeMotor: requiredText(row.tipeMotor),
      komponen: requiredText(row.komponen),
      namaKerusakan: faults.map(requiredText),
      nilaiCentrality: value,
    };
  }).sort((a,b) => b.nilaiCentrality - a.nilaiCentrality || a.komponen.localeCompare(b.komponen, "id"));
}

export function parseSymptomPatterns(rows: InsightRow[]): SymptomPattern[] {
  return rows.map(row => ({
    kerusakan: requiredText(row.kerusakan),
    gejalaPertama: requiredText(row.gejalaPertama),
    bobotCFGejalaPertama: optionalNumber(row.bobotCFGejalaPertama),
    gejalaKedua: requiredText(row.gejalaKedua),
    bobotCFGejalaKedua: optionalNumber(row.bobotCFGejalaKedua),
    rataRataCF: optionalNumber(row.rataRataCF),
  }));
}

export function formatInsightWeight(value: number | null): string {
  return value === null ? "Belum tersedia" : value.toLocaleString("id-ID", { maximumFractionDigits: 2, minimumFractionDigits: 2 });
}

export function isConfirmedSymptom(name: string, matched: readonly { nama: string }[]): boolean {
  const normalize = (s: string) => s.trim().replace(/\s+/g, " ").toLocaleLowerCase("id-ID");
  return matched.some(item => normalize(item.nama) === normalize(name));
}
