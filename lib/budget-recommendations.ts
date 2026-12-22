import { createRepairOptions } from "@/lib/cost-estimation-api";
import type {
  CostEstimationData,
  CostAction,
  CostWorkshop,
  RepairOption,
} from "@/types/cost-estimation";
import type { DiagnosisSession } from "@/types/diagnosis-session";

export interface CostCandidate {
  id: string;
  nama: string;
  rank: number | null;
}

export interface CandidateCostResult {
  candidate: CostCandidate;
  data: CostEstimationData | null;
  error: string | null;
}

export interface BudgetRecommendation {
  candidate: CostCandidate;
  action: CostAction;
  workshop: CostWorkshop;
  option: RepairOption;
}

// Only use the stored ranked list when the requested motor and fault
// belong to that diagnosis. An unrelated URL must not inherit its results.
export function getCostCandidates(
  session: DiagnosisSession | null,
  motorId: string,
  faultId: string
): CostCandidate[] {
  if (session?.motorId === motorId) {
    const seen = new Set<string>();
    const candidates = (Array.isArray(session.candidates) ? session.candidates : [])
      .filter(item => item && /^K\d{2}$/.test(item.id) &&
        typeof item.nama === "string" && item.nama.trim() &&
        Number.isFinite(item.skor))
      .sort((a, b) => b.skor - a.skor)
      .filter(item => {
        if (seen.has(item.id)) return false;
        seen.add(item.id);
        return true;
      })
      .map((item, index) => ({ id: item.id, nama: item.nama, rank: index + 1 }));

    if (candidates.some(item => item.id === faultId)) return candidates;
    if (session.faultId === faultId) {
      return [{ id: faultId, nama: session.faultName, rank: null }];
    }
  }
  return [{ id: faultId, nama: faultId, rank: null }];
}

// One cheapest workshop per candidate/action/part option. Different
// replacement parts are alternatives, not additive requirements.
export function buildBudgetRecommendations(results: CandidateCostResult[]) {
  const entries: BudgetRecommendation[] = [];
  for (const { candidate, data } of results) {
    for (const action of data?.tindakan ?? []) {
      const cheapest = new Map<string, BudgetRecommendation>();
      for (const workshop of action.bengkel) {
        if (!Number.isFinite(workshop.biayaJasa) || workshop.biayaJasa < 0) continue;
        for (const option of createRepairOptions(action, workshop)) {
          const row = { candidate, action, workshop, option };
          const old = cheapest.get(option.id);
          const total = option.total !== null && Number.isFinite(option.total) &&
            option.total >= 0 ? option.total : Infinity;
          const oldTotal = old?.option.total ?? Infinity;
          if (!old || total < oldTotal ||
              (total === oldTotal && workshop.biayaJasa < old.workshop.biayaJasa)) {
            cheapest.set(option.id, row);
          }
        }
      }
      entries.push(...cheapest.values());
    }
  }
  return entries.sort((a, b) =>
    (a.candidate.rank ?? Infinity) - (b.candidate.rank ?? Infinity) ||
    a.action.nama.localeCompare(b.action.nama, "id") ||
    (a.option.total ?? Infinity) - (b.option.total ?? Infinity)
  );
}

export function getBudgetStatus(total: number | null, budget: number) {
  if (total === null || !Number.isFinite(total) || total < 0) return "incomplete";
  return total <= budget ? "within" : "over";
}

// Group only equivalent candidate/action options in the same budget category.
// Alternatives that cross the budget boundary must remain in separate categories.
export type BudgetStatus = ReturnType<typeof getBudgetStatus>;

export interface BudgetRecommendationGroup {
  id: string;
  status: BudgetStatus;
  rows: BudgetRecommendation[];
  primary: BudgetRecommendation;
  minimum: number | null;
  maximum: number | null;
}

export function groupBudgetRecommendations(
  entries: BudgetRecommendation[],
  budget: number
): BudgetRecommendationGroup[] {
  const grouped = new Map<string, BudgetRecommendation[]>();
  for (const row of entries) {
    const status = getBudgetStatus(row.option.total, budget);
    const id = JSON.stringify([row.candidate.id, row.action.id, status]);
    const previous = grouped.get(id);
    if (previous) previous.push(row);
    else grouped.set(id, [row]);
  }
  return [...grouped.entries()].map(([id, rows]) => {
    const sorted = [...rows].sort((a, b) =>
      (a.option.total ?? Infinity) - (b.option.total ?? Infinity) ||
      a.workshop.biayaJasa - b.workshop.biayaJasa ||
      a.option.id.localeCompare(b.option.id));
    const primary = sorted[0];
    const status = getBudgetStatus(primary.option.total, budget);
    const totals = sorted.map(row => row.option.total).filter(
      (value): value is number => value !== null && Number.isFinite(value) && value >= 0);
    return {
      id, status, rows: sorted, primary,
      minimum: totals.length ? Math.min(...totals) : null,
      maximum: totals.length ? Math.max(...totals) : null,
    };
  });
}
