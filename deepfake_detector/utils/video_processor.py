import cv2
from PIL import Image
import logging

logger = logging.getLogger(__name__)

class VideoProcessor:
    """Extract and process video frames for deepfake detection."""

    def __init__(self, frame_interval=5):
        """
        Initialize video processor.
        
        Args:
            frame_interval: Extract every nth frame (e.g., 5 = every 5th frame)
        """
        self.frame_interval = frame_interval

    def extract_frames(self, video_path, max_frames=None):
        """
        Extract frames from video file.
        
        Args:
            video_path: Path to video file
            max_frames: Maximum number of frames to extract (None = all)
            
        Returns:
            tuple: (list of PIL Images, total frame count)
        """
        frames = []
        cap = cv2.VideoCapture(video_path)
        
        if not cap.isOpened():
            raise ValueError(f"Cannot open video file: {video_path}")
        
        frame_count = 0
        extracted_count = 0
        
        try:
            while True:
                ret, frame = cap.read()
                if not ret:
                    break
                
                # Extract every nth frame
                if frame_count % self.frame_interval == 0:
                    # Convert BGR to RGB
                    frame_rgb = cv2.cvtColor(frame, cv2.COLOR_BGR2RGB)
                    frame_pil = Image.fromarray(frame_rgb)
                    frames.append(frame_pil)
                    extracted_count += 1
                    
                    if max_frames and extracted_count >= max_frames:
                        break
                
                frame_count += 1
        
        finally:
            cap.release()
        
        logger.info(f"Extracted {extracted_count} frames from {frame_count} total frames")
        return frames, frame_count

    def get_video_info(self, video_path):
        """
        Get video metadata.
        
        Args:
            video_path: Path to video file
            
        Returns:
            dict: Video metadata (fps, resolution, duration, etc.)
        """
        cap = cv2.VideoCapture(video_path)
        
        fps = cap.get(cv2.CAP_PROP_FPS)
        frame_count = int(cap.get(cv2.CAP_PROP_FRAME_COUNT))
        width = int(cap.get(cv2.CAP_PROP_FRAME_WIDTH))
        height = int(cap.get(cv2.CAP_PROP_FRAME_HEIGHT))
        
        info = {
            'fps': fps,
            'frame_count': frame_count,
            'width': width,
            'height': height,
            'duration': frame_count / fps if fps > 0 else 0,
            'format': video_path.split('.')[-1].upper()
        }
        
        cap.release()
        return info
