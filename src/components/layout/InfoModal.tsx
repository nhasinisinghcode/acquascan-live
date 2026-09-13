
import React from 'react';
import { X, Radio, Cpu, HeartHandshake, Layers } from 'lucide-react';

interface InfoModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const InfoModal: React.FC<InfoModalProps> = ({ isOpen, onClose }) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm font-mono animate-fade-in">
      <div className="relative w-full max-w-2xl bg-white border border-slate-200 rounded-2xl p-6 shadow-2xl text-slate-900">
        <div className="flex items-center justify-between border-b border-slate-100 pb-3 mb-3">
          <div className="flex items-center gap-2.5">
            <Radio className="w-5 h-5 text-sky-600" />
            <h2 className="text-base font-black text-slate-900">
              AquaScan Live Architecture & Acoustic Telemetry Specifications
            </h2>
          </div>
          <button onClick={onClose} className="p-1.5 rounded-lg hover:bg-slate-100 text-slate-400 hover:text-slate-900">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="space-y-3 my-4 text-xs font-sans text-slate-600">
          <div className="bg-slate-50 p-3.5 rounded-xl border border-slate-200 font-mono">
            <h4 className="font-bold text-slate-900 flex items-center gap-1.5 mb-1 font-sans">
              <Cpu className="w-4 h-4 text-sky-600" /> Continuous Underwater Survey Intelligence
            </h4>
            <p className="font-sans text-slate-600">
              AquaScan Live processes dual-frequency side-scan sonar acoustic streams from autonomous underwater vehicles in real-time, executing multi-ping temporal validation to confirm marine debris and ghost fishing nets while assessing local biodiversity impact and diver safety parameters.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            <div className="bg-slate-50 p-3 rounded-xl border border-slate-200">
              <h5 className="font-bold text-slate-900 flex items-center gap-1.5 mb-1 font-mono text-xs">
                <Layers className="w-3.5 h-3.5 text-emerald-600" /> Multi-Ping Validation
              </h5>
              <p className="text-slate-600">
                Requires persistent acoustic returns across multiple pings before elevating an anomaly to confirmed status.
              </p>
            </div>

            <div className="bg-slate-50 p-3 rounded-xl border border-slate-200">
              <h5 className="font-bold text-slate-900 flex items-center gap-1.5 mb-1 font-mono text-xs">
                <HeartHandshake className="w-3.5 h-3.5 text-sky-600" /> Marine Life Risk
              </h5>
              <p className="text-slate-600">
                Correlates localized IUCN Red List species habitat models to quantify ecological hazard mechanisms.
              </p>
            </div>
          </div>

          <div className="p-3.5 rounded-xl bg-amber-50 border border-amber-200 text-amber-900 text-xs">
            <strong>Advisory Prototype Disclaimer:</strong> Diver safety evaluations are decision-support outputs. Real operations require certified Dive Supervisor verification.
          </div>
        </div>

        <div className="flex justify-end pt-2">
          <button
            onClick={onClose}
            className="px-5 py-2 rounded-xl bg-sky-600 hover:bg-sky-700 text-white font-bold text-xs shadow-sm"
          >
            Acknowledge & Close
          </button>
        </div>
      </div>
    </div>
  );
};
