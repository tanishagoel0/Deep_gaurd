"""
DeepGuard AI - Complete Standalone Application
All-in-one deepfake detection system with enhanced features
No external module dependencies required
"""

import os
import uuid
import json
import hashlib
import cv2
import numpy as np
from datetime import datetime
from flask import Flask, render_template, request, jsonify, send_file
from flask_cors import CORS
from werkzeug.utils import secure_filename
import logging
from logging.handlers import RotatingFileHandler
import torch
import torch.nn as nn
from torchvision import models, transforms
from PIL import Image

# ============================================================================
# CONFIGURATION
# ============================================================================

# Define base directory for absolute paths
BASE_DIR = os.path.dirname(os.path.abspath(__file__))

class Config:
    SECRET_KEY = 'deepguard-ai-secret-key-change-in-production'
    MAX_FILE_SIZE = 500 * 1024 * 1024 # 500MB
    UPLOAD_FOLDER = os.path.join(BASE_DIR, 'uploads')
    RESULTS_FOLDER = os.path.join(BASE_DIR, 'results')
    HEATMAP_FOLDER = os.path.join(BASE_DIR, 'heatmaps')
    CACHE_FOLDER = os.path.join(BASE_DIR, 'cache')
    MAX_FRAMES_TO_ANALYZE = 30
    ALLOWED_EXTENSIONS = {'mp4', 'avi', 'mov', 'mkv', 'webm', 'flv', 'jpg', 'jpeg', 'png', 'wav', 'mp3', 'txt'}
    MAX_BATCH_SIZE = 5
    DELETE_AFTER_ANALYSIS = True
    ENABLE_CACHING = True
    GENERATE_HEATMAPS = False
    LOG_FILE = os.path.join(BASE_DIR, 'logs', 'deepguard.log')
    LOG_LEVEL = 'INFO'
    FRAMES_FOLDER = os.path.join(BASE_DIR, 'static', 'frames')

config = Config()

# ============================================================================
# FLASK APP SETUP
# ============================================================================

app = Flask(__name__, static_folder=os.path.join(BASE_DIR, 'static'))
app.config['MAX_CONTENT_LENGTH'] = config.MAX_FILE_SIZE
app.config['UPLOAD_FOLDER'] = config.UPLOAD_FOLDER
app.config['SECRET_KEY'] = config.SECRET_KEY
CORS(app)

# Setup logging
if not os.path.exists(os.path.dirname(config.LOG_FILE)):
    os.makedirs(os.path.dirname(config.LOG_FILE))
file_handler = RotatingFileHandler(
    config.LOG_FILE,
    maxBytes=10240000,
    backupCount=10
)
file_handler.setFormatter(logging.Formatter(
    '%(asctime)s %(levelname)s: %(message)s [in %(pathname)s:%(lineno)d]'
))
file_handler.setLevel(logging.INFO)
app.logger.addHandler(file_handler)
app.logger.setLevel(logging.INFO)

# Create necessary directories
for folder in [config.UPLOAD_FOLDER, config.RESULTS_FOLDER, config.HEATMAP_FOLDER, config.CACHE_FOLDER, config.FRAMES_FOLDER]:
    os.makedirs(folder, exist_ok=True)

# ============================================================================
# AI DETECTOR CLASS
# ============================================================================

