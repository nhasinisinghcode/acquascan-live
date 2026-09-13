
import React from 'react';
import { 
  Cpu, 
  Filter, 
  Eye, 
  Tag, 
  Percent, 
  MapPin, 
  HeartHandshake, 
  ShieldAlert, 
  UserCheck, 
  Radio,
  CheckCircle2
} from 'lucide-react';
import { AUVTelemetry, AnomalyItem } from '../../types/survey';

interface SonarAcousticHUDProps {
  telemetry: AUVTelemetry;
  activeAnomaly: AnomalyItem | null;
}

export const SonarAcousticHUD: React.FC<SonarAcousticHUDProps> = ({
  telemetry
}) => {
  const stages: { id: AUVTelemetry['activePipelineStage']; label: string; icon: any }[] = [
    { id: 'RAW_SONAR', label: 'Raw Sonar', icon: Radio },
    { id: 'PREPROCESSING', label: 'Preprocessing', icon: Cpu },
    { id: 'NOISE_FILTERING', label: 'Noise Filter', icon: Filter },
    { id: 'AI_DETECTION', label: 'AI Detection', icon: Eye },
    { id: 'CLASSIFICATION', label: 'Classification', icon: Tag },
    { id: 'CONFIDENCE_SCORING', label: 'Multi-Ping', icon: Percent },
    { id: 'GEOLOCATION', label: 'Geolocation', icon: MapPin },
    { id: 'MARINE_ANALYSIS', label: 'Marine Impact', icon: HeartHandshake },
    { id: 'DIVER_SAFETY', label: 'Diver Safety', icon: ShieldAlert },
    { id: 'OPERATOR_DECISION', label: 'Operator Action', icon: UserCheck }
  ];

  const currentIdx = stages.findIndex(s => s.id === telemetry.activePipelineStage);

  return (
    <div className="white-panel p-3.5 shadow-sm">
      <div className="flex items-center justify-between mb-2.5 pb-2 border-b border-slate-100">
        <div className="flex items-center gap-2">
          <Cpu className="w-4 h-4 text-sky-600" />
          <span className="text-xs font-mono font-bold tracking-wider text-slate-800 uppercase">
            AI ACOUSTIC INFERENCE PIPELINE (60 FPS CONTINUOUS INFERENCE)
          </span>
        </div>
        <span className="text-[10px] font-mono text-emerald-700 bg-emerald-50 px-2.5 py-0.5 rounded-full border border-emerald-200 font-bold">
          TEMPORAL FILTER ACTIVE
        </span>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-5 lg:grid-cols-10 gap-1.5">
        {stages.map((stage, idx) => {
          const Icon = stage.icon;
          const isPassed = idx < currentIdx;
          const isCurrent = idx === currentIdx;

          return (
            <div
              key={stage.id}
              className={`p-2 rounded-lg border flex flex-col items-center justify-center text-center transition-all ${
                isCurrent
                  ? 'bg-sky-600 border-sky-600 text-white shadow-sm'
                  : isPassed
                  ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                  : 'bg-slate-50 border-slate-200 text-slate-400'
              }`}
            >
              <Icon className={`w-3.5 h-3.5 mb-1 ${isCurrent ? 'text-white' : isPassed ? 'text-emerald-600' : 'text-slate-400'}`} />
              <span className="text-[9px] font-mono font-bold leading-tight uppercase">
                {stage.label}
              </span>
              {isPassed && <CheckCircle2 className="w-2.5 h-2.5 text-emerald-600 mt-0.5" />}
            </div>
          );
        })}
      </div>
    </div>
  );
};
