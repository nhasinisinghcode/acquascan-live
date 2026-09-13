
import React, { useState, useEffect } from 'react';
import { 
  ActiveView, 
  MissionScenario, 
  AnomalyItem, 
  AUVTelemetry,
  MissionEvent 
} from './types/survey';
import { simulationEngine } from './simulation/surveySimulationEngine';
import { HeaderHUD } from './components/layout/HeaderHUD';
import { MissionNav } from './components/layout/MissionNav';
import { QuickControls } from './components/layout/QuickControls';
import { Globe3DView } from './components/globe/Globe3DView';
import { Underwater3DScene } from './components/underwater/Underwater3DScene';
import { SonarWaterfall } from './components/sonar/SonarWaterfall';
import { SonarAcousticHUD } from './components/sonar/SonarAcousticHUD';
import { AnomalyAlertBanner } from './components/detection/AnomalyAlertBanner';
import { OperatorDecisionModal } from './components/detection/OperatorDecisionModal';
import { MultiFrameReviewModal } from './components/detection/MultiFrameReviewModal';
import { UnifiedSafetyPanel } from './components/safety/UnifiedSafetyPanel';
import { MissionTimeline } from './components/timeline/MissionTimeline';
import { SurveyMapView } from './components/map/SurveyMapView';
import { ReportsModal } from './components/reports/ReportsModal';
import { InfoModal } from './components/layout/InfoModal';

