
import { AnomalyItem, ConfirmationState } from '../types/survey';

export class TemporalAcousticValidator {
  private frameHistory: Map<string, number[]> = new Map();

  /**
   * Evaluates sequential acoustic pings to eliminate false positives
   * Requires multiple coherent sonar returns before confirming an anomaly.
   */
  public processAcousticObservation(
    anomaly: AnomalyItem,
    currentPingQuality: number = 0.95
  ): {
    confirmed: boolean;
    confidence: number;
    state: ConfirmationState;
    stageMessage: string;
  } {
    const id = anomaly.id;
    let history = this.frameHistory.get(id) || [];
    
    // Simulate incremental multi-frame confidence convergence
    const pingStep = history.length + 1;
    let newConfidence = anomaly.initialConfidence;

    if (pingStep === 1) {
      newConfidence = anomaly.initialConfidence;
    } else if (pingStep === 2) {
      newConfidence = Math.min(0.85, anomaly.initialConfidence + 0.15 * currentPingQuality);
    } else if (pingStep >= 3) {
      newConfidence = Math.min(0.98, anomaly.confidence * currentPingQuality);
    }

    history.push(newConfidence);
    this.frameHistory.set(id, history);

    if (history.length < 2) {
      return {
        confirmed: false,
        confidence: newConfidence,
        state: 'POSSIBLE_ANOMALY',
        stageMessage: `Ping #1: Weak acoustic shadow signature (Confidence ${Math.round(newConfidence * 100)}%)`
      };
    } else if (history.length < anomaly.requiredFrames) {
      return {
        confirmed: false,
        confidence: newConfidence,
        state: 'CORRELATING_PINGS',
        stageMessage: `Ping #${history.length}: Correlating spatial multi-aspect backscatter (Confidence ${Math.round(newConfidence * 100)}%)`
      };
    } else {
      return {
        confirmed: true,
        confidence: newConfidence,
        state: 'CONFIRMED',
        stageMessage: `Temporal Confirmation Achieved: ${anomaly.label} validated across ${history.length} consecutive pings (${Math.round(newConfidence * 100)}%)`
      };
    }
  }

  public reset() {
    this.frameHistory.clear();
  }
}

export const temporalValidator = new TemporalAcousticValidator();
