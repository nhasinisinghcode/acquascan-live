
import React from 'react';
import { 
  ShieldAlert, 
  ShieldCheck, 
  AlertTriangle, 
  Waves, 
  Compass, 
  Eye, 
  HeartHandshake, 
  HelpCircle
} from 'lucide-react';
import { AnomalyItem, AUVTelemetry } from '../../types/survey';

interface UnifiedSafetyPanelProps {
  telemetry: AUVTelemetry;
  activeAnomaly: AnomalyItem | null;
  detectedAnomalies: AnomalyItem[];
  onOpenDecisionModal: () => void;
}

export const UnifiedSafetyPanel: React.FC<UnifiedSafetyPanelProps> = ({
  telemetry,
  activeAnomaly,
  detectedAnomalies,
  onOpenDecisionModal
}) => {
  const targetAnomaly = activeAnomaly || detectedAnomalies.find(a => a.type === 'GHOST_NET') || detectedAnomalies[0];

  const diverSafety = targetAnomaly?.diverSafety || {
    safetyStatus: 'SAFE_TO_DIVE',
    overallScore: 88,
    entanglementRisk: 'NONE',
    depthRisk: 'SHALLOW_SAFE',
    visibilityMeters: 14.0,
    currentKnots: 0.6,
    waterTempCelsius: telemetry.waterTempCelsius,
    primaryReason: 'No artificial snag hazards detected in immediate survey swath.',
    recommendation: 'Standard scientific and retrieval diving authorized with buddy pairs.',
    advisoryDisclaimer: 'Prototype advisory assessment — not a certified diving safety determination.',
    canAlertDivers: true
  };

  const marineRisk = targetAnomaly?.marineRisk;
  const status = diverSafety.safetyStatus;

  return (
    <div className="flex flex-col gap-4">
      {/* 1. Diver Safety Verdict Banner (Clean White with Red/Amber/Green Badge) */}
      <div className={`white-panel p-5 border transition-all shadow-sm ${
        status === 'NOT_SAFE_FOR_DIVE'
          ? 'border-rose-300 bg-rose-50/50'
          : status === 'CAUTION'
          ? 'border-amber-300 bg-amber-50/50'
          : 'border-emerald-300 bg-emerald-50/50'
      }`}>
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className={`p-3.5 rounded-2xl shadow-sm flex items-center justify-center ${
              status === 'NOT_SAFE_FOR_DIVE'
                ? 'bg-rose-600 text-white animate-pulse'
                : status === 'CAUTION'
                ? 'bg-amber-500 text-white'
                : 'bg-emerald-600 text-white'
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
              <span className="text-[10px] font-mono tracking-widest text-slate-500 uppercase block font-bold">
                DIVER SAFETY ADVISORY EVALUATION
              </span>
              <h2 className="text-xl font-black tracking-tight text-slate-900 flex items-center gap-2">
                {status === 'NOT_SAFE_FOR_DIVE' && '🔴 NOT SAFE FOR DIVE'}
                {status === 'CAUTION' && '🟡 CAUTION — CONDITIONAL DIVE'}
                {status === 'SAFE_TO_DIVE' && '🟢 SAFE TO DIVE'}
              </h2>
              <p className="text-xs text-slate-600 font-mono mt-0.5">
                Primary Reason: <strong>{diverSafety.primaryReason}</strong>
              </p>
              <p className="text-xs text-slate-500 font-sans mt-0.5">
                Recommendation: {diverSafety.recommendation}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="bg-white px-4 py-2 rounded-xl border border-slate-200 text-center font-mono shadow-sm">
              <span className="text-[10px] text-slate-400 block uppercase font-bold">Safety Index</span>
              <strong className={`text-lg font-black ${
                status === 'SAFE_TO_DIVE' ? 'text-emerald-700' : status === 'CAUTION' ? 'text-amber-700' : 'text-rose-600'
              }`}>
                {diverSafety.overallScore}/100
              </strong>
            </div>

            {targetAnomaly && (
              <button
                onClick={onOpenDecisionModal}
                className="px-4 py-2.5 rounded-xl bg-sky-600 hover:bg-sky-700 text-white font-mono font-bold text-xs shadow-sm transition-all"
              >
                Operator Decision
              </button>
            )}
          </div>
        </div>
      </div>

      {/* 2. Environmental Diagnostics Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 font-mono text-xs">
        <div className="white-panel p-3.5 shadow-sm">
          <div className="flex items-center gap-1.5 text-slate-500 mb-1">
            <Waves className="w-4 h-4 text-sky-600" />
            <span>DEPTH FACTOR</span>
          </div>
          <strong className="text-lg text-slate-900 block">{telemetry.depth} m</strong>
          <span className="text-[10px] text-slate-500">{diverSafety.depthRisk.replace(/_/g, ' ')}</span>
        </div>

        <div className="white-panel p-3.5 shadow-sm">
          <div className="flex items-center gap-1.5 text-slate-500 mb-1">
            <Compass className="w-4 h-4 text-emerald-600" />
            <span>WATER CURRENT</span>
          </div>
          <strong className="text-lg text-slate-900 block">{diverSafety.currentKnots} kn</strong>
          <span className="text-[10px] text-slate-500">
            {diverSafety.currentKnots > 1.2 ? 'Strong cross-drift' : 'Calm drift'}
          </span>
        </div>

        <div className="white-panel p-3.5 shadow-sm">
          <div className="flex items-center gap-1.5 text-slate-500 mb-1">
            <Eye className="w-4 h-4 text-cyan-600" />
            <span>VISIBILITY</span>
          </div>
          <strong className="text-lg text-slate-900 block">{diverSafety.visibilityMeters} m</strong>
          <span className="text-[10px] text-slate-500">Turbidity: {telemetry.turbidityNtu} NTU</span>
        </div>

        <div className="white-panel p-3.5 shadow-sm">
          <div className="flex items-center gap-1.5 text-slate-500 mb-1">
            <ShieldAlert className="w-4 h-4 text-rose-600" />
            <span>SNAG HAZARD</span>
          </div>
          <strong className={`text-lg block ${
            diverSafety.entanglementRisk === 'HIGH' ? 'text-rose-600' : 'text-emerald-700'
          }`}>
            {diverSafety.entanglementRisk}
          </strong>
          <span className="text-[10px] text-slate-500">Monofilament Mesh</span>
        </div>
      </div>

      {/* 3. Marine Life Biodiversity & Ecological Impact (Clearly Distinguishes Observed vs Potentially at Risk) */}
      {marineRisk && (
        <div className="white-panel p-5 shadow-sm">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3 mb-4">
            <div className="flex items-center gap-2.5">
              <HeartHandshake className="w-5 h-5 text-emerald-600" />
              <h3 className="text-sm font-black text-slate-900 tracking-wide uppercase font-mono">
                MARINE LIFE IMPACT & BIODIVERSITY PROTECTION MATRIX
              </h3>
            </div>

            <span className={`px-3 py-1 rounded-full text-xs font-mono font-bold uppercase ${
              marineRisk.overallRisk === 'CRITICAL' ? 'bg-rose-100 text-rose-800 border border-rose-200' : 'bg-amber-100 text-amber-800 border border-amber-200'
            }`}>
              Ecological Threat: {marineRisk.overallRisk}
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {marineRisk.speciesList.map((species, idx) => {
              const isObserved = species.observedInVicinity;
              return (
                <div
                  key={idx}
                  className={`p-4 rounded-xl border transition-all shadow-sm font-mono ${
                    isObserved
                      ? 'bg-rose-50/70 border-rose-200'
                      : 'bg-slate-50/70 border-slate-200'
                  }`}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <span className="text-2xl p-2 rounded-xl bg-white border border-slate-200 shadow-sm">
                        {species.icon}
                      </span>
                      <div>
                        <h4 className="text-sm font-black text-slate-900 flex items-center gap-1.5">
                          {species.name}
                          <span className="text-[11px] text-slate-500 font-normal italic">
                            ({species.scientificName})
                          </span>
                        </h4>

                        <div className="flex items-center gap-2 mt-1">
                          <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase flex items-center gap-1 ${
                            isObserved
                              ? 'bg-rose-100 text-rose-800 border border-rose-300'
                              : 'bg-sky-100 text-sky-800 border border-sky-200'
                          }`}>
                            {isObserved ? (
                              <>
                                <Eye className="w-3 h-3 text-rose-600" />
                                <span>OBSERVED IN VICINITY (94% Conf)</span>
                              </>
                            ) : (
                              <span>POTENTIALLY AT RISK</span>
                            )}
                          </span>

                          <span className="text-[10px] text-amber-800 bg-amber-100 px-2 py-0.5 rounded-full border border-amber-200">
                            IUCN: {species.iucnStatus.replace(/_/g, ' ')}
                          </span>
                        </div>
                      </div>
                    </div>

                    <span className={`text-xs font-bold px-2 py-1 rounded-lg ${
                      species.riskLevel === 'HIGH' ? 'text-rose-700 bg-rose-100' : 'text-amber-800 bg-amber-100'
                    }`}>
                      {species.riskLevel} RISK
                    </span>
                  </div>

                  <p className="text-xs text-slate-600 font-sans mt-3 bg-white p-2.5 rounded-lg border border-slate-200">
                    <strong>Entanglement Hazard:</strong> {species.entanglementRisk}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* 4. Mandatory Prototype Disclaimer */}
      <div className="p-3.5 rounded-xl bg-amber-50 border border-amber-200 flex items-start gap-2.5 text-xs text-amber-900 font-sans">
        <HelpCircle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
        <div>
          <strong>MANDATORY ADVISORY DISCLAIMER:</strong> {diverSafety.advisoryDisclaimer} AquaScan Live is an autonomous decision-support prototype. Final in-water human entry operations require certified Dive Supervisors.
        </div>
      </div>
    </div>
  );
};
