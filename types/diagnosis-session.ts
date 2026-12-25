
import type {
  KandidatKerusakan,
} from "@/types/diagnosis";

export interface DiagnosisSession {
  motorId: string;
  motorName: string;
  faultId: string;
  faultName: string;
  diagnosedAt: string;

  // Data hasil diagnosis lengkap
  symptomCount?: number;
  symptomIds?: string[];
  candidates?: KandidatKerusakan[];
}
