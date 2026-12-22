import type { Gejala, Jawaban, KandidatKerusakan } from "@/types/diagnosis";
import type { InsightResponse } from "@/types/insights";

export interface FollowUpSuggestion {
  idGejala: string;
  gejalaPembeda: string;
  kandidatTerkait: number;
  kandidatTidakTerkait: number;
}

export interface QueryRanking {
  idKerusakan: string;
  skorKecocokan: number;
}

export function readQ07(response: InsightResponse) {
  if (!response.success) throw new Error(response.message);
  const a = response.data.find(s => s.id === "Q07A");
  const b = response.data.find(s => s.id === "Q07B");
  if (response.queryId !== "Q07" || !a || !b || !Array.isArray(a.rows) || !Array.isArray(b.rows)) {
    throw new Error("Hasil Q07 belum lengkap.");
  }
  const ranking: QueryRanking[] = a.rows.map(row => {
    if (typeof row.idKerusakan !== "string" || typeof row.skorKecocokan !== "number" ||
      !Number.isFinite(row.skorKecocokan)) throw new Error("Skor Q07 tidak valid.");
    return { idKerusakan: row.idKerusakan, skorKecocokan: row.skorKecocokan };
  });
  const followUps: FollowUpSuggestion[] = b.rows.map(row => {
    if (typeof row.idGejala !== "string" || typeof row.gejalaPembeda !== "string" ||
      typeof row.kandidatTerkait !== "number" || !Number.isSafeInteger(row.kandidatTerkait) || row.kandidatTerkait <= 0 ||
      typeof row.kandidatTidakTerkait !== "number" || !Number.isSafeInteger(row.kandidatTidakTerkait) || row.kandidatTidakTerkait <= 0) {
      throw new Error("Data gejala pembeda tidak valid.");
    }
    return { idGejala: row.idGejala, gejalaPembeda: row.gejalaPembeda, kandidatTerkait: row.kandidatTerkait, kandidatTidakTerkait: row.kandidatTidakTerkait };
  });
  return { ranking, followUps };
}

// Preserve all metadata from the diagnosis API. Only use Q07A's score and
// ordering when both APIs return the same candidates and scores agree
// to the precision defined by the original Q07 query.
export function reconcileRanking(items: KandidatKerusakan[], ranking: QueryRanking[]): KandidatKerusakan[] {
  const map = new Map(items.map(item => [item.id, item]));
  if (map.size !== items.length || ranking.length !== items.length ||
    new Set(ranking.map(r => r.idKerusakan)).size !== ranking.length ||
    ranking.some(row => {
      const candidate = map.get(row.idKerusakan);
      return !candidate || !Number.isFinite(candidate.skor) || Math.abs(candidate.skor - row.skorKecocokan) > 0.005001;
    })) throw new Error("Hasil ranking Q07 dan diagnosis tidak konsisten.");
  // Q07A is already ordered by score, matched symptom count and ID.
  return ranking.map(row => ({ ...map.get(row.idKerusakan)!, skor: row.skorKecocokan }));
}

// Keep the visited prefix stable. Only prioritize unanswered questions
// still present in the current list, so disabled MIL and answered items
// never jump forward.
export function getNextFollowUp(questions: readonly Gejala[], index: number,
  answers: Readonly<Partial<Record<string, Jawaban>>>, suggestions: readonly FollowUpSuggestion[]) {
  const remaining = new Set(questions.slice(index + 1).map(q => q.id));
  return suggestions.find(item => remaining.has(item.idGejala) && answers[item.idGejala] === undefined) ?? null;
}

export function prioritizeNextQuestion(questions: readonly Gejala[], index: number, nextId: string): string[] {
  const ids = questions.map(q => q.id);
  const position = ids.indexOf(nextId);
  if (position > index + 1) {
    ids.splice(position, 1);
    ids.splice(index + 1, 0, nextId);
  }
  return ids;
}
