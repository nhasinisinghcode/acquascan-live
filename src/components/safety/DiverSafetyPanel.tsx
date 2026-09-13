
import React from 'react';
import { 
  ShieldAlert, 
  ShieldCheck, 
  AlertTriangle, 
  Waves, 
  Compass, 
  Thermometer, 
  Eye, 
  CheckCircle2, 
  XCircle,
  HelpCircle
} from 'lucide-react';
import { AnomalyItem, AUVTelemetry } from '../../types/survey';

interface DiverSafetyPanelProps {
  telemetry: AUVTelemetry;
  activeAnomaly: AnomalyItem | null;
  detectedAnomalies: AnomalyItem[];
  onOpenDecisionModal: () => void;
}

export const DiverSafetyPanel: React.FC<DiverSafetyPanelProps> = ({
  telemetry,
  activeAnomaly,
  detectedAnomalies,
  onOpenDecisionModal
}) => {
  const targetAnomaly = activeAnomaly || detectedAnomalies[0];
  const diverSafety = targetAnomaly?.diverSafety || {
    safetyStatus: 'SAFE_TO_DIVE',
    overallScore: 88,
    entanglementRisk: 'NONE',
    depthRisk: 'SHALLOW_SAFE',
    visibilityMeters: 14.0,
    currentKnots: 0.6,
    waterTempCelsius: telemetry.waterTempCelsius,
    primaryReason: 'No artificial entanglement snag hazards detected in immediate survey sector.',
    recommendation: 'Standard recreational and scientific diving allowed with buddy protocol.',
    advisoryDisclaimer: 'ADVISORY PROTOTYPE: Always verify with certified Dive Safety Officer.',
    canAlertDivers: true
  };

  const status = diverSafety.safetyStatus;

  return (
    <div className="flex flex-col gap-4">
      {/* Primary Safety Verdict Banner */}
      <div className={`p-6 rounded-3xl border shadow-2xl transition-all ${
        status === 'NOT_SAFE_FOR_DIVE'
          ? 'bg-gradient-to-r from-red-950/90 via-navy-900/95 to-slate-900/90 border-red-500/50 shadow-red-500/20'
          : status === 'CAUTION'
          ? 'bg-gradient-to-r from-amber-950/90 via-navy-900/95 to-slate-900/90 border-amber-500/50 shadow-amber-500/20'
          : 'bg-gradient-to-r from-emerald-950/90 via-navy-900/95 to-slate-900/90 border-emerald-500/50 shadow-emerald-500/20'
      }`}>
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className={`p-3.5 rounded-2xl shadow-xl flex items-center justify-center ${
              status === 'NOT_SAFE_FOR_DIVE'
                ? 'bg-red-500/20 text-red-400 border border-red-400/40 animate-pulse'
                : status === 'CAUTION'
                ? 'bg-amber-500/20 text-amber-300 border border-amber-400/40'
                : 'bg-emerald-500/20 text-emerald-300 border border-emerald-400/40'
            }`}>
              {status === 'NOT_SAFE_FOR_DIVE' ? (
                <ShieldAlert className="w-8 h-8" />
              ) : status === 'CAUTION' ? (
                <AlertTriangle className="w-8 h-8" />
              ) : (
                <ShieldCheck className="w-8 h-8" />
              )}
            </div>

            <div>
              <span className="text-[10px] font-mono tracking-widest text-sky-300 uppercase block">
                DIVER SAFETY ADVISORY EVALUATION
              </span>
              <h2 className="text-2xl font-black tracking-tight text-white flex items-center gap-2">
                {status === 'NOT_SAFE_FOR_DIVE' && '🔴 NOT SAFE FOR DIVE'}
                {status === 'CAUTION' && '🟡 CAUTION — CONDITIONAL DIVE'}
                {status === 'SAFE_TO_DIVE' && '🟢 SAFE TO DIVE'}
              </h2>
              <p className="text-xs text-sky-200 font-mono mt-1">
                Primary Reason: {diverSafety.primaryReason}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="bg-navy-900/80 px-4 py-2 rounded-2xl border border-ocean-400/30 text-center font-mono">
              <span className="text-[10px] text-sky-400 block uppercase">Safety Index</span>
              <strong className={`text-lg font-extrabold ${
                status === 'SAFE_TO_DIVE' ? 'text-emerald-400' : status === 'CAUTION' ? 'text-amber-400' : 'text-red-400'
              }`}>
                {diverSafety.overallScore}/100
              </strong>
            </div>

            {targetAnomaly && (
              <button
                onClick={onOpenDecisionModal}
                className="px-4 py-2.5 rounded-xl bg-ocean-500 hover:bg-ocean-600 text-white font-extrabold text-xs shadow-lg"
              >
                Operator Actions
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Environmental & Hazard Risk Factors Matrix */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 font-mono text-xs">
        {/* Depth */}
        <div className="glass-panel-navy p-4 rounded-2xl border border-ocean-400/20">
          <div className="flex items-center gap-1.5 text-sky-400 mb-1">
            <Waves className="w-4 h-4 text-aqua-400" />
            <span>DEPTH FACTOR</span>
          </div>
          <strong className="text-lg text-white block">{telemetry.depth} m</strong>
          <span className="text-[10px] text-sky-300">{diverSafety.depthRisk.replace(/_/g, ' ')}</span>
        </div>

        {/* Current Speed */}
        <div className="glass-panel-navy p-4 rounded-2xl border border-ocean-400/20">
          <div className="flex items-center gap-1.5 text-sky-400 mb-1">
            <Compass className="w-4 h-4 text-emerald-400" />
            <span>WATER CURRENT</span>
          </div>
          <strong className="text-lg text-white block">{diverSafety.currentKnots} kn</strong>
          <span className="text-[10px] text-sky-300">
            {diverSafety.currentKnots > 1.2 ? 'Strong cross-current' : 'Manageable drift'}
          </span>
        </div>

        {/* Visibility */}
        <div className="glass-panel-navy p-4 rounded-2xl border border-ocean-400/20">
          <div className="flex items-center gap-1.5 text-sky-400 mb-1">
            <Eye className="w-4 h-4 text-cyan-400" />
            <span>WATER VISIBILITY</span>
          </div>
          <strong className="text-lg text-white block">{diverSafety.visibilityMeters} m</strong>
          <span className="text-[10px] text-sky-300">Turbidity: {telemetry.turbidityNtu} NTU</span>
        </div>

        {/* Snag Hazard */}
        <div className="glass-panel-navy p-4 rounded-2xl border border-ocean-400/20">
          <div className="flex items-center gap-1.5 text-sky-400 mb-1">
            <ShieldAlert className="w-4 h-4 text-red-400" />
            <span>SNAG & TRAP RISK</span>
          </div>
          <strong className={`text-lg block ${
            diverSafety.entanglementRisk === 'HIGH' ? 'text-red-400' : 'text-emerald-400'
          }`}>
            {diverSafety.entanglementRisk}
          </strong>
          <span className="text-[10px] text-sky-300">Monofilament Netting</span>
        </div>
      </div>

      {/* Dive Supervisor Tactical Recommendation & Mandatory Disclaimer */}
      <div className="glass-panel-navy p-5 rounded-3xl border border-ocean-400/30 shadow-xl space-y-3">
        <div>
          <h4 className="text-xs font-mono font-bold text-aqua-300 uppercase tracking-widest mb-1">
            DIVE SUPERVISOR TACTICAL RECOMMENDATION
          </h4>
          <p className="text-sm text-white font-medium bg-navy-900/60 p-3.5 rounded-2xl border border-ocean-400/20">
            {diverSafety.recommendation}
          </p>
        </div>

        <div className="p-3 rounded-2xl bg-amber-500/10 border border-amber-400/30 flex items-start gap-2.5 text-xs text-amber-200">
          <HelpCircle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
          <div>
            <strong>MANDATORY ADVISORY DISCLAIMER:</strong> {diverSafety.advisoryDisclaimer} AquaScan Live is an autonomous decision-support prototype. Final in-water entry authorizations strictly require certified Dive Supervisors adhering to international diving safety standards.
          </div>
        </div>
      </div>
    </div>
  );
};
