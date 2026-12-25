import neo4j from "neo4j-driver";
import type { InsightId } from "@/types/insights";
import { Q01_FAILURE_RISK, Q01_FAILURE_RISK_GRAPH } from "./q01-failure-risk";
import { Q02_REPAIR_BUDGET, Q02_REPAIR_BUDGET_GRAPH } from "./q02-repair-budget";
import { Q03_CHEAPEST_WORKSHOP } from "./q03-cheapest-workshop";
import { Q04_PARTS_PRIORITY } from "./q04-parts-priority";
import { Q05_DEGREE_CENTRALITY } from "./q05-degree-centrality";
import { Q06_SYMPTOM_PATTERN } from "./q06-symptom-pattern";
import { Q07_DIAGNOSIS, Q07_FOLLOW_UP } from "./q07-diagnosis";
import { Q08_MAINTENANCE_PRIORITY } from "./q08-maintenance-priority";

export class InputError extends Error {}
function fail(message: string): never { throw new InputError(message); }
function object(v: unknown): Record<string, unknown> {
  if (!v || typeof v !== "object" || Array.isArray(v)) fail("Parameter harus berupa objek.");
  return v as Record<string, unknown>;
}
function id(v: unknown, pattern: RegExp, label: string): string {
  if (typeof v !== "string" || !pattern.test(v)) fail(label + " tidak valid.");
  return v;
}
function integer(v: unknown, min: number, max: number, label: string): number {
  if (typeof v !== "number" || !Number.isSafeInteger(v) || v < min || v > max) fail(label + " tidak valid.");
  return v;
}
function array(v: unknown, max: number): unknown[] {
  if (!Array.isArray(v) || v.length > max) fail("Daftar parameter tidak valid.");
  return v;
}
export function prepareInsight(body: unknown) {
  const b = object(body), p = object(b.params ?? {});
  const motor = () => id(p.motorId, /^M\d{2}$/, "Model motor");
  const fault = () => id(p.faultId, /^K\d{2}$/, "Kerusakan");
  const symptoms = () => {
    const values = array(p.symptomIds, 100).map(v => id(v, /^G(?:M)?\d{2}$/, "Gejala"));
    if (!values.length) fail("Pilih minimal satu gejala.");
    return [...new Set(values)];
  };
  const section = (id: string, title: string, cypher: string) => ({ id, title, cypher });
  const make = (queryId: InsightId, params: Record<string, unknown>, sections: ReturnType<typeof section>[]) => ({ queryId, params, sections });
  const graphRequested = () => {
    if (p.view !== undefined && p.view !== "table" && p.view !== "graph") fail("Tampilan kueri tidak valid.");
    return p.view === "graph";
  };
  switch (b.queryId) {
    case "Q01": {
      const params = { faultId: fault() };
      if (graphRequested()) {
        return make("Q01", params, [section("Q01.2", "Potensi kerusakan lanjutan dengan vRelationship", Q01_FAILURE_RISK_GRAPH)]);
      }
      return make("Q01", params, [section("Q01", "Potensi kerusakan lanjutan", Q01_FAILURE_RISK)]);
    }
    case "Q02": {
      const params = {
        motorId: motor(),
        symptomIds: symptoms(),
        budget: neo4j.int(integer(p.budget, 0, 1000000000, "Anggaran")),
      };
      if (graphRequested()) {
        return make("Q02", params, [section("Q02.2", "Alternatif perbaikan sesuai anggaran dengan vRelationship", Q02_REPAIR_BUDGET_GRAPH)]);
      }
      return make("Q02", params, [section("Q02", "Alternatif perbaikan", Q02_REPAIR_BUDGET)]);
    }
    case "Q03": {
      const city = p.city ?? "Surabaya";
      if (typeof city !== "string" || !city.trim() || city.length > 100) fail("Kota tidak valid.");
      return make("Q03", { motorId: motor(), symptomIds: symptoms(), city: city.trim() }, [section("Q03", "Bengkel dengan estimasi termurah", Q03_CHEAPEST_WORKSHOP)]);
    }
    case "Q04": return make("Q04", { limit: neo4j.int(integer(p.limit ?? 8, 1, 100, "Limit")) }, [section("Q04", "Prioritas stok part", Q04_PARTS_PRIORITY)]);
    case "Q05": return make("Q05", { motorId: p.motorId == null ? null : motor() }, [section("Q05", "Degree centrality komponen", Q05_DEGREE_CENTRALITY)]);
    case "Q06": return make("Q06", { faultId: p.faultId == null ? null : fault() }, [section("Q06", "Pasangan gejala", Q06_SYMPTOM_PATTERN)]);
    case "Q07": return make("Q07", { motorId: motor(), symptomIds: symptoms() }, [section("Q07A", "Ranking kandidat", Q07_DIAGNOSIS), section("Q07B", "Gejala pembeda", Q07_FOLLOW_UP)]);
    case "Q08": {
      const motorId = motor();
      const odometer = integer(p.odometer, 0, 10000000, "Odometer");
      const schedule = (v: unknown) => {
        const value = id(v, /^JP-M\d{2}-\d{2}$/, "Jadwal");
        if (!value.startsWith(`JP-${motorId}-`)) fail("Jadwal tidak sesuai model motor.");
        return value;
      };
      const history = array(p.history ?? [], 500).map(v => {
        const h = object(v);
        return { jadwalId: schedule(h.jadwalId), km: neo4j.int(integer(h.km, 0, odometer, "KM servis")) };
      });
      const confirmedScheduleIds = [...new Set(array(p.confirmedScheduleIds ?? [], 100).map(schedule))];
      return make("Q08", { motorId, odometer: neo4j.int(odometer), history, confirmedScheduleIds }, [section("Q08", "Prioritas perawatan dan biaya part", Q08_MAINTENANCE_PRIORITY)]);
    }
    default: return fail("ID kueri tidak dikenal.");
  }
}