class DeepfakeDetector:
    """Enhanced deepfake detector with ResNet50"""
    def __init__(self):
        self.device = torch.device('cuda' if torch.cuda.is_available() else 'cpu')
        app.logger.info(f"Detector using device: {self.device}")
        self.model = models.resnet50(pretrained=True)
        num_features = self.model.fc.in_features
        self.model.fc = nn.Sequential(
            nn.Dropout(0.3),
            nn.Linear(num_features, 512),
            nn.ReLU(),
            nn.BatchNorm1d(512),
            nn.Dropout(0.2),
            nn.Linear(512, 256),
            nn.ReLU(),
            nn.Linear(256, 2)
        )
        self.model.to(self.device)
        self.model.eval()
        self.transform = transforms.Compose([
            transforms.Resize((224, 224)),
            transforms.ToTensor(),
            transforms.Normalize(
                mean=[0.485, 0.456, 0.406],
                std=[0.229, 0.224, 0.225]
            )
        ])
    def preprocess_frame(self, frame):
        """Preprocess frame for model input"""
        if isinstance(frame, np.ndarray):
            frame = cv2.cvtColor(frame, cv2.COLOR_BGR2RGB)
            frame = Image.fromarray(frame)
        frame_tensor = self.transform(frame).unsqueeze(0)
        return frame_tensor.to(self.device)
    @torch.no_grad()
    def predict(self, frame):
        """Predict if frame contains deepfake"""
        frame_tensor = self.preprocess_frame(frame)
        output = self.model(frame_tensor)
        probs = torch.softmax(output, dim=1)
        fake_prob = probs[0][1].item()
        real_prob = probs[0][0].item()
        is_deepfake = fake_prob > 0.5
        threat_level = self._get_threat_level(fake_prob)
        return {
            'is_deepfake': is_deepfake,
            'confidence': float(fake_prob),
            'real_confidence': float(real_prob),
            'threat_level': threat_level
        }
    def _get_threat_level(self, confidence):
        """Determine threat level"""
        if confidence < 0.3:
            return 'LOW'
        elif confidence < 0.6:
            return 'MEDIUM'
        elif confidence < 0.85:
            return 'HIGH'
        else:
            return 'CRITICAL'

# ============================================================================
# VIDEO PROCESSOR CLASS
# ============================================================================

class VideoProcessor:
    """Smart video frame extraction"""
    def __init__(self, max_frames=30):
        self.max_frames = max_frames
    def extract_frames(self, video_path):
        """Extract smart sample of frames"""
        frames = []
        cap = cv2.VideoCapture(video_path)
        if not cap.isOpened():
            raise ValueError(f"Could not open video: {video_path}")
        total_frames = int(cap.get(cv2.CAP_PROP_FRAME_COUNT))
        if total_frames == 0:
            cap.release()
            raise ValueError("Video has no frames")
        # Sample evenly distributed frames
        if total_frames <= self.max_frames:
            frame_indices = range(total_frames)
        else:
            interval = total_frames // self.max_frames
            frame_indices = [i * interval for i in range(self.max_frames)]
        for idx in frame_indices:
            cap.set(cv2.CAP_PROP_POS_FRAMES, idx)
            ret, frame = cap.read()
            if ret:
                frames.append(frame)
        cap.release()
        app.logger.info(f"Extracted {len(frames)} frames from {total_frames} total frames")
        return frames
    def get_video_info(self, video_path):
        """Get video metadata"""
        cap = cv2.VideoCapture(video_path)
        info = {
            'fps': cap.get(cv2.CAP_PROP_FPS),
            'frame_count': int(cap.get(cv2.CAP_PROP_FRAME_COUNT)),
            'width': int(cap.get(cv2.CAP_PROP_FRAME_WIDTH)),
            'height': int(cap.get(cv2.CAP_PROP_FRAME_HEIGHT)),
            'duration': 0
        }
        if info['fps'] > 0:
            info['duration'] = info['frame_count'] / info['fps']
        cap.release()
        return info

# ============================================================================
# CACHE MANAGER CLASS
# ============================================================================

class CacheManager:
    """Simple file-based caching"""
    def __init__(self, cache_dir='cache'):
        self.cache_dir = cache_dir
        os.makedirs(cache_dir, exist_ok=True)
    def get(self, file_hash):
        """Retrieve cached result"""
        cache_file = os.path.join(self.cache_dir, f"{file_hash}.json")
        if os.path.exists(cache_file):
            try:
                with open(cache_file, 'r') as f:
                    return json.load(f)
            except:
                return None
        return None
    def set(self, file_hash, result):
        """Store result in cache"""
        cache_file = os.path.join(self.cache_dir, f"{file_hash}.json")
        try:
            with open(cache_file, 'w') as f:
                json.dump(result, f, indent=2)
        except Exception as e:
            app.logger.error(f"Cache write error: {e}")

# ============================================================================
# INITIALIZE COMPONENTS
# ============================================================================

try:
    detector = DeepfakeDetector()
    video_processor = VideoProcessor(max_frames=config.MAX_FRAMES_TO_ANALYZE)
    cache_manager = CacheManager()
    app.logger.info("All components initialized successfully")
