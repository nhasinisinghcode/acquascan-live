
import React from 'react';
import { 
  AlertTriangle, 
  Eye, 
  ChevronRight,
  Sparkles
} from 'lucide-react';
import { AnomalyItem, AUVTelemetry } from '../../types/survey';
import { formatConfidence } from '../../utils/formatters';

interface AnomalyAlertBannerProps {
  anomaly: AnomalyItem;
  telemetry: AUVTelemetry;
  onOpenDecision: () => void;
  onOpenReview: () => void;
}

export const AnomalyAlertBanner: React.FC<AnomalyAlertBannerProps> = ({
  anomaly,
  onOpenDecision,
  onOpenReview
}) => {
  const isConfirmed = anomaly.confirmationState === 'CONFIRMED';
  const isArtificial = anomaly.category === 'ARTIFICIAL';

  return (
    <div className={`white-panel p-4 border transition-all shadow-md ${
      isArtificial
        ? isConfirmed
          ? 'border-rose-300 bg-rose-50/70'
          : 'border-amber-300 bg-amber-50/70'
        : 'border-emerald-300 bg-emerald-50/70'
    }`}>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3.5">
          <div className={`p-2.5 rounded-xl flex items-center justify-center shadow-sm ${
            isArtificial
              ? isConfirmed
                ? 'bg-rose-600 text-white'
                : 'bg-amber-500 text-white'
              : 'bg-emerald-600 text-white'
          }`}>
            {isConfirmed ? (
              <AlertTriangle className="w-5 h-5" />
            ) : (
              <Sparkles className="w-5 h-5 animate-spin" />
            )}
          </div>

          <div>
            <div className="flex items-center gap-2.5 flex-wrap">
              <span className={`px-2.5 py-0.5 text-[10px] font-mono font-bold rounded-full ${
                isConfirmed
                  ? 'bg-rose-100 text-rose-800 border border-rose-200'
                  : 'bg-amber-100 text-amber-800 border border-amber-200'
              }`}>
                ⚠ {isArtificial ? 'ARTIFICIAL HAZARD' : 'NATURAL FEATURE'} — {anomaly.confirmationState.replace(/_/g, ' ')}
              </span>
              <span className="text-xs font-mono text-slate-500">
                Target ID: <strong className="text-slate-900">{anomaly.id}</strong>
              </span>
              <span className="text-xs font-mono text-slate-500">
                Depth: <strong className="text-slate-900">{anomaly.depthMeters}m</strong>
              </span>
            </div>

            <h2 className="text-base font-black text-slate-900 flex items-center gap-2 mt-0.5">
              {anomaly.label}
              <span className="text-xs font-mono font-bold px-2 py-0.5 rounded bg-white border border-slate-200 text-sky-700 shadow-sm">
                {formatConfidence(anomaly.confidence)} Confidence
              </span>
            </h2>

            <p className="text-xs text-slate-600 max-w-2xl mt-0.5 line-clamp-1">
              {anomaly.description}
            </p>
          </div>
        </div>

        {/* Actions */}
        <div className="flex items-center gap-2">
          <button
            onClick={onOpenReview}
            className="flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-white hover:bg-slate-50 border border-slate-200 text-slate-700 text-xs font-mono font-bold shadow-sm transition-colors"
          >
            <Eye className="w-3.5 h-3.5 text-sky-600" />
            <span>Review Evidence</span>
          </button>

          <button
            onClick={onOpenDecision}
            className={`flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-bold font-mono uppercase shadow-sm transition-colors ${
              isConfirmed
                ? 'bg-rose-600 hover:bg-rose-700 text-white'
                : 'bg-amber-500 hover:bg-amber-600 text-white'
            }`}
          >
            <span>Mark for Recovery</span>
            <ChevronRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
};
