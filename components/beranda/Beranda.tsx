"use client";
import { useEffect,useState } from "react";
import { getMotorcycleProfile,getMaintenanceHistory,getMaintenanceConfirmations } from "@/lib/motorcycle-storage";
import { getDiagnosisSession } from "@/lib/diagnosis-session";
import { fetchMaintenance } from "@/lib/maintenance-api";
import { calculateAllMaintenance } from "@/lib/maintenance-utils";
import type { MaintenanceData } from "@/types/maintenance";
import WelcomeSection from "./WelcomeSection";
import DiagnosisBanner from "./DiagnosisBanner";
import QuickAccess from "./QuickAccess";
import MotorProfileCard from "./MotorProfileCard";
import LatestDiagnosisCard from "./LatestDiagnosisCard";
import MaintenanceOverview from "./MaintenanceOverview";
function readLocal(){const profile=getMotorcycleProfile();return {profile,session:getDiagnosisSession(),history:profile?getMaintenanceHistory(profile.id):[],confirmations:profile?getMaintenanceConfirmations(profile.id):[]};}
export default function Beranda(){const [local,setLocal]=useState<ReturnType<typeof readLocal>|null>(null);const [remote,setRemote]=useState<{key:string;data:MaintenanceData|null;error:string|null}|null>(null);
useEffect(()=>{const refresh=()=>setLocal(readLocal());refresh();window.addEventListener("focus",refresh);window.addEventListener("storage",refresh);return()=>{window.removeEventListener("focus",refresh);window.removeEventListener("storage",refresh);};},[]);
const motorId=local?.profile?.motorId??"";
useEffect(()=>{if(!motorId)return;const controller=new AbortController();fetchMaintenance(motorId,controller.signal).then(data=>{if(!controller.signal.aborted)setRemote({key:motorId,data,error:null});}).catch(()=>{if(!controller.signal.aborted)setRemote({key:motorId,data:null,error:"Jadwal perawatan gagal dimuat. Pastikan koneksi database tersedia."});});return()=>controller.abort();},[motorId]);
const current=remote?.key===motorId?remote:null;
const results=local?.profile&&current?.data?calculateAllMaintenance(local.profile,current.data.jadwal,local.history,local.confirmations):[];
return <div className="min-h-screen bg-cream"><div className="mx-auto max-w-[1440px] space-y-8 px-4 py-8 sm:px-6 lg:px-8 lg:py-10"><WelcomeSection/><DiagnosisBanner/><QuickAccess/>{local===null?<p role="status" className="rounded-2xl border border-line bg-card p-6 text-body">Memuat data motormu...</p>:<><div className="grid gap-5 md:grid-cols-2"><MotorProfileCard profile={local.profile} modelName={current?.data?.motor.model??({M01:"Honda BeAT eSP",M02:"Honda Scoopy eSP",M03:"Honda Vario 125"} as Record<string,string>)[motorId]??"Motor Honda"}/><LatestDiagnosisCard session={local.session}/></div><MaintenanceOverview hasProfile={!!local.profile} results={results} loading={!!motorId&&!current} error={current?.error??null}/></>}</div></div>;
}
