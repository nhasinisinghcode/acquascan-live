
import { AUVTelemetry, MissionScenario, MissionEvent, AnomalyItem, SonarFrame } from '../types/survey';
import { MISSION_SCENARIOS } from './missionScenarios';
import { temporalValidator } from '../ai/temporalValidator';
import { soundEffects } from '../utils/audioSynth';

export type SimulationListener = () => void;

export class SurveySimulationEngine {
  private scenario: MissionScenario = MISSION_SCENARIOS[0];
  private isRunning: boolean = true;
  private speedMultiplier: number = 1;
  private elapsedSeconds: number = 0;
  private progress: number = 0; // 0 to 1
  private currentWaypointIdx: number = 0;
  
  private telemetry: AUVTelemetry;
  private missionEvents: MissionEvent[] = [];
  private detectedAnomalies: AnomalyItem[] = [];
  private activeAnomaly: AnomalyItem | null = null;
  private listeners: Set<SimulationListener> = new Set();
  private intervalId: any = null;

  constructor() {
    this.telemetry = this.createInitialTelemetry();
    this.initScenario(MISSION_SCENARIOS[0]);
    this.startLoop();
  }

  private createInitialTelemetry(): AUVTelemetry {
    return {
      lat: 56.482,
      lon: 3.214,
      depth: 42.6,
      altitude: 4.8,
      speedKnots: 2.8,
      headingDeg: 54,
      batteryPercent: 94,
      waterTempCelsius: 8.6,
      salinityPsu: 34.8,
      turbidityNtu: 1.2,
      acousticSnrDb: 28.5,
      pingCount: 1420,
      distanceSurveyedKm: 0.12,
      areaCoveredKm2: 0.04,
      missionElapsedSeconds: 0,
      status: 'SCANNING',
      activePipelineStage: 'RAW_SONAR'
    };
  }

  public initScenario(sc: MissionScenario) {
    this.scenario = sc;
    this.progress = 0;
    this.elapsedSeconds = 0;
    this.currentWaypointIdx = 0;
    this.detectedAnomalies = [];
    this.activeAnomaly = null;
    temporalValidator.reset();

    const startWp = sc.waypoints[0];
    this.telemetry = {
      ...this.createInitialTelemetry(),
      lat: startWp.lat,
      lon: startWp.lon,
      depth: startWp.depthM
    };

    this.missionEvents = [
      {
        id: 'EVT-INIT',
        timestamp: new Date().toLocaleTimeString(),
        timeOffsetSec: 0,
        category: 'SYSTEM',
        title: 'Mission Initialized',
        description: `AUV AquaScan Explorer deployed in ${sc.regionName}. Dual side-scan sonar online.`,
        severity: 'INFO'
      }
    ];

    this.notify();
  }

  private startLoop() {
    if (this.intervalId) clearInterval(this.intervalId);
    this.intervalId = setInterval(() => {
      if (!this.isRunning) return;
      this.tick(0.2 * this.speedMultiplier);
    }, 200);
  }

  public tick(dtSec: number) {
    this.elapsedSeconds += dtSec;
    const totalEstSec = this.scenario.estimatedDurationMin * 60;
    this.progress = Math.min(1, this.progress + dtSec / totalEstSec * 1.8);

    // Calculate current position along waypoints
    const wps = this.scenario.waypoints;
    const totalSegments = wps.length - 1;
    const currentSegmentFloat = this.progress * totalSegments;
    const segIdx = Math.min(totalSegments - 1, Math.floor(currentSegmentFloat));
    const segRatio = currentSegmentFloat - segIdx;

    const wpA = wps[segIdx];
    const wpB = wps[segIdx + 1];

    const currentLat = wpA.lat + (wpB.lat - wpA.lat) * segRatio;
    const currentLon = wpA.lon + (wpB.lon - wpA.lon) * segRatio;
    const currentDepth = wpA.depthM + (wpB.depthM - wpA.depthM) * segRatio;

    // Calculate heading in degrees
    const dLat = wpB.lat - wpA.lat;
    const dLon = wpB.lon - wpA.lon;
    const heading = (Math.atan2(dLon, dLat) * 180 / Math.PI + 360) % 360;

    // Update telemetry
    this.telemetry.lat = currentLat;
    this.telemetry.lon = currentLon;
    this.telemetry.depth = Number(currentDepth.toFixed(1));
    this.telemetry.headingDeg = Math.round(heading);
    this.telemetry.pingCount += Math.round(4 * this.speedMultiplier);
    this.telemetry.missionElapsedSeconds = Math.floor(this.elapsedSeconds);
    this.telemetry.distanceSurveyedKm = Number((this.progress * this.scenario.totalDistanceKm).toFixed(2));
    this.telemetry.areaCoveredKm2 = Number((this.telemetry.distanceSurveyedKm * 0.08).toFixed(3));
    this.telemetry.batteryPercent = Math.max(12, Number((94 - this.progress * 28).toFixed(1)));

    // Play subtle audio ping every ~15 pings
    if (this.telemetry.pingCount % 24 === 0) {
      soundEffects.playSonarPing();
    }

    // Check if near an anomaly waypoint
    this.checkWaypointAnomalies(segIdx, segRatio);

    this.notify();
  }

