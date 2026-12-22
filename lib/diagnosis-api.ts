
import type {
  Motor,
  Gejala,
  KandidatKerusakan,
  ApiResponse,
  DiagnosisResponse,
  KerusakanDetail,
  DiagnosisDetailResponse,
} from "@/types/diagnosis";

// Mengambil daftar motor
export async function fetchMotors(): Promise<Motor[]> {
  const response = await fetch("/api/motors", {
    cache: "no-store",
  });

  const result: ApiResponse<Motor> =
    await response.json();

  if (!response.ok || !result.success) {
    throw new Error(
      result.message || "Gagal mengambil data motor."
    );
  }

  return result.data;
}

// Mengambil daftar gejala
export async function fetchSymptoms(): Promise<Gejala[]> {
  const response = await fetch("/api/symptoms", {
    cache: "no-store",
  });

  const result: ApiResponse<Gejala> =
    await response.json();

  if (!response.ok || !result.success) {
    throw new Error(
      result.message || "Gagal mengambil data gejala."
    );
  }

  return result.data;
}

// Mengambil ranking diagnosis
export async function postDiagnosis(
  motorId: string,
  symptomIds: string[]
): Promise<KandidatKerusakan[]> {
  if (symptomIds.length === 0) {
    return [];
  }

  const response = await fetch("/api/diagnosis", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      motorId,
      symptomIds,
    }),
  });

  const result: DiagnosisResponse =
    await response.json();

  if (!response.ok || !result.success) {
    throw new Error(
      result.message || "Gagal melakukan diagnosis."
    );
  }

  return [...result.data].sort(
    (a, b) => b.skor - a.skor
  );
}

// Mengambil detail kerusakan
export async function fetchDiagnosisDetail(
  motorId: string,
  faultId: string,
  signal?: AbortSignal
): Promise<KerusakanDetail> {
  const params = new URLSearchParams({
    motorId,
    faultId,
  });

  const response = await fetch(
    `/api/diagnosis/detail?${params.toString()}`,
    {
      cache: "no-store",
      signal,
    }
  );

  const result: DiagnosisDetailResponse =
    await response.json();

  if (!response.ok || !result.success) {
    throw new Error(
      result.message ||
        "Gagal mengambil detail kerusakan."
    );
  }

  return result.data;
}

// Menghitung persentase kecocokan
export function calculateMatchPercentage(
  score: number,
  symptomCount: number
): number {
  if (
    symptomCount <= 0 ||
    !Number.isFinite(score)
  ) {
    return 0;
  }

  return Math.min(
    100,
    Math.max(
      0,
      Math.round((score / symptomCount) * 100)
    )
  );
}
