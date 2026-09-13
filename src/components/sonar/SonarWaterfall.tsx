
import React, { useEffect, useRef, useState } from 'react';
import { 
  Scan, 
  ShieldAlert, 
  Layers
} from 'lucide-react';
import { AUVTelemetry, AnomalyItem } from '../../types/survey';
import { formatConfidence } from '../../utils/formatters';

interface SonarWaterfallProps {
  telemetry: AUVTelemetry;
  activeAnomaly: AnomalyItem | null;
  onOpenDecision: () => void;
  onOpenReview: () => void;
}

export const SonarWaterfall: React.FC<SonarWaterfallProps> = ({
  telemetry,
  activeAnomaly,
  onOpenDecision,
  onOpenReview
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [gain, setGain] = useState(75);
  const [rangeMeters, setRangeMeters] = useState(25);
  const [colorPalette, setColorPalette] = useState<'COPPER' | 'CYAN_OCEAN' | 'EMERALD'>('COPPER');
  const [showAiOverlays, setShowAiOverlays] = useState(true);

  const rowsRef = useRef<{ port: number[]; starboard: number[]; hasTarget: boolean; targetType?: string }[]>([]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animId: number;
    let tickCount = 0;

    const getColor = (intensity: number, palette: string): string => {
      const norm = Math.max(0, Math.min(1, intensity));
      if (palette === 'COPPER') {
        const r = Math.floor(norm * 255);
        const g = Math.floor(norm * 170 * Math.pow(norm, 0.5));
        const b = Math.floor(norm * 40);
        return `rgb(${r},${g},${b})`;
      } else if (palette === 'CYAN_OCEAN') {
        const r = Math.floor(norm * 20);
        const g = Math.floor(norm * 200);
        const b = Math.floor(norm * 240);
        return `rgb(${r},${g},${b})`;
      } else {
        const r = Math.floor(norm * 30);
        const g = Math.floor(norm * 230);
        const b = Math.floor(norm * 130);
        return `rgb(${r},${g},${b})`;
      }
    };

    const render = () => {
      animId = requestAnimationFrame(render);
      tickCount++;

      const width = canvas.width;
      const height = canvas.height;
      const halfWidth = width / 2;
      const nadirWidth = 32;

      if (tickCount % 2 === 0) {
        const binCount = 80;
        const portBins: number[] = [];
        const starBins: number[] = [];
        const hasAnomalyHere = !!activeAnomaly;

        for (let i = 0; i < binCount; i++) {
          const baseNoise = 0.15 + Math.random() * 0.25;
          const slantFalloff = Math.exp(-i / 60);

          let portVal = baseNoise * slantFalloff * (gain / 50);
          let starVal = baseNoise * slantFalloff * (gain / 50);

          portVal += Math.sin((tickCount + i) * 0.2) * 0.08;
          starVal += Math.cos((tickCount + i) * 0.2) * 0.08;

          if (hasAnomalyHere) {
            if (i >= 32 && i <= 44) {
              starVal = 0.85 + Math.random() * 0.15;
            } else if (i > 44 && i <= 58) {
              starVal = 0.02; // Acoustic shadow
            }
          }

          portBins.push(Math.max(0, Math.min(1, portVal)));
          starBins.push(Math.max(0, Math.min(1, starVal)));
        }

        rowsRef.current.unshift({
          port: portBins,
          starboard: starBins,
          hasTarget: hasAnomalyHere,
          targetType: activeAnomaly?.label
        });

        if (rowsRef.current.length > height) {
          rowsRef.current.pop();
        }
      }

      ctx.fillStyle = '#070f1e';
      ctx.fillRect(0, 0, width, height);

      const rows = rowsRef.current;
      const channelWidth = (width - nadirWidth) / 2;

      for (let y = 0; y < rows.length; y++) {
        const row = rows[y];

        // Port Channel
        const portBinWidth = channelWidth / row.port.length;
        for (let b = 0; b < row.port.length; b++) {
          ctx.fillStyle = getColor(row.port[b], colorPalette);
          const x = channelWidth - (b + 1) * portBinWidth;
          ctx.fillRect(x, y, portBinWidth + 0.5, 1.2);
        }

        // Nadir Water Column Gap
        ctx.fillStyle = '#030812';
        ctx.fillRect(channelWidth, y, nadirWidth, 1.2);

        // Starboard Channel
        const starBinWidth = channelWidth / row.starboard.length;
        for (let b = 0; b < row.starboard.length; b++) {
          ctx.fillStyle = getColor(row.starboard[b], colorPalette);
          const x = channelWidth + nadirWidth + b * starBinWidth;
          ctx.fillRect(x, y, starBinWidth + 0.5, 1.2);
        }
      }

      // Range grid lines
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.4)';
      ctx.lineWidth = 1;
      ctx.setLineDash([3, 3]);

      for (let r = 5; r <= rangeMeters; r += 5) {
        const portX = channelWidth * (1 - r / rangeMeters);
        const starX = channelWidth + nadirWidth + channelWidth * (r / rangeMeters);

        ctx.beginPath();
        ctx.moveTo(portX, 0);
        ctx.lineTo(portX, height);
        ctx.stroke();

        ctx.beginPath();
        ctx.moveTo(starX, 0);
        ctx.lineTo(starX, height);
        ctx.stroke();

        ctx.fillStyle = 'rgba(255, 255, 255, 0.85)';
        ctx.font = '10px JetBrains Mono';
        ctx.fillText(`${r}m`, portX + 2, 14);
        ctx.fillText(`${r}m`, starX + 2, 14);
      }

      ctx.setLineDash([]);
      ctx.strokeStyle = 'rgba(14, 165, 233, 0.9)';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(halfWidth, 0);
      ctx.lineTo(halfWidth, height);
      ctx.stroke();

      // AI Bounding Box Overlay
      if (showAiOverlays && activeAnomaly && rows.length > 30) {
        const isConfirmed = activeAnomaly.confirmationState === 'CONFIRMED';
        const isArtificial = activeAnomaly.category === 'ARTIFICIAL';
        const boxColor = isArtificial ? (isConfirmed ? '#ef4444' : '#f59e0b') : '#10b981';

        const targetX = channelWidth + nadirWidth + channelWidth * 0.42;
        const targetY = 40;
        const targetW = 105;
        const targetH = 85;

        ctx.strokeStyle = boxColor;
        ctx.lineWidth = 2.5;
        ctx.strokeRect(targetX, targetY, targetW, targetH);

        ctx.fillStyle = isArtificial ? 'rgba(239, 68, 68, 0.2)' : 'rgba(16, 185, 129, 0.2)';
        ctx.fillRect(targetX, targetY, targetW, targetH);

        // Header tag
        ctx.fillStyle = boxColor;
        ctx.fillRect(targetX, targetY - 20, targetW + 35, 20);
        ctx.fillStyle = '#ffffff';
        ctx.font = 'bold 10px JetBrains Mono';
        ctx.fillText(
          `${isArtificial ? 'ARTIFICIAL' : 'NATURAL'}: ${activeAnomaly.label.slice(0, 12)} [${formatConfidence(activeAnomaly.confidence)}]`,
          targetX + 4,
          targetY - 6
        );
      }
    };

    render();

    return () => {
      cancelAnimationFrame(animId);
    };
  }, [gain, rangeMeters, colorPalette, showAiOverlays, activeAnomaly]);

  return (
    <div className="white-panel relative w-full h-[540px] overflow-hidden flex flex-col shadow-sm">
      {/* Panel Header */}
      <div className="white-panel-header">
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-1.5 text-sky-700">
            <Scan className="w-4 h-4" />
            <span>Dual-Frequency Side-Scan Sonar (450 kHz CHIRP)</span>
          </div>
          <span className="text-slate-300">|</span>
          <span className="text-slate-600 font-mono text-xs">Pings: <strong className="text-slate-900">{telemetry.pingCount}</strong></span>
        </div>

        <div className="flex items-center gap-2">
          {/* Palette Selector */}
          <div className="flex items-center bg-slate-100 rounded-lg p-0.5 border border-slate-200 text-[11px] font-mono">
            {(['COPPER', 'CYAN_OCEAN', 'EMERALD'] as const).map((pal) => (
              <button
                key={pal}
                onClick={() => setColorPalette(pal)}
                className={`px-2.5 py-0.5 rounded-md font-bold transition-all ${
                  colorPalette === pal
                    ? 'bg-white text-sky-700 shadow-sm'
                    : 'text-slate-500 hover:text-slate-800'
                }`}
              >
                {pal === 'COPPER' ? 'Copper' : pal === 'CYAN_OCEAN' ? 'Cyan' : 'Emerald'}
              </button>
            ))}
          </div>

          <button
            onClick={() => setShowAiOverlays(!showAiOverlays)}
            className={`px-2.5 py-1 rounded-lg text-[11px] font-mono font-bold border transition-colors shadow-sm ${
              showAiOverlays
                ? 'bg-sky-50 text-sky-700 border-sky-200'
                : 'bg-white text-slate-500 border-slate-200'
            }`}
          >
            AI Annotations: {showAiOverlays ? 'ON' : 'OFF'}
          </button>
        </div>
      </div>

      {/* Channel Header */}
      <div className="flex items-center justify-between px-6 py-1.5 bg-slate-50 text-[10px] font-mono text-slate-600 border-b border-slate-200">
        <span>PORT TRANSDUCER (CH-1)</span>
        <span className="text-sky-700 font-bold">NADIR WATER COLUMN ALTITUDE: {telemetry.altitude}m</span>
        <span>STARBOARD TRANSDUCER (CH-2)</span>
      </div>

      {/* Canvas */}
      <div className="flex-1 relative bg-slate-950">
        <canvas
          ref={canvasRef}
          width={900}
          height={430}
          className="w-full h-full block"
        />

        {/* Anomaly Callout */}
        {activeAnomaly && (
          <div className="absolute top-4 right-4 bg-white/95 border border-rose-300 p-3.5 rounded-xl max-w-xs text-xs font-mono shadow-xl">
            <div className="flex items-center gap-1.5 text-rose-600 font-bold mb-1">
              <ShieldAlert className="w-4 h-4" />
              <span>{activeAnomaly.category === 'ARTIFICIAL' ? 'ARTIFICIAL HAZARD' : 'NATURAL FORMATION'}</span>
            </div>
            <div className="text-sm font-black text-slate-900 mb-0.5">{activeAnomaly.label}</div>
            <div className="text-[11px] text-emerald-700 font-bold mb-2">
              Confidence: {formatConfidence(activeAnomaly.confidence)}
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={onOpenReview}
                className="px-2.5 py-1 rounded bg-slate-100 hover:bg-slate-200 text-slate-700 text-[11px] font-bold border border-slate-200"
              >
                Review Pings
              </button>
              <button
                onClick={onOpenDecision}
                className="px-3 py-1 rounded bg-rose-600 hover:bg-rose-700 text-white text-[11px] font-bold shadow-sm"
              >
                Operator Action
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Footer Controls */}
      <div className="flex flex-wrap items-center justify-between gap-4 px-4 py-2 bg-white border-t border-slate-200 font-mono text-xs text-slate-700">
        <div className="flex items-center gap-3">
          <span className="text-slate-500">TVG Gain:</span>
          <input
            type="range"
            min="20"
            max="100"
            value={gain}
            onChange={(e) => setGain(parseInt(e.target.value))}
            className="w-28 h-1.5 bg-slate-200 rounded appearance-none cursor-pointer accent-sky-600"
          />
          <span className="text-slate-900 font-bold">{gain}%</span>
        </div>

        <div className="flex items-center gap-3">
          <span className="text-slate-500">Slant Range Scale:</span>
          <input
            type="range"
            min="10"
            max="50"
            step="5"
            value={rangeMeters}
            onChange={(e) => setRangeMeters(parseInt(e.target.value))}
            className="w-28 h-1.5 bg-slate-200 rounded appearance-none cursor-pointer accent-sky-600"
          />
          <span className="text-slate-900 font-bold">±{rangeMeters}m</span>
        </div>
      </div>
    </div>
  );
};
