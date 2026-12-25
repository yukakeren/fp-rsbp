import type { InsightRequest, InsightResponse } from "@/types/insights";
export async function runInsight(request: InsightRequest, signal?: AbortSignal): Promise<InsightResponse> {
  const response = await fetch("/api/insights", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(request), signal });
  return await response.json() as InsightResponse;
}
