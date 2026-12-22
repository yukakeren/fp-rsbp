import type { RepairOption } from "@/types/cost-estimation";
import type { Workshop, WorkshopFilterState } from "@/types/workshop";

export interface ComparisonScope {
  actionId: string;
  optionId: string;
}

export function getComparisonOptions(workshops: Workshop[], actionId: string): RepairOption[] {
  const options = new Map<string, RepairOption>();
  for (const workshop of workshops) {
    for (const service of workshop.layanan) {
      if (service.id !== actionId) continue;
      for (const option of service.estimasi ?? []) {
        const old = options.get(option.id);
        if (!old || (old.total === null && option.total !== null)) options.set(option.id, option);
      }
    }
  }
  return [...options.values()].sort((a, b) => {
    // A complete option comes before an incomplete one. Part prices
    // are used for ordering choices, never for ranking workshops.
    return Number(a.total === null) - Number(b.total === null)
      || (a.biayaPart ?? Infinity) - (b.biayaPart ?? Infinity)
      || a.id.localeCompare(b.id);
  });
}

export function getComparisonEstimate(workshop: Workshop, scope: ComparisonScope): RepairOption | null {
  if (!scope.actionId || !scope.optionId) return null;
  return workshop.layanan.find(s => s.id === scope.actionId)?.estimasi?.find(o => o.id === scope.optionId) ?? null;
}

export function getComparableTotal(option: RepairOption | null): number | null {
  const total = option?.total;
  return typeof total === "number" && Number.isFinite(total) && total >= 0 ? total : null;
}

function distance(workshop: Workshop) {
  const km = workshop.jarakKm;
  return km !== null && Number.isFinite(km) && km >= 0 ? km : Infinity;
}

export function filterComparisonWorkshops(workshops: Workshop[], filters: WorkshopFilterState, scope: ComparisonScope): Workshop[] {
  if (!scope.actionId) return [];
  const search = filters.search.trim().toLowerCase();
  const price = (w: Workshop) => getComparableTotal(getComparisonEstimate(w, scope));
  return workshops.filter(w => {
    const searchable = [w.nama, w.jaringan, w.merek, w.alamat, w.kota].filter(Boolean).join(" ").toLowerCase();
    const total = price(w);
    return (!search || searchable.includes(search))
      && (!filters.city || w.kota === filters.city)
      && (!filters.radiusKm || distance(w) <= filters.radiusKm)
      && w.layanan.some(s => s.id === scope.actionId)
      && (!filters.maxBudget || (total !== null && total <= filters.maxBudget));
  }).sort((a,b) => {
    if (filters.sortBy === "price") {
      const pa = price(a) ?? Infinity, pb = price(b) ?? Infinity;
      if (pa !== pb) return pa - pb;
      if (distance(a) !== distance(b)) return distance(a) - distance(b);
    }
    if (filters.sortBy === "distance" && distance(a) !== distance(b)) return distance(a) - distance(b);
    return a.nama.localeCompare(b.nama, "id") || a.id.localeCompare(b.id);
  });
}

export function getMinimumComparison(workshops: Workshop[], scope: ComparisonScope) {
  const prices = workshops.map(w => getComparableTotal(getComparisonEstimate(w, scope)))
    .filter((n): n is number => n !== null);
  const minimum = prices.length ? Math.min(...prices) : null;
  return { minimum, count: minimum === null ? 0 : prices.filter(n => n === minimum).length };
}
