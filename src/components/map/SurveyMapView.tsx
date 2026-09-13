
import React, { useState } from 'react';
import { 
  Map as MapIcon, 
  ChevronRight
} from 'lucide-react';
import { AUVTelemetry, MissionScenario, AnomalyItem } from '../../types/survey';
import { formatCoordinatesDMS, formatConfidence } from '../../utils/formatters';

interface SurveyMapViewProps {
  telemetry: AUVTelemetry;
  scenario: MissionScenario;
  detectedAnomalies: AnomalyItem[];
  onSelectAnomaly: (anomaly: AnomalyItem) => void;
}

export const SurveyMapView: React.FC<SurveyMapViewProps> = ({
  telemetry,
  scenario,
  detectedAnomalies,
  onSelectAnomaly
}) => {
  const [selectedPin, setSelectedPin] = useState<AnomalyItem | null>(null);

  const lats = scenario.waypoints.map(w => w.lat);
  const lons = scenario.waypoints.map(w => w.lon);
  const minLat = Math.min(...lats) - 0.003;
  const maxLat = Math.max(...lats) + 0.003;
  const minLon = Math.min(...lons) - 0.003;
  const maxLon = Math.max(...lons) + 0.003;

  const toSvgX = (lon: number) => 60 + ((lon - minLon) / (maxLon - minLon)) * 680;
  const toSvgY = (lat: number) => 420 - ((lat - minLat) / (maxLat - minLat)) * 360;

  const auvX = toSvgX(telemetry.lon);
  const auvY = toSvgY(telemetry.lat);

  const pathD = scenario.waypoints
    .map((wp, i) => `${i === 0 ? 'M' : 'L'} ${toSvgX(wp.lon)} ${toSvgY(wp.lat)}`)
    .join(' ');

  return (
    <div className="white-panel relative w-full h-[580px] overflow-hidden flex flex-col shadow-sm">
      {/* Header */}
      <div className="white-panel-header">
        <div className="flex items-center gap-2">
          <MapIcon className="w-4 h-4 text-sky-600" />
          <span>Hydrographic Survey Bathymetry Chart</span>
        </div>
        <div className="flex items-center gap-2 font-mono text-xs">
          <span>Grid: <strong className="text-slate-900">{scenario.regionName}</strong></span>
          <span className="text-slate-300">|</span>
          <span className="text-emerald-700 font-bold">RTK DGPS FIXED (±0.02m)</span>
        </div>
      </div>

      {/* SVG Canvas with Clean Ocean Bathymetry Styling */}
      <div className="flex-1 relative bg-gradient-to-br from-sky-50 via-blue-50 to-cyan-50">
        <svg className="w-full h-full" viewBox="0 0 800 480">
          {/* Depth Contours */}
          {[1, 2, 3, 4, 5].map((c) => (
            <path
              key={c}
              d={`M 0 ${c * 90} Q 200 ${c * 90 - 30} 400 ${c * 90 + 20} T 800 ${c * 90}`}
              fill="none"
              stroke="rgba(2, 132, 199, 0.2)"
              strokeWidth="1.5"
              strokeDasharray="4 6"
            />
          ))}

          {/* Grid lines */}
          {Array.from({ length: 9 }).map((_, i) => (
            <line
              key={`v-${i}`}
              x1={i * 100}
              y1={0}
              x2={i * 100}
              y2={480}
              stroke="rgba(2, 132, 199, 0.1)"
              strokeWidth="1"
            />
          ))}
          {Array.from({ length: 6 }).map((_, i) => (
            <line
              key={`h-${i}`}
              x1={0}
              y1={i * 80}
              x2={800}
              y2={i * 80}
              stroke="rgba(2, 132, 199, 0.1)"
              strokeWidth="1"
            />
          ))}

          {/* Survey Swath Ribbon */}
          <path
            d={pathD}
            fill="none"
            stroke="rgba(14, 165, 233, 0.25)"
            strokeWidth="34"
            strokeLinecap="round"
          />

          {/* Centerline Track */}
          <path
            d={pathD}
            fill="none"
            stroke="#0284c7"
            strokeWidth="3"
            strokeDasharray="6 6"
          />

          {/* Waypoints */}
          {scenario.waypoints.map((wp, idx) => {
            const x = toSvgX(wp.lon);
            const y = toSvgY(wp.lat);
            const isAnomaly = !!wp.anomaly;

            return (
              <g key={idx} className="cursor-pointer" onClick={() => wp.anomaly && setSelectedPin(wp.anomaly)}>
                <circle
                  cx={x}
                  cy={y}
                  r={isAnomaly ? 10 : 6}
                  fill={isAnomaly ? '#ef4444' : '#10b981'}
                  stroke="#ffffff"
                  strokeWidth="2.5"
                />
                <text
                  x={x + 14}
                  y={y + 4}
                  fill="#0f172a"
                  fontSize="10"
                  fontFamily="JetBrains Mono"
                  fontWeight="bold"
                >
                  {wp.title.split(' ')[0]}
                </text>
              </g>
            );
          })}

          {/* AUV Vehicle */}
          <g transform={`translate(${auvX}, ${auvY}) rotate(${telemetry.headingDeg})`}>
            <circle cx="0" cy="0" r="22" fill="none" stroke="#0ea5e9" strokeWidth="1.5" opacity="0.7">
              <animate attributeName="r" values="6;26" dur="1.8s" repeatCount="indefinite" />
              <animate attributeName="opacity" values="0.9;0" dur="1.8s" repeatCount="indefinite" />
            </circle>

            <polygon
              points="0,-15 9,12 -9,12"
              fill="#f59e0b"
              stroke="#0f172a"
              strokeWidth="2"
            />
          </g>
        </svg>

        {/* Selected Anomaly Popover */}
        {selectedPin && (
          <div className="absolute bottom-4 right-4 z-20 bg-white border border-slate-200 p-4 rounded-xl max-w-sm font-mono text-xs text-slate-900 shadow-xl">
            <div className="flex items-center justify-between border-b border-slate-100 pb-2 mb-2">
              <span className="text-[10px] font-bold text-rose-600 uppercase">
                {selectedPin.category} ANOMALY
              </span>
              <button onClick={() => setSelectedPin(null)} className="text-slate-400 hover:text-slate-900">
                Close
              </button>
            </div>

            <h4 className="text-sm font-black text-slate-900 mb-1">{selectedPin.label}</h4>
            <p className="text-xs text-slate-600 mb-2 font-sans">{selectedPin.description}</p>

            <div className="grid grid-cols-2 gap-2 pt-2 border-t border-slate-100 text-[11px] mb-3">
              <div>
                <span className="text-slate-500 block">CONFIDENCE</span>
                <strong className="text-emerald-700 font-bold">{formatConfidence(selectedPin.confidence)}</strong>
              </div>
              <div>
                <span className="text-slate-500 block">DEPTH</span>
                <strong className="text-slate-900 font-bold">{selectedPin.depthMeters}m</strong>
              </div>
            </div>

            <button
              onClick={() => onSelectAnomaly(selectedPin)}
              className="w-full py-2 rounded-lg bg-sky-600 hover:bg-sky-700 text-white font-bold text-xs uppercase shadow-sm"
            >
              Inspect Anomaly Data
            </button>
          </div>
        )}
      </div>

      {/* Legend Footer */}
      <div className="p-3 bg-white border-t border-slate-200 flex flex-wrap items-center justify-between gap-4 font-mono text-xs text-slate-700">
        <div className="flex items-center gap-4">
          <span className="flex items-center gap-1.5">
            <span className="h-3 w-3 rounded-full bg-emerald-500" />
            <span>Normal Waypoint</span>
          </span>
          <span className="flex items-center gap-1.5">
            <span className="h-3 w-3 rounded-full bg-rose-500" />
            <span>Confirmed Ghost Net</span>
          </span>
          <span className="flex items-center gap-1.5">
            <span className="h-3 w-3 rounded-sm bg-amber-500" />
            <span>AUV Vector</span>
          </span>
        </div>

        <div>
          Position: <strong className="text-slate-900">{formatCoordinatesDMS(telemetry.lat, telemetry.lon)}</strong>
        </div>
      </div>
    </div>
  );
};
