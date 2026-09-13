
import React from 'react';
import { 
  Globe, 
  Radio, 
  Waves, 
  Scan, 
  Map as MapIcon, 
  ShieldAlert, 
  FileText 
} from 'lucide-react';
import { ActiveView } from '../../types/survey';

interface MissionNavProps {
  activeView: ActiveView;
  onSelectView: (view: ActiveView) => void;
  anomalyCount: number;
  hasUnresolvedAlert: boolean;
}

export const MissionNav: React.FC<MissionNavProps> = ({
  activeView,
  onSelectView,
  anomalyCount,
  hasUnresolvedAlert
}) => {
  const navItems: { id: ActiveView; label: string; icon: any; badge?: number | string; alert?: boolean }[] = [
    { id: 'GLOBAL_EARTH', label: 'Global Bathymetry', icon: Globe },
    { id: 'LIVE_SURVEY', label: 'Live Survey', icon: Radio, alert: hasUnresolvedAlert },
    { id: 'UNDERWATER_3D', label: 'AUV Operating View', icon: Waves },
    { id: 'SONAR_STREAM', label: 'Side-Scan Sonar', icon: Scan },
    { id: 'SURVEY_MAP', label: 'Hydrographic Chart', icon: MapIcon, badge: anomalyCount > 0 ? anomalyCount : undefined },
    { id: 'SAFETY_ECOLOGY', label: 'Safety & Ecology', icon: ShieldAlert, alert: hasUnresolvedAlert },
    { id: 'REPORTS', label: 'Mission Reports', icon: FileText }
  ];

  return (
    <nav className="white-panel p-1.5 flex items-center justify-between gap-1.5 overflow-x-auto">
      {navItems.map((item) => {
        const Icon = item.icon;
        const isActive = activeView === item.id;
        return (
          <button
            key={item.id}
            onClick={() => onSelectView(item.id)}
            className={`white-nav-tab ${isActive ? 'white-nav-tab-active' : 'white-nav-tab-inactive'}`}
          >
            <Icon className={`w-3.5 h-3.5 ${isActive ? 'text-sky-600' : 'text-slate-500'}`} />
            <span>{item.label}</span>

            {item.badge !== undefined && (
              <span className={`px-1.5 py-0.2 text-[10px] font-mono font-bold rounded-full ${
                isActive ? 'bg-sky-200 text-sky-800' : 'bg-slate-100 text-slate-600'
              }`}>
                {item.badge}
              </span>
            )}

            {item.alert && (
              <span className="flex h-2 w-2 relative">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-red-500"></span>
              </span>
            )}
          </button>
        );
      })}
    </nav>
  );
};