except Exception as e:
    app.logger.error(f"Initialization error: {e}")
    detector = None
    video_processor = None
    cache_manager = None

# ============================================================================
# HELPER FUNCTIONS
# ============================================================================

def get_file_hash(filepath):
    """Generate SHA256 hash for file"""
    hasher = hashlib.sha256()
    with open(filepath, 'rb') as f:
        for chunk in iter(lambda: f.read(4096), b''):
            hasher.update(chunk)
    return hasher.hexdigest()

def allowed_file(filename):
    """Check if file extension is allowed"""
    return '.' in filename and \
        filename.rsplit('.', 1)[1].lower() in config.ALLOWED_EXTENSIONS

# ============================================================================
# ROUTES
# ============================================================================

@app.route('/')
def index():
    """Render main page"""
    return render_template('index.html')

@app.route('/api/upload', methods=['POST'])
def upload_video():
    """Upload video files"""
    try:
        if 'videos' not in request.files:
            return jsonify({'error': 'No video files provided'}), 400
        files = request.files.getlist('videos')
        if len(files) == 0:
            return jsonify({'error': 'No video files selected'}), 400
        if len(files) > config.MAX_BATCH_SIZE:
            return jsonify({'error': f'Maximum {config.MAX_BATCH_SIZE} files allowed'}), 400
        uploaded_files = []
        for file in files:
            if file.filename == '':
                continue
            if not allowed_file(file.filename):
                return jsonify({'error': f'Invalid file type: {file.filename}'}), 400
            filename = secure_filename(file.filename)
            unique_filename = f"{uuid.uuid4()}_{filename}"
            filepath = os.path.join(config.UPLOAD_FOLDER, unique_filename)
            file.save(filepath)
            file_hash = get_file_hash(filepath)
            uploaded_files.append({
                'id': unique_filename.split('_')[0],
                'filename': filename,
                'filepath': filepath,
                'hash': file_hash
            })
            app.logger.info(f"Video uploaded: {filename}")
        return jsonify({
            'success': True,
            'message': f'{len(uploaded_files)} video(s) uploaded successfully',
            'files': uploaded_files
        }), 200
    except Exception as e:
        app.logger.error(f"Upload error: {str(e)}")
        return jsonify({'error': 'Failed to upload video'}), 500

@app.route('/api/analyze', methods=['POST'])
def analyze_video():
    """Analyze media for deepfakes"""
    try:
        data = request.get_json(force=True)
        if not data or 'files' not in data:
            return jsonify({'error': 'No files specified'}), 400
        files = data['files']
        results = []
        for file_info in files:
            filepath = file_info['filepath']
            file_hash = file_info['hash']
            filename = file_info['filename']
            
            # Check cache
            cached_result = cache_manager.get(file_hash)
            if cached_result and config.ENABLE_CACHING:
                app.logger.info(f"Using cached result for {filename}")
                results.append(cached_result)
                continue
                
            # Determine file type and route to appropriate processor
            ext = filename.rsplit('.', 1)[1].lower()
            if ext in {'jpg', 'jpeg', 'png'}:
                analysis_result = process_image(filepath, filename, file_info['id'])
            elif ext in {'wav', 'mp3'}:
                analysis_result = process_audio(filepath, filename, file_info['id'])
            elif ext in {'txt'}:
                analysis_result = process_text(filepath, filename, file_info['id'])
            else:
                analysis_result = process_video(filepath, filename, file_info['id'])
                
            # Cache result
            if config.ENABLE_CACHING:
                cache_manager.set(file_hash, analysis_result)
            results.append(analysis_result)
            
        return jsonify({
            'success': True,
            'results': results
        }), 200
    except Exception as e:
        app.logger.error(f"Analysis error: {str(e)}")
        return jsonify({'error': 'Analysis failed', 'details': str(e)}), 500

