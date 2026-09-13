
import React from 'react';
import { 
  Compass, 
  Waves, 
  Activity, 
  BatteryCharging, 
  Volume2, 
  VolumeX, 
  HelpCircle,
  Radio,
  ChevronDown
} from 'lucide-react';
import { AUVTelemetry, MissionScenario } from '../../types/survey';
import { MISSION_SCENARIOS } from '../../simulation/missionScenarios';
import { soundEffects } from '../../utils/audioSynth';
import { formatCoordinatesDMS } from '../../utils/formatters';

interface HeaderHUDProps {
  telemetry: AUVTelemetry;
  currentScenario: MissionScenario;
  onSelectScenario: (scenario: MissionScenario) => void;
  onOpenInfo: () => void;
}

export const HeaderHUD: React.FC<HeaderHUDProps> = ({
  telemetry,
  currentScenario,
  onSelectScenario,
  onOpenInfo
}) => {
  const [audioMuted, setAudioMuted] = React.useState(false);

  const toggleAudio = () => {
    soundEffects.enabled = audioMuted;
    setAudioMuted(!audioMuted);
  };

  return (
    <header className="white-panel p-3.5 flex flex-wrap items-center justify-between gap-4">
      {/* Title & Brand */}
      <div className="flex items-center gap-3">
        <div className="flex items-center justify-center w-10 h-10 rounded-lg bg-sky-600 text-white font-bold shadow-sm">
          <Radio className="w-5 h-5 animate-pulse" />
        </div>

        <div>
          <div className="flex items-center gap-2.5">
            <h1 className="text-lg font-black text-slate-900 tracking-tight">
              AquaScan Live
            </h1>
            <span className="px-2.5 py-0.5 text-[10px] font-mono font-bold rounded-full bg-sky-50 text-sky-700 border border-sky-200">
              ● LIVE SIMULATION
            </span>
          </div>
          <p className="text-xs text-slate-500 font-medium">
            Real-Time Underwater Survey Intelligence
          </p>
        </div>
      </div>

      {/* Mission Selector */}
      <div className="flex items-center gap-2 bg-slate-50 border border-slate-200 rounded-lg px-3 py-1.5">
        <div className="text-xs">
          <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block font-mono">
            Mission Grid
          </span>
          <div className="relative flex items-center">
            <select 
              className="bg-transparent text-slate-800 font-bold text-xs focus:outline-none cursor-pointer pr-5 appearance-none"
              value={currentScenario.id}
              onChange={(e) => {
                const sc = MISSION_SCENARIOS.find(s => s.id === e.target.value);
                if (sc) onSelectScenario(sc);
              }}
            >
              {MISSION_SCENARIOS.map(s => (
                <option key={s.id} value={s.id} className="text-slate-900 font-medium">
                  {s.name}
                </option>
              ))}
            </select>
            <ChevronDown className="w-3.5 h-3.5 text-slate-500 absolute right-0 pointer-events-none" />
          </div>
        </div>
      </div>

      {/* Clean Inline Sensor Telemetry */}
      <div className="flex items-center gap-2 lg:gap-3 font-mono text-xs text-slate-700 overflow-x-auto py-1">
        <div className="flex items-center gap-1.5 white-data-badge">
          <Compass className="w-3.5 h-3.5 text-sky-600" />
          <span className="text-slate-900 font-bold">{formatCoordinatesDMS(telemetry.lat, telemetry.lon)}</span>
        </div>

        <div className="flex items-center gap-1.5 white-data-badge">
          <Waves className="w-3.5 h-3.5 text-cyan-600" />
          <span>Depth: <strong className="text-slate-900">{telemetry.depth.toFixed(1)}m</strong></span>
        </div>

        <div className="flex items-center gap-1.5 white-data-badge">
          <Activity className="w-3.5 h-3.5 text-emerald-600" />
          <span>Speed: <strong className="text-slate-900">{telemetry.speedKnots} kn</strong></span>
        </div>

        <div className="flex items-center gap-1.5 white-data-badge">
          <BatteryCharging className="w-3.5 h-3.5 text-emerald-600" />
          <span>Bat: <strong className="text-emerald-700">{telemetry.batteryPercent}%</strong></span>
        </div>
      </div>

      {/* Controls */}
      <div className="flex items-center gap-1.5">
        <button
          onClick={toggleAudio}
          title={audioMuted ? "Unmute Acoustic Pings" : "Mute Acoustic Pings"}
          className="p-2 rounded-lg bg-slate-50 hover:bg-slate-100 border border-slate-200 text-slate-700 transition-colors shadow-sm"
        >
          {audioMuted ? <VolumeX className="w-4 h-4 text-rose-500" /> : <Volume2 className="w-4 h-4 text-sky-600" />}
        </button>

        <button
          onClick={onOpenInfo}
          title="Mission Architecture & Advisory Info"
          className="p-2 rounded-lg bg-slate-50 hover:bg-slate-100 border border-slate-200 text-slate-700 transition-colors shadow-sm"
        >
          <HelpCircle className="w-4 h-4 text-slate-600" />
        </button>
      </div>
    </header>
  );
};
