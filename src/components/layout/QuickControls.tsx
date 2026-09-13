
import React from 'react';
import { 
  Play, 
  Pause, 
  RotateCcw, 
  RadioTower
} from 'lucide-react';
import { simulationEngine } from '../../simulation/surveySimulationEngine';

interface QuickControlsProps {
  isRunning: boolean;
  speed: number;
  progress: number;
  onTogglePlay: () => void;
  onReset: () => void;
  onSpeedChange: (speed: number) => void;
  onProgressSeek: (progress: number) => void;
}

export const QuickControls: React.FC<QuickControlsProps> = ({
  isRunning,
  speed,
  progress,
  onTogglePlay,
  onReset,
  onSpeedChange,
  onProgressSeek
}) => {
  return (
    <div className="white-panel p-2.5 flex flex-wrap items-center justify-between gap-4">
      {/* Play/Pause & Speed */}
      <div className="flex items-center gap-2">
        <button
          onClick={onTogglePlay}
          className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-bold font-mono tracking-wide uppercase transition-colors shadow-sm ${
            isRunning
              ? 'bg-amber-500 hover:bg-amber-600 text-white'
              : 'bg-sky-600 hover:bg-sky-700 text-white'
          }`}
        >
          {isRunning ? <Pause className="w-3.5 h-3.5 fill-current" /> : <Play className="w-3.5 h-3.5 fill-current" />}
          <span>{isRunning ? 'Pause' : 'Start Track'}</span>
        </button>

        <button
          onClick={onReset}
          title="Restart Mission from Start"
          className="p-1.5 rounded-lg bg-slate-50 hover:bg-slate-100 border border-slate-200 text-slate-600 shadow-sm transition-colors"
        >
          <RotateCcw className="w-3.5 h-3.5" />
        </button>

        {/* Speed multipliers */}
        <div className="flex items-center bg-slate-100 rounded-lg p-0.5 border border-slate-200">
          {[1, 2, 5].map((s) => (
            <button
              key={s}
              onClick={() => onSpeedChange(s)}
              className={`px-2 py-0.5 text-xs font-mono font-bold rounded-md transition-all ${
                speed === s
                  ? 'bg-white text-sky-700 shadow-sm'
                  : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              {s}x
            </button>
          ))}
        </div>
      </div>

      {/* Progress Track */}
      <div className="flex-1 min-w-[200px] flex items-center gap-3">
        <span className="text-[11px] font-mono text-slate-400 font-bold">0%</span>
        <div className="relative flex-1">
          <input
            type="range"
            min="0"
            max="1"
            step="0.005"
            value={progress}
            onChange={(e) => onProgressSeek(parseFloat(e.target.value))}
            className="w-full h-1.5 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-sky-600"
          />
        </div>
        <span className="text-[11px] font-mono text-sky-700 font-bold">
          {Math.round(progress * 100)}%
        </span>
      </div>

      {/* Manual Ping */}
      <button
        onClick={() => simulationEngine.triggerManualPing()}
        className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-50 hover:bg-slate-100 border border-slate-200 text-sky-700 text-xs font-mono font-bold shadow-sm transition-colors"
      >
        <RadioTower className="w-3.5 h-3.5 text-sky-600" />
        <span>PING SONAR</span>
      </button>
    </div>
  );
};
