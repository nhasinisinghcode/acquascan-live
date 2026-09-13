
import React from 'react';
import { 
  HeartHandshake, 
  ShieldAlert, 
  AlertTriangle, 
  CheckCircle2, 
  Compass, 
  Waves, 
  Info,
  Fish,
  Eye
} from 'lucide-react';
import { AnomalyItem, MarineSpecies } from '../../types/survey';

interface MarineLifeRiskPanelProps {
  activeAnomaly: AnomalyItem | null;
  detectedAnomalies: AnomalyItem[];
}

export const MarineLifeRiskPanel: React.FC<MarineLifeRiskPanelProps> = ({
  activeAnomaly,
  detectedAnomalies
}) => {
  // Use active anomaly or latest detected anomaly
  const targetAnomaly = activeAnomaly || detectedAnomalies.find(a => a.type === 'GHOST_NET') || detectedAnomalies[0];

  if (!targetAnomaly) {
    return (
      <div className="glass-panel-navy p-8 rounded-3xl border border-ocean-400/30 text-center shadow-2xl">
        <HeartHandshake className="w-12 h-12 text-aqua-400 mx-auto mb-3 animate-pulse" />
        <h3 className="text-base font-bold text-white">Marine Life Impact Monitoring Active</h3>
        <p className="text-xs text-sky-200 mt-1 max-w-md mx-auto">
          The AI Marine Life Engine is continuously scanning sonar acoustics for biological signatures and correlating local IUCN Red List species habitat models.
        </p>
      </div>
    );
  }

  const marineRisk = targetAnomaly.marineRisk;

  return (
    <div className="flex flex-col gap-4">
      {/* Top Header Card */}
      <div className="glass-panel-navy p-5 rounded-3xl border border-aqua-400/40 shadow-2xl">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-ocean-400/20 pb-3">
          <div className="flex items-center gap-3">
            <div className="p-3 rounded-2xl bg-gradient-to-tr from-emerald-600 to-teal-500 text-white shadow-lg shadow-emerald-500/20">
              <HeartHandshake className="w-6 h-6" />
            </div>
            <div>
              <span className="text-[10px] font-mono text-aqua-300 uppercase tracking-widest block">
                BIODIVERSITY RISK MATRIX & IMPACT ANALYSIS
              </span>
              <h2 className="text-lg font-extrabold text-white">
                {targetAnomaly.label} — Ecological Assessment
              </h2>
            </div>
          </div>

          <div className="flex items-center gap-2 font-mono">
            <span className={`px-3 py-1 rounded-xl text-xs font-bold uppercase tracking-wider ${
              marineRisk.overallRisk === 'CRITICAL'
                ? 'bg-red-500/20 text-red-300 border border-red-400/40'
                : marineRisk.overallRisk === 'HIGH'
                ? 'bg-amber-500/20 text-amber-300 border border-amber-400/40'
                : 'bg-emerald-500/20 text-emerald-300 border border-emerald-400/40'
            }`}>
              Overall Risk: {marineRisk.overallRisk}
            </span>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-3 mt-4 text-xs font-mono">
          <div className="bg-navy-900/60 p-3 rounded-2xl border border-ocean-400/20">
            <span className="text-[10px] text-sky-400 block">HABITAT CONTEXT</span>
            <strong className="text-white block mt-0.5">{marineRisk.habitatType}</strong>
          </div>
          <div className="bg-navy-900/60 p-3 rounded-2xl border border-ocean-400/20">
            <span className="text-[10px] text-sky-400 block">MESH ENTAGLEMENT HAZARD</span>
            <span className="text-amber-300 block mt-0.5">{marineRisk.meshEntanglementHazard}</span>
          </div>
          <div className="bg-navy-900/60 p-3 rounded-2xl border border-ocean-400/20">
            <span className="text-[10px] text-sky-400 block">RECOMMENDED CONSERVATION ACTION</span>
            <span className="text-emerald-300 block mt-0.5">{marineRisk.recommendedMitigation}</span>
          </div>
        </div>
      </div>

      {/* Target Species List (Clear Distinction: Observed vs Potentially At Risk) */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        {marineRisk.speciesList.map((species, idx) => {
          const isObserved = species.observedInVicinity;
          return (
            <div
              key={idx}
              className={`p-4 rounded-3xl border transition-all shadow-xl ${
                isObserved
                  ? 'glass-panel-navy border-red-400/40 shadow-red-500/10'
                  : 'glass-panel-navy border-ocean-400/20'
              }`}
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="text-2xl p-2 rounded-xl bg-navy-900/80 border border-ocean-400/20">
                    {species.icon}
                  </div>
                  <div>
                    <h4 className="text-sm font-extrabold text-white flex items-center gap-2">
                      {species.name}
                      <span className="text-[10px] font-mono text-sky-400 font-normal italic">
                        ({species.scientificName})
                      </span>
                    </h4>
                    
                    {/* Status Pill: Observed vs Habitat Model */}
                    <div className="flex items-center gap-2 mt-1">
                      <span className={`px-2 py-0.5 rounded-full text-[10px] font-mono font-bold uppercase tracking-wider flex items-center gap-1 ${
                        isObserved
                          ? 'bg-red-500/30 text-red-200 border border-red-400/50'
                          : 'bg-ocean-500/20 text-sky-300 border border-ocean-400/30'
                      }`}>
                        {isObserved ? (
                          <>
                            <Eye className="w-3 h-3 text-red-300" />
                            <span>CONFIRMED IN VICINITY</span>
                          </>
                        ) : (
                          <span>POTENTIALLY AT RISK</span>
                        )}
                      </span>

                      <span className="text-[10px] font-mono text-amber-300 bg-amber-500/10 px-2 py-0.5 rounded-full border border-amber-400/30">
                        IUCN: {species.iucnStatus.replace(/_/g, ' ')}
                      </span>
                    </div>
                  </div>
                </div>

                <span className={`text-xs font-mono font-bold px-2 py-1 rounded-lg ${
                  species.riskLevel === 'HIGH'
                    ? 'text-red-400 bg-red-950/80'
                    : 'text-amber-400 bg-amber-950/80'
                }`}>
                  {species.riskLevel} RISK
                </span>
              </div>

              <p className="text-xs text-sky-200 mt-3 bg-navy-900/50 p-2.5 rounded-xl border border-ocean-400/10">
                <strong>Hazard Mechanism:</strong> {species.entanglementRisk}
              </p>

              <p className="text-[11px] text-sky-300/80 mt-1.5 font-mono">
                {species.notes}
              </p>
            </div>
          );
        })}
      </div>
    </div>
  );
};
