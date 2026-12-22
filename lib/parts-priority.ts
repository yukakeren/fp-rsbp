export interface PartPriority {
  sukuCadang: string;
  nomorPart: string;
  kerusakan: string;
  jumlahModel: number;
  jumlahGejala: number;
  bobotMaks: number | null;
  harga: number | null;
}

export function parsePriorityRows(rows: Record<string, unknown>[]): PartPriority[] {
  const nonnegative = (v: unknown): v is number =>
    typeof v === "number" && Number.isFinite(v) && v >= 0;
  return rows.map((r, i) => {
    const valid = typeof r.sukuCadang === "string" && typeof r.nomorPart === "string" &&
      typeof r.kerusakan === "string" && nonnegative(r.jumlahModel) &&
      Number.isInteger(r.jumlahModel) && nonnegative(r.jumlahGejala) &&
      Number.isInteger(r.jumlahGejala) &&
      (r.bobotMaks === null || nonnegative(r.bobotMaks)) &&
      (r.harga === null || nonnegative(r.harga));
    if (!valid) throw new Error(`Format hasil Q04 tidak valid pada baris ${i + 1}.`);
    return r as unknown as PartPriority;
  });
}

export function samePriority(a: PartPriority, b: PartPriority): boolean {
  return a.jumlahModel === b.jumlahModel &&
    a.jumlahGejala === b.jumlahGejala && a.bobotMaks === b.bobotMaks;
}

// Keep original row order; equal query sort keys share a rank.
// Rows are part–fault combinations, not unique inventory items.
export function rankPriority(rows: PartPriority[]) {
  let rank = 0;
  return rows.map((row, i) => {
    if (i === 0 || !samePriority(row, rows[i - 1])) rank = i + 1;
    return { ...row, rank, position: i + 1 };
  });
}

export function filterPriority<T extends PartPriority>(rows: T[], term: string): T[] {
  const q = term.trim().toLocaleLowerCase("id-ID");
  return rows.filter(r => [r.sukuCadang, r.nomorPart, r.kerusakan]
    .some(v => v.toLocaleLowerCase("id-ID").includes(q)));
}

export function formatPartPrice(value: number | null): string {
  return value === null ? "Belum tersedia" :
    new Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR", maximumFractionDigits: 0 }).format(value);
}
