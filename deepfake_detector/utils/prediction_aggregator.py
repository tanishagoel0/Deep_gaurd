import numpy as np
import logging

logger = logging.getLogger(__name__)

class PredictionAggregator:
    """Aggregate frame-level predictions to video-level classification."""

    def __init__(self, threshold=0.5):
        """
        Initialize aggregator.
        
        Args:
            threshold: Confidence threshold for binary classification
        """
        self.threshold = threshold

    def aggregate(self, predictions, method='weighted'):
        """
        Aggregate frame predictions to determine if video is deepfake.
        
        Args:
            predictions: List of frame-level predictions
            method: Aggregation method ('voting', 'mean_confidence', 'weighted', 'adaptive')
            
        Returns:
            dict: Aggregated prediction with confidence and metadata
        """
        if not predictions:
            return {
                'is_deepfake': False,
                'confidence': 0.0,
                'method': method,
                'error': 'No predictions available'
            }
        
        # Route to appropriate aggregation method
        aggregation_methods = {
            'voting': self._voting_aggregation,
            'mean_confidence': self._mean_confidence_aggregation,
            'weighted': self._weighted_aggregation,
            'adaptive': self._adaptive_aggregation
        }
        
        aggregator = aggregation_methods.get(method, self._weighted_aggregation)
        result = aggregator(predictions)
        result['method'] = method
        
        return result

    def _voting_aggregation(self, predictions):
        """Simple majority voting on frame labels."""
        fake_count = sum(1 for p in predictions if p['label'] == 'FAKE')
        total_count = len(predictions)
        fake_ratio = fake_count / total_count
        
        is_deepfake = fake_ratio > 0.5
        confidence = max(fake_ratio, 1 - fake_ratio)
        
        return {
            'is_deepfake': is_deepfake,
            'confidence': float(confidence),
            'fake_frame_ratio': fake_ratio,
            'fake_frames': fake_count,
            'total_frames': total_count
        }

    def _mean_confidence_aggregation(self, predictions):
        """Use mean of fake probabilities."""
        fake_probs = [p.get('fake_probability', p['confidence']) 
                      for p in predictions if p['label'] == 'FAKE']
        
        if not fake_probs:
            # All frames predicted as real
            real_probs = [p.get('real_probability', 1 - p['confidence']) 
                         for p in predictions]
            mean_conf = np.mean(real_probs)
            return {
                'is_deepfake': False,
                'confidence': mean_conf
            }
        
        mean_fake_conf = np.mean(fake_probs)
        is_deepfake = mean_fake_conf > self.threshold
        
        return {
            'is_deepfake': is_deepfake,
            'confidence': float(mean_fake_conf)
        }

    def _weighted_aggregation(self, predictions):
        """Weighted aggregation by individual frame confidence."""
        weights = [p['confidence'] for p in predictions]
        fake_labels = [1 if p['label'] == 'FAKE' else 0 for p in predictions]
        
        weighted_score = np.average(fake_labels, weights=weights)
        is_deepfake = weighted_score > self.threshold
        
        return {
            'is_deepfake': is_deepfake,
            'confidence': float(weighted_score),
            'total_frames': len(predictions)
        }

    def _adaptive_aggregation(self, predictions):
        """Adaptive method combining multiple approaches."""
        voting_result = self._voting_aggregation(predictions)
        weighted_result = self._weighted_aggregation(predictions)
        
        # Combine with weighted average
        final_confidence = (voting_result['confidence'] * 0.4 + 
                          weighted_result['confidence'] * 0.6)
        final_decision = final_confidence > self.threshold
        
        return {
            'is_deepfake': final_decision,
            'confidence': final_confidence,
            'voting_confidence': voting_result['confidence'],
            'weighted_confidence': weighted_result['confidence']
        }
