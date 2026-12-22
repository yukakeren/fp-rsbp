"use client";

import { useEffect, useState } from "react";
import { runInsight } from "@/lib/insights-api";
import {
  selectInsightRows, parseComponentConnections, parseSymptomPatterns,
  type ComponentConnections, type SymptomPattern, type PatternQueryId,
} from "@/lib/insight-feature-data";

type RowMap = { Q05: ComponentConnections; Q06: SymptomPattern };
type LoadState = { key: string; rows: RowMap[PatternQueryId][]; error: string | null };

export function useFeatureInsight<Q extends PatternQueryId>(queryId: Q, subjectId: string) {
  const [attempt, setAttempt] = useState(0);
  const [state, setState] = useState<LoadState | null>(null);
  const key = `${queryId}:${subjectId}:${attempt}`;

  useEffect(() => {
    if (!subjectId) return;
    let cancelled = false;
    async function load() {
      try {
        // Use the exact registered Insights query. No copied Cypher.
        const response = await runInsight({
          queryId,
          params: queryId === "Q05" ? { motorId: subjectId } : { faultId: subjectId },
        });
        const raw = selectInsightRows(response, queryId);
        const rows = queryId === "Q05" ? parseComponentConnections(raw) : parseSymptomPatterns(raw);
        if (!cancelled) setState({ key, rows, error: null });
      } catch (error) {
        if (!cancelled) setState({ key, rows: [], error: error instanceof Error ? error.message : "Analisis belum berhasil dimuat." });
      }
    }
    void load();
    // Ignore old replies when the motor/candidate is changed or unmounted.
    return () => { cancelled = true; };
  }, [queryId, subjectId, key]);

  const current = state?.key === key ? state : null;
  return {
    rows: (current?.rows ?? []) as RowMap[Q][],
    loading: Boolean(subjectId) && current === null,
    error: current?.error ?? null,
    retry: () => setAttempt(old => old + 1),
  };
}