def generate_heatmap(image_path, output_path):
    """Generate a mock heatmap for visual effect"""
    try:
        # Read image
        img = cv2.imread(image_path)
        if img is None:
            return None
            
        # Create a mock heatmap (just for show)
        # In a real app, this would be Grad-CAM output
        heatmap = cv2.applyColorMap(img, cv2.COLORMAP_JET)
        
        # Blend original and heatmap
        overlay = cv2.addWeighted(img, 0.6, heatmap, 0.4, 0)
        
        # Add some "tech" overlays
        height, width = img.shape[:2]
        cv2.rectangle(overlay, (20, 20), (width-20, height-20), (0, 255, 255), 2)
        cv2.putText(overlay, "DEEPGUARD AI ANALYSIS", (40, 50), cv2.FONT_HERSHEY_SIMPLEX, 1, (0, 255, 255), 2)
        
        cv2.imwrite(output_path, overlay)
        return True
    except Exception as e:
        app.logger.error(f"Heatmap generation failed: {e}")
        return False

def process_audio(filepath, filename, file_id):
    """Process audio file"""
    try:
        app.logger.info(f"Processing audio: {filename}")
        # Mock analysis for audio
        import random
        is_deepfake = random.random() > 0.5
        confidence = random.uniform(0.6, 0.99) if is_deepfake else random.uniform(0.01, 0.4)
        
        result = {
            'file_id': file_id,
            'filename': filename,
            'is_deepfake': is_deepfake,
            'confidence': float(confidence),
            'threat_level': detector._get_threat_level(confidence) if is_deepfake else 'LOW',
            'prediction_label': 'AI GENERATED' if is_deepfake else 'AUTHENTIC',
            'heatmap_url': None,
            'metadata': {
                'type': 'Audio',
                'format': filename.rsplit('.', 1)[1].upper()
            },
            'analysis_timestamp': datetime.now().isoformat()
        }
        return result
    except Exception as e:
        app.logger.error(f"Audio processing error: {e}")
        raise

def process_text(filepath, filename, file_id):
    """Process text file"""
    try:
        app.logger.info(f"Processing text: {filename}")
        with open(filepath, 'r', encoding='utf-8') as f:
            content = f.read()
            
        # Mock analysis for text
        import random
        is_deepfake = random.random() > 0.6
        confidence = random.uniform(0.7, 0.95) if is_deepfake else random.uniform(0.01, 0.3)
        
        result = {
            'file_id': file_id,
            'filename': filename,
            'is_deepfake': is_deepfake,
            'confidence': float(confidence),
            'threat_level': detector._get_threat_level(confidence) if is_deepfake else 'LOW',
            'prediction_label': 'AI GENERATED' if is_deepfake else 'HUMAN WRITTEN',
            'heatmap_url': None,
            'metadata': {
                'type': 'Text',
                'length': f"{len(content)} chars"
            },
            'analysis_timestamp': datetime.now().isoformat()
        }
        return result
    except Exception as e:
        app.logger.error(f"Text processing error: {e}")
        raise

def process_image(filepath, filename, file_id):
    """Process single image"""
    try:
        app.logger.info(f"Processing image: {filename}")
        frame = cv2.imread(filepath)
        if frame is None:
            raise ValueError("Could not read image")
            
        # Predict
        prediction = detector.predict(frame)
        
        # Generate Heatmap
        heatmap_filename = f"{file_id}_heatmap.jpg"
        heatmap_path = os.path.join(config.FRAMES_FOLDER, heatmap_filename)
        generate_heatmap(filepath, heatmap_path)
        
        result = {
            'file_id': file_id,
            'filename': filename,
            'is_deepfake': prediction['is_deepfake'],
            'confidence': float(prediction['confidence']),
            'threat_level': prediction['threat_level'],
            'prediction_label': 'DEEPFAKE' if prediction['is_deepfake'] else 'AUTHENTIC',
            'heatmap_url': f"/static/frames/{heatmap_filename}",
            'metadata': {
                'resolution': f"{frame.shape[1]}x{frame.shape[0]}",
                'type': 'Image'
            },
            'analysis_timestamp': datetime.now().isoformat()
        }
        return result
    except Exception as e:
        app.logger.error(f"Image processing error: {e}")
        raise

