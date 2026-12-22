"use client";
import { useSyncExternalStore } from "react";
import { getDiagnosisSession } from "@/lib/diagnosis-session";
function subscribe(callback: () => void) {
  window.addEventListener("storage", callback);
  window.addEventListener("focus", callback);
  return () => {
    window.removeEventListener("storage", callback);
    window.removeEventListener("focus", callback);
  };
}
function getSnapshot(): string | null {
  const session = getDiagnosisSession();
  return session ? JSON.stringify(session) : "";
}
function getServerSnapshot(): string | null { return null; }
export function useDiagnosisContext(urlMotor: string, urlFault: string, generalMode = false) {
  const snapshot = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
  const session: ReturnType<typeof getDiagnosisSession> = snapshot ? JSON.parse(snapshot) : null;
  const validMotor = ["M01", "M02", "M03"].includes(urlMotor);
  const validPair = validMotor && /^K(0[1-9]|1[0-9]|2[0-3])$/.test(urlFault);
  const motorId = generalMode ? (validMotor ? urlMotor : session?.motorId ?? "") : validPair ? urlMotor : session?.motorId ?? "";
  const faultId = generalMode ? "" : validPair ? urlFault : session?.faultId ?? "";
  const matches = session?.motorId === motorId && session?.faultId === faultId;
  return { ready: snapshot !== null, session, motorId, faultId, validPair,
    source: generalMode ? "general" : validPair ? "url" : session ? "session" : "none",
    motorName: matches ? session?.motorName ?? "" : "", faultName: matches ? session?.faultName ?? "" : "" };
}
