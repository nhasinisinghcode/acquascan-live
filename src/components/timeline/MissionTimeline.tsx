
import React from 'react';
import { 
  Clock, 
  CheckCircle2, 
  AlertTriangle, 
  Radio 
} from 'lucide-react';
import { MissionEvent } from '../../types/survey';

interface MissionTimelineProps {
  events: MissionEvent[];
}

export const MissionTimeline: React.FC<MissionTimelineProps> = ({ events }) => {
  return (
    <div className="white-panel p-4 shadow-sm">
      <div className="flex items-center justify-between border-b border-slate-100 pb-2.5 mb-3">
        <div className="flex items-center gap-2">
          <Clock className="w-4 h-4 text-sky-600 animate-pulse" />
          <h3 className="text-xs font-black text-slate-900 tracking-wider uppercase font-mono">
            MISSION CHRONOLOGY & AUDIT TRAIL
          </h3>
        </div>
        <span className="text-[10px] font-mono text-sky-700 bg-sky-50 px-2.5 py-0.5 rounded-full border border-sky-200 font-bold">
          {events.length} Events
        </span>
      </div>

      <div className="space-y-2.5 max-h-[460px] overflow-y-auto pr-1">
        {events.map((evt) => {
          const isAlert = evt.severity === 'ALERT' || evt.severity === 'WARNING';
          const isSuccess = evt.severity === 'SUCCESS';

          return (
            <div
              key={evt.id}
              className={`p-3 rounded-xl border transition-all flex items-start gap-3 font-mono text-xs ${
                isAlert
                  ? 'bg-rose-50/80 border-rose-200'
                  : isSuccess
                  ? 'bg-emerald-50/80 border-emerald-200'
                  : 'bg-slate-50 border-slate-200'
              }`}
            >
              <div className={`p-1.5 rounded-lg shrink-0 mt-0.5 ${
                isAlert ? 'bg-rose-100 text-rose-600' : isSuccess ? 'bg-emerald-100 text-emerald-600' : 'bg-sky-100 text-sky-600'
              }`}>
                {isAlert ? <AlertTriangle className="w-3.5 h-3.5" /> : isSuccess ? <CheckCircle2 className="w-3.5 h-3.5" /> : <Radio className="w-3.5 h-3.5" />}
              </div>

              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between gap-2 flex-wrap">
                  <h4 className="text-xs font-black text-slate-900">
                    {evt.title}
                  </h4>
                  <span className="text-[10px] text-slate-500 font-normal">
                    {evt.timestamp} (+{evt.timeOffsetSec}s)
                  </span>
                </div>
                <p className="text-xs text-slate-600 font-sans mt-0.5">
                  {evt.description}
                </p>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