  private checkWaypointAnomalies(segIdx: number, segRatio: number) {
    const wp = this.scenario.waypoints[segIdx];
    const nextWp = this.scenario.waypoints[segIdx + 1];
    
    // Check if current waypoint or next waypoint has an anomaly
    const targetWp = (wp.anomaly ? wp : nextWp.anomaly ? nextWp : null);
    
    if (targetWp && targetWp.anomaly) {
      const anomaly = targetWp.anomaly;
      const isApproaching = segRatio > 0.15 && segRatio < 0.85;

      if (isApproaching) {
        if (!this.activeAnomaly) {
          this.activeAnomaly = anomaly;
          this.telemetry.status = 'ANOMALY_DETECTED';
          
          if (!this.detectedAnomalies.some(a => a.id === anomaly.id)) {
            this.detectedAnomalies.push(anomaly);
            soundEffects.playAlert();

            this.addEvent({
              category: 'AI_DETECTION',
              title: `Acoustic Anomaly Flagged: ${anomaly.label}`,
              description: `Multi-beam side-scan detected ${anomaly.category} signature at depth ${anomaly.depthMeters}m.`,
              severity: 'WARNING',
              anomalyId: anomaly.id
            });
          }
        }

        // Advance pipeline stage dynamically
        if (segRatio < 0.3) {
          this.telemetry.activePipelineStage = 'RAW_SONAR';
        } else if (segRatio < 0.45) {
          this.telemetry.activePipelineStage = 'NOISE_FILTERING';
        } else if (segRatio < 0.6) {
          this.telemetry.activePipelineStage = 'AI_DETECTION';
        } else if (segRatio < 0.72) {
          this.telemetry.activePipelineStage = 'CONFIDENCE_SCORING';
        } else if (segRatio < 0.85) {
          this.telemetry.activePipelineStage = 'OPERATOR_DECISION';
        }
      } else if (segRatio >= 0.85 && this.activeAnomaly?.id === anomaly.id) {
        // Passed anomaly zone
        if (this.telemetry.status !== 'RECOVERY_ACTIVE') {
          this.telemetry.status = 'SCANNING';
        }
      }
    } else {
      if (this.telemetry.status === 'ANOMALY_DETECTED') {
        this.telemetry.status = 'SCANNING';
      }
    }
  }

  public recordOperatorDecision(anomalyId: string, decision: AnomalyItem['operatorDecision'], notes?: string) {
    const anomaly = this.detectedAnomalies.find(a => a.id === anomalyId) || this.activeAnomaly;
    if (anomaly) {
      anomaly.operatorDecision = decision;
      anomaly.decisionTimestamp = new Date().toLocaleTimeString();
      if (notes) anomaly.operatorNotes = notes;

      soundEffects.playConfirm();

      let title = `Operator Decision: ${decision.replace(/_/g, ' ')}`;
      let desc = `Anomaly ${anomaly.label} was tagged as ${decision}.`;
      let severity: MissionEvent['severity'] = 'INFO';

      if (decision === 'MARKED_FOR_RECOVERY') {
        severity = 'SUCCESS';
        desc = `Coordinates (${anomaly.coordinates.lat.toFixed(4)}°, ${anomaly.coordinates.lon.toFixed(4)}°) dispatched to salvage recovery vessel.`;
        this.telemetry.status = 'RECOVERY_ACTIVE';
      } else if (decision === 'DIVERS_ALERTED') {
        severity = 'ALERT';
        desc = `Tactical diver advisory broadcast sent with safety rating: ${anomaly.diverSafety.safetyStatus}.`;
      } else if (decision === 'DISMISSED_FALSE_POSITIVE') {
        severity = 'INFO';
        desc = `Anomaly dismissed by operator as natural benthic feature.`;
      }

      this.addEvent({
        category: 'OPERATOR_ACTION',
        title,
        description: desc,
        severity,
        anomalyId
      });

      this.notify();
    }
  }

  public addEvent(event: Omit<MissionEvent, 'id' | 'timestamp' | 'timeOffsetSec'> & { anomalyId?: string }) {
    const newEvent: MissionEvent = {
      id: `EVT-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      timestamp: new Date().toLocaleTimeString(),
      timeOffsetSec: Math.floor(this.elapsedSeconds),
      ...event
    };
    this.missionEvents.unshift(newEvent);
    if (this.missionEvents.length > 50) this.missionEvents.pop();
  }

  public play() {
    this.isRunning = true;
    this.notify();
  }

  public pause() {
    this.isRunning = false;
    this.notify();
  }

  public setSpeed(speed: number) {
    this.speedMultiplier = speed;
    this.notify();
  }

  public setProgress(p: number) {
    this.progress = Math.max(0, Math.min(1, p));
    this.tick(0.01);
  }

  public reset() {
    this.initScenario(this.scenario);
  }

  public triggerManualPing() {
    soundEffects.playSonarPing();
    this.telemetry.pingCount += 1;
    this.notify();
  }

  // Getters
  public getTelemetry(): AUVTelemetry { return this.telemetry; }
  public getScenario(): MissionScenario { return this.scenario; }
  public getEvents(): MissionEvent[] { return this.missionEvents; }
  public getDetectedAnomalies(): AnomalyItem[] { return this.detectedAnomalies; }
  public getActiveAnomaly(): AnomalyItem | null { return this.activeAnomaly; }
  public getIsRunning(): boolean { return this.isRunning; }
  public getSpeed(): number { return this.speedMultiplier; }
  public getProgress(): number { return this.progress; }

  // Subscriptions
  public subscribe(listener: SimulationListener): () => void {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  }

  private notify() {
    this.listeners.forEach(l => l());
  }
}

export const simulationEngine = new SurveySimulationEngine();