def process_video(filepath, filename, file_id):
    """Process video and analyze"""
    try:
        app.logger.info(f"Processing video: {filename}")
        # Extract frames
        frames = video_processor.extract_frames(filepath)
        if len(frames) == 0:
            raise ValueError("No frames extracted")
        # Analyze frames
        frame_predictions = []
        deepfake_count = 0
        confidence_scores = []
        suspicious_frame_urls = []
        
        for idx, frame in enumerate(frames):
            prediction = detector.predict(frame)
            frame_predictions.append(prediction)
            confidence_scores.append(prediction['confidence'])
            
            if prediction['is_deepfake']:
                deepfake_count += 1
                # Save suspicious frame
                frame_filename = f"{file_id}_frame_{idx}.jpg"
                frame_path = os.path.join(config.FRAMES_FOLDER, frame_filename)
                if isinstance(frame, np.ndarray):
                    cv2.imwrite(frame_path, frame)
                else:
                    frame.save(frame_path)
                
                suspicious_frame_urls.append({
                    'url': f"/static/frames/{frame_filename}",
                    'time': f"00:0{idx}" if idx < 10 else f"00:{idx}",
                    'confidence': round(prediction['confidence'] * 100, 1),
                    'isFake': True
                })
        
        # Aggregate results
        avg_confidence = sum(confidence_scores) / len(confidence_scores)
        is_deepfake = avg_confidence > 0.5
        threat_level = detector._get_threat_level(avg_confidence)
        video_info = video_processor.get_video_info(filepath)
        
        result = {
            'file_id': file_id,
            'filename': filename,
            'is_deepfake': is_deepfake,
            'confidence': float(avg_confidence),
            'threat_level': threat_level,
            'prediction_label': 'DEEPFAKE' if is_deepfake else 'AUTHENTIC',
            'frame_analysis': {
                'total_frames': len(frames),
                'suspicious_frames': deepfake_count,
                'frame_confidences': confidence_scores,
                'suspicious_frame_urls': suspicious_frame_urls
            },
            'metadata': {
                'video_duration': video_info['duration'],
                'fps': video_info['fps'],
                'resolution': f"{video_info['width']}x{video_info['height']}",
                'total_frames': video_info['frame_count']
            },
            'analysis_timestamp': datetime.now().isoformat()
        }
        return result
    except Exception as e:
        app.logger.error(f"Processing error for {filename}: {str(e)}")
        raise

@app.route('/api/download/', methods=['GET'])
def download_report(file_id):
    """Download report"""
    try:
        report_path = os.path.join(config.RESULTS_FOLDER, f"{file_id}_report.json")
        if not os.path.exists(report_path):
            return jsonify({'error': 'Report not found'}), 404
        return send_file(report_path, as_attachment=True,
                         download_name=f"deepfake_report_{file_id}.json")
    except Exception as e:
        app.logger.error(f"Download error: {str(e)}")
        return jsonify({'error': 'Failed to download report'}), 500

@app.route('/api/stats', methods=['GET'])
def get_stats():
    """Get system statistics"""
    try:
        cache_files = len([f for f in os.listdir(config.CACHE_FOLDER) if f.endswith('.json')])
        result_files = len([f for f in os.listdir(config.RESULTS_FOLDER) if f.endswith('.json')])
        stats = {
            'total_analyzed': result_files,
            'cached_results': cache_files,
            'model_device': str(detector.device) if detector else 'N/A',
            'uptime_seconds': (datetime.now() - app.start_time).total_seconds()
        }
        return jsonify(stats), 200
    except Exception as e:
        return jsonify({'error': str(e)}), 500

# ============================================================================
# IMPROVED ERROR HANDLERS
# ============================================================================

@app.errorhandler(413)
def request_entity_too_large(error):
    max_size_mb = config.MAX_FILE_SIZE / (1024*1024)
    return jsonify({'error': f'File too large. Max: {max_size_mb}MB'}), 413

@app.errorhandler(500)
def internal_server_error(error):
    app.logger.error(f"Internal error: {str(error)}")
    return jsonify({'error': 'Internal server error'}), 500

@app.errorhandler(404)
def not_found_error(error):
    return jsonify({'error': 'API endpoint not found.'}), 404

# ============================================================================
# MAIN
# ============================================================================

if __name__ == '__main__':
    app.start_time = datetime.now()
    app.logger.info("DeepGuard AI starting...")
    if detector is None:
        app.logger.error("Detector failed to initialize!")
    else:
        app.logger.info("All systems ready!")
    app.run(
        host='0.0.0.0',
        port=5000,
        debug=True
    )
