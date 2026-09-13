
import React, { useState } from 'react';
import { 
  X, 
  CheckCircle2, 
  AlertOctagon, 
  ShieldAlert, 
  Radio, 
  ChevronRight
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { AnomalyItem } from '../../types/survey';
import { simulationEngine } from '../../simulation/surveySimulationEngine';
import { formatCoordinatesDMS, formatConfidence } from '../../utils/formatters';

interface OperatorDecisionModalProps {
  anomaly: AnomalyItem;
  isOpen: boolean;
  onClose: () => void;
}

export const OperatorDecisionModal: React.FC<OperatorDecisionModalProps> = ({
  anomaly,
  isOpen,
  onClose
}) => {
  const [operatorNotes, setOperatorNotes] = useState('');
  const [submittedDecision, setSubmittedDecision] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleDecision = (decision: AnomalyItem['operatorDecision']) => {
    simulationEngine.recordOperatorDecision(anomaly.id, decision, operatorNotes);
    setSubmittedDecision(decision);

    if (decision === 'MARKED_FOR_RECOVERY') {
      try {
        confetti({
          particleCount: 80,
          spread: 70,
          origin: { y: 0.6 }
        });
      } catch (e) {}
    }

    setTimeout(() => {
      onClose();
      setSubmittedDecision(null);
    }, 1200);
  };

  const isDiverSafe = anomaly.diverSafety.canAlertDivers;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm animate-fade-in">
      <div className="relative w-full max-w-2xl bg-white border border-slate-200 rounded-2xl p-6 shadow-2xl text-slate-900 font-mono">
        {/* Header */}
        <div className="flex items-start justify-between border-b border-slate-100 pb-3 mb-4">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-sky-50 text-sky-700 border border-sky-200">
              <Radio className="w-5 h-5" />
            </div>
            <div>
              <span className="text-[10px] text-slate-500 uppercase font-bold block">
                OPERATIONAL DECISION PROTOCOL
              </span>
              <h2 className="text-lg font-black text-slate-900">
                {anomaly.label}
              </h2>
            </div>
          </div>

          <button onClick={onClose} className="p-1.5 rounded-lg hover:bg-slate-100 text-slate-400 hover:text-slate-900">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Telemetry */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 mb-4 text-xs">
          <div className="bg-slate-50 p-3 rounded-xl border border-slate-200">
            <span className="text-[10px] text-slate-500 block">CONFIDENCE</span>
            <span className="text-sm font-black text-emerald-700">{formatConfidence(anomaly.confidence)}</span>
          </div>
          <div className="bg-slate-50 p-3 rounded-xl border border-slate-200">
            <span className="text-[10px] text-slate-500 block">DEPTH</span>
            <span className="text-sm font-black text-slate-900">{anomaly.depthMeters} m</span>
          </div>
          <div className="bg-slate-50 p-3 rounded-xl border border-slate-200">
            <span className="text-[10px] text-slate-500 block">EST. SIZE</span>
            <span className="text-sm font-black text-slate-900">
              {anomaly.dimensions.lengthM}m × {anomaly.dimensions.widthM}m
            </span>
          </div>
          <div className="bg-slate-50 p-3 rounded-xl border border-slate-200">
            <span className="text-[10px] text-slate-500 block">DIVER STATUS</span>
            <span className={`text-xs font-bold ${
              anomaly.diverSafety.safetyStatus === 'SAFE_TO_DIVE'
                ? 'text-emerald-700'
                : anomaly.diverSafety.safetyStatus === 'CAUTION'
                ? 'text-amber-700'
                : 'text-rose-600'
            }`}>
              {anomaly.diverSafety.safetyStatus.replace(/_/g, ' ')}
            </span>
          </div>
        </div>

        <div className="bg-sky-50 px-3.5 py-2.5 rounded-xl border border-sky-200 text-xs flex items-center justify-between mb-3.5">
          <span className="text-slate-600">Geolocation:</span>
          <span className="text-slate-900 font-bold">{formatCoordinatesDMS(anomaly.coordinates.lat, anomaly.coordinates.lon)}</span>
        </div>

        <div className="mb-4">
          <label className="text-[11px] text-slate-600 block mb-1 font-bold">Operator Directive / Salvage Notes:</label>
          <input
            type="text"
            placeholder="e.g. Subsea ghost net logged. Salvage vessel beacon authorized..."
            value={operatorNotes}
            onChange={(e) => setOperatorNotes(e.target.value)}
            className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-slate-900 text-xs placeholder:text-slate-400 focus:outline-none focus:border-sky-500"
          />
        </div>

        {/* 5 Actions */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          <button
            onClick={() => handleDecision('MARKED_FOR_RECOVERY')}
            className="flex items-center justify-between p-3.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs shadow-sm transition-colors"
          >
            <div className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4" />
              <div className="text-left">
                <span className="block">AGREE — MARK FOR RECOVERY</span>
                <span className="text-[10px] text-emerald-100 font-normal font-sans">Dispatch recovery coordinates</span>
              </div>
            </div>
            <ChevronRight className="w-4 h-4" />
          </button>

          <button
            disabled={!isDiverSafe}
            onClick={() => handleDecision('DIVERS_ALERTED')}
            className={`flex items-center justify-between p-3.5 rounded-xl font-bold text-xs border transition-colors ${
              isDiverSafe
                ? 'bg-sky-600 hover:bg-sky-700 text-white border-transparent shadow-sm'
                : 'bg-slate-100 text-slate-400 border-slate-200 cursor-not-allowed'
            }`}
          >
            <div className="flex items-center gap-2">
              <ShieldAlert className="w-4 h-4" />
              <div className="text-left">
                <span className="block">ALERT DIVERS</span>
                <span className="text-[10px] font-normal font-sans">
                  {isDiverSafe ? 'Authorized: Safe dive window' : 'Blocked: Snag / Depth hazard'}
                </span>
              </div>
            </div>
            <ChevronRight className="w-4 h-4" />
          </button>

          <button
            onClick={() => handleDecision('IN_REVIEW')}
            className="flex items-center justify-between p-3.5 rounded-xl bg-white hover:bg-slate-50 text-slate-800 font-bold text-xs border border-slate-200 shadow-sm transition-colors"
          >
            <div className="flex items-center gap-2">
              <Radio className="w-4 h-4 text-sky-600" />
              <div className="text-left">
                <span className="block">HOLD FOR REVIEW</span>
                <span className="text-[10px] text-slate-500 font-normal font-sans">Request additional sonar pass</span>
              </div>
            </div>
            <ChevronRight className="w-4 h-4" />
          </button>

          <button
            onClick={() => handleDecision('DISMISSED_FALSE_POSITIVE')}
            className="flex items-center justify-between p-3.5 rounded-xl bg-white hover:bg-slate-50 text-slate-600 font-bold text-xs border border-slate-200 shadow-sm transition-colors"
          >
            <div className="flex items-center gap-2">
              <AlertOctagon className="w-4 h-4 text-slate-400" />
              <div className="text-left">
                <span className="block">DISMISS / NATURAL</span>
                <span className="text-[10px] text-slate-400 font-normal font-sans">Flag as natural seafloor</span>
              </div>
            </div>
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>

        {submittedDecision && (
          <div className="mt-3.5 p-2.5 rounded-xl bg-emerald-50 border border-emerald-300 text-emerald-800 text-center text-xs font-bold">
            Decision logged: {submittedDecision.replace(/_/g, ' ')}
          </div>
        )}
      </div>
    </div>
  );
};
