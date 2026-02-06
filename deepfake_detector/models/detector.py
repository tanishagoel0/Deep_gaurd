import torch
import torch.nn as nn
from torchvision import models, transforms
import numpy as np
from PIL import Image
import logging

logger = logging.getLogger(__name__)

class EnsembleDeepfakeDetector:
    """
    Advanced ensemble deepfake detection using multiple CNN architectures.
    Combines predictions from ResNet50 and EfficientNet for robust detection.
    """

    def __init__(self, model_names=['resnet50', 'efficientnet'], device='cpu'):
        self.device = torch.device(device if torch.cuda.is_available() else 'cpu')
        self.models = {}
        self.model_weights = {}
        
        logger.info(f"Initializing ensemble detector on device: {self.device}")
        
        # Load each model
        for model_name in model_names:
            try:
                model = self._load_model(model_name)
                self.models[model_name] = model
                self.model_weights[model_name] = 1.0  # Equal weighting
                logger.info(f"✓ Successfully loaded model: {model_name}")
            except Exception as e:
                logger.error(f"✗ Failed to load {model_name}: {e}")
        
        if not self.models:
            raise ValueError("No models could be loaded! Check your configuration.")
        
        # Preprocessing pipeline
        self.transform = transforms.Compose([
            transforms.Resize((224, 224)),
            transforms.ToTensor(),
            transforms.Normalize(mean=[0.485, 0.456, 0.406],
                               std=[0.229, 0.224, 0.225])
        ])
        
        logger.info(f"Ensemble detector ready with {len(self.models)} model(s)")

    def _load_model(self, model_name):
        """Load and configure a specific model architecture."""
        if model_name == 'resnet50':
            model = models.resnet50(pretrained=True)
            num_features = model.fc.in_features
            model.fc = nn.Linear(num_features, 2)
        elif model_name == 'efficientnet':
            model = models.efficientnet_b0(pretrained=True)
            num_features = model.classifier[1].in_features
            model.classifier[1] = nn.Linear(num_features, 2)
        elif model_name == 'resnet101':
            model = models.resnet101(pretrained=True)
            num_features = model.fc.in_features
            model.fc = nn.Linear(num_features, 2)
        elif model_name == 'mobilenet':
            model = models.mobilenet_v2(pretrained=True)
            num_features = model.classifier[1].in_features
            model.classifier[1] = nn.Linear(num_features, 2)
        else:
            raise ValueError(f"Unsupported model architecture: {model_name}")
        
        model = model.to(self.device)
        model.eval()
        return model

    def _preprocess_frame(self, frame):
        """Convert frame to model input tensor."""
        if isinstance(frame, np.ndarray):
            # Handle grayscale images
            if len(frame.shape) == 2:
                frame = np.stack([frame] * 3, axis=-1)
            frame = Image.fromarray(frame.astype('uint8'))
        
        frame_tensor = self.transform(frame).unsqueeze(0).to(self.device)
        return frame_tensor

    def predict(self, frame):
        """
        Predict if a single frame is real or fake using ensemble voting.
        
        Args:
            frame: PIL Image or numpy array
            
        Returns:
            dict: {
                'label': 'REAL' or 'FAKE',
                'confidence': float (0-1),
                'fake_probability': float,
                'real_probability': float,
                'model_predictions': dict of individual model results
            }
        """
        frame_tensor = self._preprocess_frame(frame)
        
        model_results = {}
        all_probs = []
        
        with torch.no_grad():
            for model_name, model in self.models.items():
                # Forward pass
                output = model(frame_tensor)
                probs = torch.softmax(output, dim=1).squeeze(0)
                
                confidence, pred_class = torch.max(probs, dim=0)
                label = 'FAKE' if pred_class.item() == 1 else 'REAL'
                
                # Store individual model result
                model_results[model_name] = {
                    'label': label,
                    'confidence': confidence.item(),
                    'fake_prob': probs[1].item(),
                    'real_prob': probs[0].item()
                }
                
                # Collect weighted probabilities
                weighted_prob = probs * self.model_weights[model_name]
                all_probs.append(weighted_prob)
        
        # Ensemble aggregation - average weighted probabilities
        avg_probs = torch.mean(torch.stack(all_probs), dim=0)
        confidence, predicted_class = torch.max(avg_probs, dim=0)
        final_label = 'FAKE' if predicted_class.item() == 1 else 'REAL'
        
        return {
            'label': final_label,
            'confidence': confidence.item(),
            'fake_probability': avg_probs[1].item(),
            'real_probability': avg_probs[0].item(),
            'model_predictions': model_results
        }

    def predict_batch(self, frames, max_frames=None):
        """
        Predict multiple frames.
        
        Args:
            frames: List of PIL Images or numpy arrays
            max_frames: Optional limit on number of frames to process
            
        Returns:
            list: List of prediction dictionaries
        """
        if max_frames:
            frames = frames[:max_frames]
        
        results = []
        for idx, frame in enumerate(frames):
            try:
                pred = self.predict(frame)
                pred['frame_index'] = idx
                results.append(pred)
            except Exception as e:
                logger.error(f"Error predicting frame {idx}: {e}")
                continue
        
        return results

    def get_model_info(self):
        """Get information about loaded models."""
        return {
            'models': list(self.models.keys()),
            'device': str(self.device),
            'num_models': len(self.models)
        }
