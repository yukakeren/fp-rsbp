import type { DiagnosisSession } from "@/types/diagnosis-session";

const STORAGE_KEY = "motorcare_diagnosis_session";

function isValidSession(
  value: unknown
): value is DiagnosisSession {
  if (!value || typeof value !== "object") {
    return false;
  }

  const session = value as Partial<DiagnosisSession>;

  return (
    typeof session.motorId === "string" &&
    /^M\d{2}$/.test(session.motorId) &&
    typeof session.motorName === "string" &&
    session.motorName.trim().length > 0 &&
    typeof session.faultId === "string" &&
    /^K\d{2}$/.test(session.faultId) &&
    typeof session.faultName === "string" &&
    session.faultName.trim().length > 0 &&
    typeof session.diagnosedAt === "string" &&
    !Number.isNaN(Date.parse(session.diagnosedAt))
  );
}

export function getDiagnosisSession(): DiagnosisSession | null {
  if (typeof window === "undefined") {
    return null;
  }

  try {
    const stored = window.sessionStorage.getItem(STORAGE_KEY);

    if (!stored) {
      return null;
    }

    const parsed: unknown = JSON.parse(stored);

    if (!isValidSession(parsed)) {
      return null;
    }

    return parsed;
  } catch {
    return null;
  }
}

export function saveDiagnosisSession(
  session: DiagnosisSession
): boolean {
  if (typeof window === "undefined") {
    return false;
  }

  if (!isValidSession(session)) {
    return false;
  }

  try {
    window.sessionStorage.setItem(
      STORAGE_KEY,
      JSON.stringify(session)
    );

    return true;
  } catch {
    return false;
  }
}

export function clearDiagnosisSession(): boolean {
  if (typeof window === "undefined") {
    return false;
  }

  try {
    window.sessionStorage.removeItem(STORAGE_KEY);

    return true;
  } catch {
    return false;
  }
}

export function hasDiagnosisSession(): boolean {
  return getDiagnosisSession() !== null;
}
