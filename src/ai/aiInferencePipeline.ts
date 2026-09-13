
import { AUVTelemetry, AnomalyItem } from '../types/survey';
import { temporalValidator } from './temporalValidator';

export interface PipelineResult {
  activeStage: AUVTelemetry['activePipelineStage'];
  statusMessage: string;
  anomaly?: AnomalyItem;
}

export class AIInferencePipeline {
  private stageOrder: AUVTelemetry['activePipelineStage'][] = [
    'RAW_SONAR',
    'PREPROCESSING',
    'NOISE_FILTERING',
    'AI_DETECTION',
    'CLASSIFICATION',
    'CONFIDENCE_SCORING',
    'GEOLOCATION',
    'MARINE_ANALYSIS',
    'DIVER_SAFETY',
    'OPERATOR_DECISION'
  ];

  public runPipelineOnAnomaly(
    anomaly: AnomalyItem,
    progressRatio: number
  ): PipelineResult {
    // Map progress ratio (0 to 1) along the anomaly zone to pipeline stages
    const stageIndex = Math.min(
      this.stageOrder.length - 1,
      Math.floor(progressRatio * this.stageOrder.length)
    );
    const activeStage = this.stageOrder[stageIndex];

    let statusMessage = 'Scanning seafloor with dual-frequency side-scan sonar...';

    switch (activeStage) {
      case 'RAW_SONAR':
        statusMessage = 'Ingesting raw 450 kHz acoustic ping returns...';
        break;
      case 'PREPROCESSING':
        statusMessage = 'Normalizing acoustic beam gain & slant-range correction...';
        break;
      case 'NOISE_FILTERING':
        statusMessage = 'Speckle noise filtering & seabed backscatter thresholding...';
        break;
      case 'AI_DETECTION':
        statusMessage = 'SonarUNet: Acoustic shadow & object boundary segmented...';
        break;
      case 'CLASSIFICATION':
        statusMessage = `Classifier: Identified ${anomaly.label} (${anomaly.category})`;
        break;
      case 'CONFIDENCE_SCORING':
        const evalResult = temporalValidator.processAcousticObservation(anomaly);
        statusMessage = evalResult.stageMessage;
        break;
      case 'GEOLOCATION':
        statusMessage = `Geolocated target at ${anomaly.coordinates.lat.toFixed(4)}°, ${anomaly.coordinates.lon.toFixed(4)}° (Depth: ${anomaly.depthMeters}m)`;
        break;
      case 'MARINE_ANALYSIS':
        statusMessage = `Marine Impact Engine: ${anomaly.marineRisk.overallRisk} risk to local fauna (${anomaly.marineRisk.affectedSpeciesCount} species flagged)`;
        break;
      case 'DIVER_SAFETY':
        statusMessage = `Diver Safety Matrix: ${anomaly.diverSafety.safetyStatus} (${anomaly.diverSafety.primaryReason})`;
        break;
      case 'OPERATOR_DECISION':
        statusMessage = `Operator Action Required: ${anomaly.label} awaiting protocol decision.`;
        break;
    }

    return {
      activeStage,
      statusMessage,
      anomaly
    };
  }
}

export const aiPipeline = new AIInferencePipeline();
