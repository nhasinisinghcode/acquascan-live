
import React from 'react';
import { X, Layers, CheckCircle2 } from 'lucide-react';
import { AnomalyItem } from '../../types/survey';
import { formatConfidence } from '../../utils/formatters';

interface MultiFrameReviewModalProps {
  anomaly: AnomalyItem;
  isOpen: boolean;
  onClose: () => void;
}

export const MultiFrameReviewModal: React.FC<MultiFrameReviewModalProps> = ({
  anomaly,
  isOpen,
  onClose
}) => {
  if (!isOpen) return null;

  const pings = anomaly.acousticProfile.multiPingConfidence;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm animate-fade-in font-mono">
      <div className="relative w-full max-w-3xl bg-white border border-slate-200 rounded-2xl p-6 shadow-2xl text-slate-900">
        <div className="flex items-center justify-between border-b border-slate-100 pb-3 mb-4">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-sky-50 text-sky-700 border border-sky-200">
              <Layers className="w-5 h-5" />
            </div>
            <div>
              <span className="text-[10px] text-slate-500 font-bold uppercase">
                TEMPORAL ACOUSTIC MULTI-PING VALIDATION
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

        <p className="text-xs text-slate-600 font-sans mb-4">
          AquaScan Live correlates multi-ping backscatter returns to verify acoustic persistence and eliminate transient noise before confirming an anomaly.
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-4 gap-3 mb-4">
          {pings.map((conf, idx) => {
            const isConfirmedPing = idx >= anomaly.requiredFrames - 1;
            return (
              <div
                key={idx}
                className={`p-3.5 rounded-xl border ${
                  isConfirmedPing
                    ? 'bg-emerald-50/80 border-emerald-300'
                    : 'bg-slate-50 border-slate-200'
                }`}
              >
                <div className="flex items-center justify-between mb-2">
                  <span className="text-[10px] text-slate-500 font-bold">PING #{idx + 1}</span>
                  {isConfirmedPing && <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />}
                </div>

                <div className="h-16 w-full rounded-lg bg-white border border-slate-200 flex items-end justify-center gap-1 p-2 mb-2">
                  {[30, 55, 85, 45, 90, 70, 40].map((h, i) => (
                    <div
                      key={i}
                      className={`w-1.5 rounded-t ${isConfirmedPing ? 'bg-emerald-500' : 'bg-sky-500'}`}
                      style={{ height: `${h * (conf * 1.1)}%` }}
                    />
                  ))}
                </div>

                <div className="text-xs font-bold text-center">
                  <span className={isConfirmedPing ? 'text-emerald-800' : 'text-slate-700'}>
                    {formatConfidence(conf)} Confidence
                  </span>
                </div>
              </div>
            );
          })}
        </div>

        <div className="bg-slate-50 p-3.5 rounded-xl border border-slate-200 grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs mb-4">
          <div>
            <span className="text-[10px] text-slate-500 block">CHIRP Frequency</span>
            <strong className="text-slate-900">{anomaly.acousticProfile.frequencyKHz} kHz</strong>
          </div>
          <div>
            <span className="text-[10px] text-slate-500 block">Signal-to-Noise</span>
            <strong className="text-emerald-700 font-bold">{anomaly.acousticProfile.snrDb} dB</strong>
          </div>
          <div>
            <span className="text-[10px] text-slate-500 block">Backscatter Return</span>
            <strong className="text-sky-700 font-bold">{anomaly.acousticProfile.backscatterIntensity}/100</strong>
          </div>
          <div>
            <span className="text-[10px] text-slate-500 block">Acoustic Shadow</span>
            <strong className="text-slate-900">{anomaly.acousticProfile.shadowLengthMeters}m</strong>
          </div>
        </div>

        <div className="flex justify-end">
          <button
            onClick={onClose}
            className="px-5 py-2 rounded-xl bg-sky-600 hover:bg-sky-700 text-white text-xs font-bold shadow-sm"
          >
            Close Inspector
          </button>
        </div>
      </div>
    </div>
  );
};
