
export type AnomalyType =
  | 'GHOST_NET'
  | 'FISHING_GEAR'
  | 'INDUSTRIAL_PIPE'
  | 'CYLINDER'
  | 'SHIPWRECK_DEBRIS'
  | 'UNKNOWN_ARTIFICIAL'
  | 'ROCK_OUTCROP'
  | 'SAND_RIPPLE'
  | 'CORAL_FORMATION'
  | 'NATURAL_SHADOW';

export type Category = 'ARTIFICIAL' | 'NATURAL';

export type ConfirmationState =
  | 'SCANNING'
  | 'POSSIBLE_ANOMALY'
  | 'CORRELATING_PINGS'
  | 'CONFIRMED'
  | 'DISMISSED';

export type OperatorDecision =
  | 'PENDING'
  | 'MARKED_FOR_RECOVERY'
  | 'IN_REVIEW'
  | 'DISMISSED_FALSE_POSITIVE'
  | 'DIVERS_ALERTED'
  | 'CONTINUED_SURVEY';

export type SafetyStatus = 'SAFE_TO_DIVE' | 'CAUTION' | 'NOT_SAFE_FOR_DIVE';

export interface MarineSpecies {
  name: string;
  scientificName: string;
  icon: string;
  riskLevel: 'HIGH' | 'MEDIUM' | 'LOW';
  observedInVicinity: boolean;
  status: 'OBSERVED_VICINITY' | 'POTENTIALLY_AT_RISK';
  iucnStatus: 'CRITICALLY_ENDANGERED' | 'ENDANGERED' | 'VULNERABLE' | 'NEAR_THREATENED' | 'LEAST_CONCERN';
  entanglementRisk: string;
  notes: string;
}

export interface MarineRiskAssessment {
  overallRisk: 'CRITICAL' | 'HIGH' | 'MEDIUM' | 'LOW';
  habitatType: string;
  affectedSpeciesCount: number;
  speciesList: MarineSpecies[];
  meshEntanglementHazard: string;
  recommendedMitigation: string;
}

export interface DiverSafetyAssessment {
  safetyStatus: SafetyStatus;
  overallScore: number;
  entanglementRisk: 'HIGH' | 'MEDIUM' | 'LOW' | 'NONE';
  depthRisk: 'SHALLOW_SAFE' | 'MODERATE' | 'DEEP_RESTRICTED' | 'EXTREME_RESTRICTED';
  visibilityMeters: number;
  currentKnots: number;
  waterTempCelsius: number;
  primaryReason: string;
  recommendation: string;
  advisoryDisclaimer: string;
  canAlertDivers: boolean;
}

export interface AcousticProfile {
  frequencyKHz: number;
  snrDb: number;
  backscatterIntensity: number;
  shadowLengthMeters: number;
  echoWidthMeters: number;
  multiPingConfidence: number[];
}

export interface AnomalyItem {
  id: string;
  type: AnomalyType;
  category: Category;
  label: string;
  description: string;
  confidence: number;
  initialConfidence: number;
  framesObserved: number;
  requiredFrames: number;
  confirmationState: ConfirmationState;
  coordinates: {
    lat: number;
    lon: number;
  };
  depthMeters: number;
  dimensions: {
    lengthM: number;
    widthM: number;
    heightM: number;
  };
  marineRisk: MarineRiskAssessment;
  diverSafety: DiverSafetyAssessment;
  operatorDecision: OperatorDecision;
  decisionTimestamp?: string;
  operatorNotes?: string;
  acousticProfile: AcousticProfile;
  detectionTimestamp: string;
  targetWaypointIndex: number;
  boundingBox: {
    x: number;
    y: number;
    w: number;
    h: number;
  };
}

export interface AUVTelemetry {
  lat: number;
  lon: number;
  depth: number;
  altitude: number;
  speedKnots: number;
  headingDeg: number;
  batteryPercent: number;
  waterTempCelsius: number;
  salinityPsu: number;
  turbidityNtu: number;
  acousticSnrDb: number;
  pingCount: number;
  distanceSurveyedKm: number;
  areaCoveredKm2: number;
  missionElapsedSeconds: number;
  status: 'SCANNING' | 'ANOMALY_DETECTED' | 'CORRELATING' | 'EVALUATING' | 'PAUSED' | 'RECOVERY_ACTIVE';
  activePipelineStage:
    | 'RAW_SONAR'
    | 'PREPROCESSING'
    | 'NOISE_FILTERING'
    | 'AI_DETECTION'
    | 'CLASSIFICATION'
    | 'CONFIDENCE_SCORING'
    | 'GEOLOCATION'
    | 'MARINE_ANALYSIS'
    | 'DIVER_SAFETY'
    | 'OPERATOR_DECISION';
}

export interface SonarFrame {
  frameId: string;
  frameIndex: number;
  timestamp: number;
  portBins: number[];
  starboardBins: number[];
  nadirWidth: number;
  activeDetections: AnomalyItem[];
  frequencyKHz: number;
  gainDb: number;
}

export interface Waypoint {
  lat: number;
  lon: number;
  depthM: number;
  title: string;
  anomaly?: AnomalyItem;
}

export interface MissionScenario {
  id: string;
  name: string;
  code: string;
  regionName: string;
  coordinatesString: string;
  description: string;
  centerLat: number;
  centerLon: number;
  baseDepthM: number;
  totalDistanceKm: number;
  estimatedDurationMin: number;
  habitat: string;
  waypoints: Waypoint[];
}

export interface MissionEvent {
  id: string;
  timestamp: string;
  timeOffsetSec: number;
  category: 'TELEMETRY' | 'AI_DETECTION' | 'ACOUSTIC_CONFIRMATION' | 'SAFETY_UPDATE' | 'OPERATOR_ACTION' | 'SYSTEM';
  title: string;
  description: string;
  severity: 'INFO' | 'WARNING' | 'ALERT' | 'SUCCESS';
  anomalyId?: string;
}

export type ActiveView =
  | 'GLOBAL_EARTH'
  | 'LIVE_SURVEY'
  | 'UNDERWATER_3D'
  | 'SONAR_STREAM'
  | 'SURVEY_MAP'
  | 'SAFETY_ECOLOGY'
  | 'REPORTS';
