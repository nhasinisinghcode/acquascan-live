import React, { useState } from 'react';
import { 
  FileText, 
  Download, 
  X
} from 'lucide-react';
import { AUVTelemetry, MissionScenario, AnomalyItem } from '../../types/survey';
import { formatCoordinatesDMS, formatConfidence, formatTimeElapsed } from '../../utils/formatters';

interface ReportsModalProps {
  telemetry: AUVTelemetry;
  scenario: MissionScenario;
  detectedAnomalies: AnomalyItem[];
  isOpen: boolean;
  onClose: () => void;
}

export const ReportsModal: React.FC<ReportsModalProps> = ({
  telemetry,
  scenario,
  detectedAnomalies,
  isOpen,
  onClose
}) => {
  const [downloadSuccess, setDownloadSuccess] = useState<string | null>(null);

  if (!isOpen) return null;

  const downloadCSV = () => {
    const headers = ['Anomaly_ID', 'Classification', 'Category', 'Confidence_Pct', 'Latitude', 'Longitude', 'Depth_M', 'Length_M', 'Width_M', 'Marine_Risk', 'Diver_Safety', 'Operator_Decision', 'Timestamp'];
    const rows = detectedAnomalies.map(a => [
      a.id,
      '"' + a.label + '"',
      a.category,
      Math.round(a.confidence * 100),
      a.coordinates.lat,
      a.coordinates.lon,
      a.depthMeters,
      a.dimensions.lengthM,
      a.dimensions.widthM,
      a.marineRisk.overallRisk,
      a.diverSafety.safetyStatus,
      a.operatorDecision,
      '"' + a.detectionTimestamp + '"'
    ]);

    const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows.map(r => r.join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', 'AquaScan_Survey_Report_' + scenario.code + '_' + Date.now() + '.csv');
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    setDownloadSuccess('CSV Export Completed');
    setTimeout(() => setDownloadSuccess(null), 2500);
  };

  const downloadJSON = () => {
    const reportPayload = {
      platform: 'AquaScan Live v2.4 (Simulated Hydrographic Intelligence Platform)',
      generatedAt: new Date().toISOString(),
      scenario: {
        id: scenario.id,
        name: scenario.name,
        code: scenario.code,
        region: scenario.regionName,
        coordinates: scenario.coordinatesString
      },
      missionSummary: {
        distanceSurveyedKm: telemetry.distanceSurveyedKm,
        areaCoveredKm2: telemetry.areaCoveredKm2,
        elapsedSeconds: telemetry.missionElapsedSeconds,
        totalPings: telemetry.pingCount,
        batteryPercent: telemetry.batteryPercent
      },
      anomalies: detectedAnomalies
    };

    const dataStr = 'data:text/json;charset=utf-8,' + encodeURIComponent(JSON.stringify(reportPayload, null, 2));
    const link = document.createElement('a');
    link.setAttribute('href', dataStr);
    link.setAttribute('download', 'AquaScan_Mission_Payload_' + scenario.code + '.json');
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    setDownloadSuccess('JSON Export Completed');
    setTimeout(() => setDownloadSuccess(null), 2500);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm animate-fade-in font-mono">
      <div className="relative w-full max-w-4xl max-h-[90vh] bg-white border border-slate-200 rounded-2xl p-6 shadow-2xl text-slate-900 flex flex-col overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-100 pb-3 mb-4">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-sky-50 text-sky-700 border border-sky-200">
              <FileText className="w-5 h-5" />
            </div>
            <div>
              <span className="text-[10px] text-slate-500 uppercase tracking-wider block font-bold">
                HYDROGRAPHIC AUDIT & MISSION INVENTORY
              </span>
              <h2 className="text-lg font-black text-slate-900">
                Survey Intelligence Report ({scenario.code})
              </h2>
            </div>
          </div>

          <button onClick={onClose} className="p-1.5 rounded-lg hover:bg-slate-100 text-slate-400 hover:text-slate-900">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto pr-1 space-y-4 text-xs">
          <div className="bg-slate-50 p-4 rounded-xl border border-slate-200">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 pb-2 mb-3">
              <div>
                <h3 className="text-sm font-bold text-slate-900">{scenario.name}</h3>
                <p className="text-xs text-slate-500">{scenario.regionName}</p>
              </div>
              <span className="px-2.5 py-0.5 text-[10px] rounded-full bg-emerald-100 text-emerald-800 border border-emerald-200 font-bold">
                STATUS: AUDITED / LOGGED
              </span>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
              <div>
                <span className="text-slate-500 text-[10px] block">DISTANCE SURVEYED</span>
                <strong className="text-slate-900 text-sm">{telemetry.distanceSurveyedKm} km</strong>
              </div>
              <div>
                <span className="text-slate-500 text-[10px] block">SEABED SWATH AREA</span>
                <strong className="text-slate-900 text-sm">{telemetry.areaCoveredKm2} km²</strong>
              </div>
              <div>
                <span className="text-slate-500 text-[10px] block">TOTAL SONAR PINGS</span>
                <strong className="text-slate-900 text-sm">{telemetry.pingCount}</strong>
              </div>
              <div>
                <span className="text-slate-500 text-[10px] block">MISSION ELAPSED</span>
                <strong className="text-slate-900 text-sm">{formatTimeElapsed(telemetry.missionElapsedSeconds)}</strong>
              </div>
            </div>
          </div>

          <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm">
            <h4 className="text-xs font-bold text-sky-800 uppercase mb-3">
              ACOUSTIC ANOMALY INVENTORY ({detectedAnomalies.length} Records)
            </h4>

            {detectedAnomalies.length === 0 ? (
              <p className="text-xs text-slate-500 text-center py-4">
                No artificial hazards flagged during this survey track.
              </p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="border-b border-slate-200 text-slate-500 text-[10px] uppercase">
                      <th className="py-2">ID</th>
                      <th className="py-2">Classification</th>
                      <th className="py-2">Confidence</th>
                      <th className="py-2">Depth</th>
                      <th className="py-2">Marine Risk</th>
                      <th className="py-2">Diver Safety</th>
                      <th className="py-2">Operator Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {detectedAnomalies.map((a) => (
                      <tr key={a.id} className="hover:bg-slate-50">
                        <td className="py-2 font-black text-slate-900">{a.id}</td>
                        <td className="py-2 text-slate-700">{a.label}</td>
                        <td className="py-2 text-emerald-700 font-bold">{formatConfidence(a.confidence)}</td>
                        <td className="py-2 text-slate-900">{a.depthMeters}m</td>
                        <td className="py-2">
                          <span className={`px-1.5 py-0.5 rounded text-[10px] ${
                            a.marineRisk.overallRisk === 'CRITICAL' ? 'bg-rose-100 text-rose-800' : 'bg-amber-100 text-amber-800'
                          }`}>
                            {a.marineRisk.overallRisk}
                          </span>
                        </td>
                        <td className="py-2">
                          <span className={`px-1.5 py-0.5 rounded text-[10px] ${
                            a.diverSafety.safetyStatus === 'SAFE_TO_DIVE' ? 'bg-emerald-100 text-emerald-800' : 'bg-rose-100 text-rose-800'
                          }`}>
                            {a.diverSafety.safetyStatus.replace(/_/g, ' ')}
                          </span>
                        </td>
                        <td className="py-2 text-sky-700 font-bold">{a.operatorDecision.replace(/_/g, ' ')}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4 mt-3">
          <div className="text-xs text-emerald-700 font-bold">
            {downloadSuccess && <span>✓ {downloadSuccess}</span>}
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={downloadCSV}
              className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-white hover:bg-slate-50 border border-slate-200 text-slate-800 font-bold text-xs shadow-sm transition-colors"
            >
              <Download className="w-4 h-4 text-sky-600" />
              <span>Export CSV (GIS)</span>
            </button>

            <button
              onClick={downloadJSON}
              className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-sky-600 hover:bg-sky-700 text-white font-bold text-xs shadow-sm transition-colors"
            >
              <Download className="w-4 h-4 text-white" />
              <span>Export JSON Payload</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
