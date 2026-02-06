import os

# Flask Configuration
DEBUG = True
PORT = 5000
SECRET_KEY = os.environ.get('SECRET_KEY', 'deepguard-ai-secret-key-2025')

# Upload Configuration
UPLOAD_FOLDER = os.path.join(os.path.dirname(__file__), 'uploads')
MAX_FILE_SIZE = 500 * 1024 * 1024  # 500MB
ALLOWED_EXTENSIONS = {'mp4', 'avi', 'mov', 'mkv', 'flv', 'wmv', 'webm'}

# Video Processing
FRAME_INTERVAL = 5  # Extract every 5th frame
MAX_FRAMES_TO_PROCESS = 100  # Limit for performance
TARGET_FRAME_SIZE = (224, 224)

# Model Configuration
MODEL_NAMES = ['resnet50', 'efficientnet']  # Ensemble models
CONFIDENCE_THRESHOLD = 0.5
DEVICE = 'cpu'  # Change to 'cuda' if GPU available

# Aggregation Method
AGGREGATION_METHOD = 'weighted'  # Options: 'voting', 'mean_confidence', 'weighted', 'adaptive'

# Logging
LOG_LEVEL = 'INFO'
LOG_FILE = 'deepfake_detection.log'

# Application Metadata
APP_NAME = "DeepGuard AI"
APP_VERSION = "1.0.0"
APP_TAGLINE = "Advanced AI-Powered Deepfake Detection System"
APP_DESCRIPTION = "Protect yourself from digital deception with cutting-edge ensemble deep learning technology"
DEVELOPER = "Your Team Name"
CONTACT_EMAIL = "contact@deepguard.ai"

# Feature Flags
ENABLE_DOWNLOAD_REPORT = True
ENABLE_STATISTICS = True
ENABLE_MODEL_DETAILS = True