export const App: React.FC = () => {
  const [telemetry, setTelemetry] = useState<AUVTelemetry>(simulationEngine.getTelemetry());
  const [scenario, setScenario] = useState<MissionScenario>(simulationEngine.getScenario());
  const [events, setEvents] = useState<MissionEvent[]>(simulationEngine.getEvents());
  const [detectedAnomalies, setDetectedAnomalies] = useState<AnomalyItem[]>(simulationEngine.getDetectedAnomalies());
  const [activeAnomaly, setActiveAnomaly] = useState<AnomalyItem | null>(simulationEngine.getActiveAnomaly());
  const [isRunning, setIsRunning] = useState<boolean>(simulationEngine.getIsRunning());
  const [speed, setSpeed] = useState<number>(simulationEngine.getSpeed());
  const [progress, setProgress] = useState<number>(simulationEngine.getProgress());

  // Navigation
  const [activeView, setActiveView] = useState<ActiveView>('GLOBAL_EARTH');

  // Modals
  const [isDecisionOpen, setIsDecisionOpen] = useState(false);
  const [isReviewOpen, setIsReviewOpen] = useState(false);
  const [isReportsOpen, setIsReportsOpen] = useState(false);
  const [isInfoOpen, setIsInfoOpen] = useState(false);
  const [selectedAnomalyForModal, setSelectedAnomalyForModal] = useState<AnomalyItem | null>(null);

  useEffect(() => {
    const unsubscribe = simulationEngine.subscribe(() => {
      setTelemetry({ ...simulationEngine.getTelemetry() });
      setScenario(simulationEngine.getScenario());
      setEvents([...simulationEngine.getEvents()]);
      setDetectedAnomalies([...simulationEngine.getDetectedAnomalies()]);
      setActiveAnomaly(simulationEngine.getActiveAnomaly());
      setIsRunning(simulationEngine.getIsRunning());
      setSpeed(simulationEngine.getSpeed());
      setProgress(simulationEngine.getProgress());
    });
    return unsubscribe;
  }, []);

  const handleSelectScenario = (sc: MissionScenario) => {
    simulationEngine.initScenario(sc);
  };

  const handleOpenDecisionFor = (anomaly: AnomalyItem) => {
    setSelectedAnomalyForModal(anomaly);
    setIsDecisionOpen(true);
  };

  const handleOpenReviewFor = (anomaly: AnomalyItem) => {
    setSelectedAnomalyForModal(anomaly);
    setIsReviewOpen(true);
  };

  const currentModalAnomaly = selectedAnomalyForModal || activeAnomaly || detectedAnomalies[0];

  return (
    <div className="min-h-screen flex flex-col p-3 md:p-5 gap-3 max-w-[1640px] mx-auto bg-[#f8fcfe]">
      {/* 1. Header Instrument Ribbon */}
      <HeaderHUD
        telemetry={telemetry}
        currentScenario={scenario}
        onSelectScenario={handleSelectScenario}
        onOpenInfo={() => setIsInfoOpen(true)}
      />

      {/* 2. Docked Tool Ribbon Navigation */}
      <MissionNav
        activeView={activeView}
        onSelectView={(v) => {
          if (v === 'REPORTS') {
            setIsReportsOpen(true);
          } else {
            setActiveView(v);
          }
        }}
        anomalyCount={detectedAnomalies.length}
        hasUnresolvedAlert={!!activeAnomaly && activeAnomaly.operatorDecision === 'PENDING'}
      />

      {/* 3. Transport Playback Controls */}
      <QuickControls
        isRunning={isRunning}
        speed={speed}
        progress={progress}
        onTogglePlay={() => (isRunning ? simulationEngine.pause() : simulationEngine.play())}
        onReset={() => simulationEngine.reset()}
        onSpeedChange={(s) => simulationEngine.setSpeed(s)}
        onProgressSeek={(p) => simulationEngine.setProgress(p)}
      />

      {/* 4. Contextual Anomaly Alert Banner */}
      {activeAnomaly && (
        <AnomalyAlertBanner
          anomaly={activeAnomaly}
          telemetry={telemetry}
          onOpenDecision={() => handleOpenDecisionFor(activeAnomaly)}
          onOpenReview={() => handleOpenReviewFor(activeAnomaly)}
        />
      )}

      {/* 5. Main Hero Scientific Viewport */}
      <main className="flex-1 flex flex-col gap-3">
        {/* VIEW 1: GLOBAL EARTH */}
        {activeView === 'GLOBAL_EARTH' && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-3">
            <div className="lg:col-span-2">
              <Globe3DView
                telemetry={telemetry}
                scenario={scenario}
                detectedAnomalies={detectedAnomalies}
                onEnterUnderwater={() => setActiveView('UNDERWATER_3D')}
                onEnterSurveyHUD={() => setActiveView('LIVE_SURVEY')}
              />
            </div>
            <div className="flex flex-col gap-3">
              <MissionTimeline events={events} />
            </div>
          </div>
        )}

        {/* VIEW 2: LIVE SURVEY CONSOLE */}
        {activeView === 'LIVE_SURVEY' && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-3">
            <div className="lg:col-span-2 flex flex-col gap-3">
              <SonarWaterfall
                telemetry={telemetry}
                activeAnomaly={activeAnomaly}
                onOpenDecision={() => activeAnomaly && handleOpenDecisionFor(activeAnomaly)}
                onOpenReview={() => activeAnomaly && handleOpenReviewFor(activeAnomaly)}
              />
              <SonarAcousticHUD telemetry={telemetry} activeAnomaly={activeAnomaly} />
            </div>
            <div className="flex flex-col gap-3">
              <UnifiedSafetyPanel
                telemetry={telemetry}
                activeAnomaly={activeAnomaly}
                detectedAnomalies={detectedAnomalies}
                onOpenDecisionModal={() => activeAnomaly && handleOpenDecisionFor(activeAnomaly)}
              />
              <MissionTimeline events={events} />
            </div>
          </div>
        )}

        {/* VIEW 3: UNDERWATER 3D ENVIRONMENT */}
        {activeView === 'UNDERWATER_3D' && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-3">
            <div className="lg:col-span-2 flex flex-col gap-3">
              <Underwater3DScene
                telemetry={telemetry}
                scenario={scenario}
                activeAnomaly={activeAnomaly}
                onOpenDecisionModal={() => activeAnomaly && handleOpenDecisionFor(activeAnomaly)}
              />
              <SonarAcousticHUD telemetry={telemetry} activeAnomaly={activeAnomaly} />
            </div>
            <div className="flex flex-col gap-3">
              <UnifiedSafetyPanel
                telemetry={telemetry}
                activeAnomaly={activeAnomaly}
                detectedAnomalies={detectedAnomalies}
                onOpenDecisionModal={() => activeAnomaly && handleOpenDecisionFor(activeAnomaly)}
              />
              <MissionTimeline events={events} />
            </div>
          </div>
        )}

        {/* VIEW 4: SONAR STREAM */}
        {activeView === 'SONAR_STREAM' && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-3">
            <div className="lg:col-span-2 flex flex-col gap-3">
              <SonarWaterfall
                telemetry={telemetry}
                activeAnomaly={activeAnomaly}
                onOpenDecision={() => activeAnomaly && handleOpenDecisionFor(activeAnomaly)}
                onOpenReview={() => activeAnomaly && handleOpenReviewFor(activeAnomaly)}
              />
              <SonarAcousticHUD telemetry={telemetry} activeAnomaly={activeAnomaly} />
            </div>
            <div className="flex flex-col gap-3">
              <UnifiedSafetyPanel
                telemetry={telemetry}
                activeAnomaly={activeAnomaly}
                detectedAnomalies={detectedAnomalies}
                onOpenDecisionModal={() => activeAnomaly && handleOpenDecisionFor(activeAnomaly)}
              />
            </div>
          </div>
        )}

        {/* VIEW 5: SURVEY MAP */}
        {activeView === 'SURVEY_MAP' && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-3">
            <div className="lg:col-span-2">
              <SurveyMapView
                telemetry={telemetry}
                scenario={scenario}
                detectedAnomalies={detectedAnomalies}
                onSelectAnomaly={(a) => handleOpenDecisionFor(a)}
              />
            </div>
            <div className="flex flex-col gap-3">
              <MissionTimeline events={events} />
            </div>
          </div>
        )}

        {/* VIEW 6: SAFETY & ECOLOGY */}
        {activeView === 'SAFETY_ECOLOGY' && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-3">
            <div className="lg:col-span-2">
              <UnifiedSafetyPanel
                telemetry={telemetry}
                activeAnomaly={activeAnomaly}
                detectedAnomalies={detectedAnomalies}
                onOpenDecisionModal={() => activeAnomaly && handleOpenDecisionFor(activeAnomaly)}
              />
            </div>
            <div className="flex flex-col gap-3">
              <MissionTimeline events={events} />
            </div>
          </div>
        )}
      </main>

      {/* Action Modals */}
      {currentModalAnomaly && (
        <OperatorDecisionModal
          anomaly={currentModalAnomaly}
          isOpen={isDecisionOpen}
          onClose={() => setIsDecisionOpen(false)}
        />
      )}

      {currentModalAnomaly && (
        <MultiFrameReviewModal
          anomaly={currentModalAnomaly}
          isOpen={isReviewOpen}
          onClose={() => setIsReviewOpen(false)}
        />
      )}

      <ReportsModal
        telemetry={telemetry}
        scenario={scenario}
        detectedAnomalies={detectedAnomalies}
        isOpen={isReportsOpen}
        onClose={() => setIsReportsOpen(false)}
      />

      <InfoModal
        isOpen={isInfoOpen}
        onClose={() => setIsInfoOpen(false)}
      />
    </div>
  );
};
