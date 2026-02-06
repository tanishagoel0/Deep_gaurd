# DeepGuard - Advanced Deepfake Detection System
## Project Documentation & Presentation Source Material

### 1. Executive Summary
**DeepGuard** is a comprehensive, multi-platform ecosystem designed to detect and analyze manipulated media (deepfakes). Utilizing state-of-the-art Artificial Intelligence (ResNet50) and Computer Vision techniques, DeepGuard provides real-time forensic analysis of Videos, Images, Audio, and Text. The system is accessible via a modern, high-tech Web Interface and a native Mobile Application, making advanced digital forensics available to both enterprise and individual users.

---

### 2. Problem Statement
In an era of generative AI, the line between reality and fabrication is blurring. "Deepfakes"—hyper-realistic manipulated media—pose significant threats to:
- **Personal Identity**: Non-consensual fake content.
- **Information Integrity**: Fake news and misinformation campaigns.
- **Security**: Biometric bypass and fraud.

Existing solutions are often fragmented, slow, or inaccessible to non-technical users. **DeepGuard** bridges this gap by offering a unified, user-friendly, and powerful detection suite.

---

### 3. Solution Overview
DeepGuard offers a holistic approach to media integrity:
- **Multi-Modal Detection**: Capable of analyzing Video, Image, Audio, and Text content.
- **Deep Learning Core**: Powered by a fine-tuned ResNet50 Neural Network for high-accuracy image and frame analysis.
- **Cross-Platform Access**:
    - **Web Portal**: A feature-rich dashboard for detailed forensic analysis.
    - **Mobile App**: A lightweight scanner for on-the-go verification.
- **Explainable AI**: Provides not just a "Fake/Real" label, but detailed confidence scores, threat levels, and visual heatmaps indicating manipulated regions.

---

### 4. System Architecture & Tech Stack

#### High-Level Architecture
The system follows a Client-Server architecture:
1.  **Clients**: React Web App & Flutter Mobile App.
2.  **API Layer**: Flask REST API handling requests, uploads, and responses.
3.  **Processing Core**: Python-based engine using PyTorch and OpenCV for media processing and inference.
4.  **Storage**: Local file system for uploads/results (scalable to Cloud Storage).

#### Technology Stack
| Component | Technology | Key Libraries/Tools |
| :--- | :--- | :--- |
| **Frontend (Web)** | React.js (Vite) | Lucide React, CSS3 (Glassmorphism), React Router |
| **Mobile App** | Flutter (Dart) | Camera, HTTP, Provider/Riverpod |
| **Backend API** | Python (Flask) | Flask-CORS, Werkzeug |
| **AI/ML Engine** | PyTorch | ResNet50 (Pretrained), Torchvision |
| **Computer Vision**| OpenCV | Frame extraction, Heatmap generation |
| **Data Handling** | JSON / Local Storage | Caching system for fast retrieval |

---

### 5. Key Features

#### A. Advanced Detection Engine
-   **Frame-by-Frame Analysis**: Breaks down videos into individual frames to detect fleeting anomalies that human eyes might miss.
-   **Heatmap Visualization**: Generates thermal overlays on images to highlight specific regions where pixel manipulation has occurred.
-   **Threat Level Assessment**: Categorizes results into LOW, MEDIUM, HIGH, or CRITICAL threat levels based on confidence scores.

#### B. Modern Web Interface (`deepfake_web`)
-   **Cyberpunk/Sci-Fi Aesthetic**: Immersive UI with glassmorphism, particle backgrounds, and neon accents to convey a high-tech forensic tool feel.
-   **Drag & Drop Upload**: Seamless file handling for Videos, Images, and Audio.
-   **Interactive Reports**:
    -   **Comparison Sliders**: Slide between original and heatmap views.
    -   **Suspicious Frame Gallery**: View specific frames flagged as fake.
    -   **Audio Visualizer**: Real-time frequency spectrum display.
-   **History & Export**: Track past analyses and download detailed JSON reports.

#### C. Mobile Companion (`deepguard_mobile`)
-   **Instant Scanning**: Quick verification of media on mobile devices.
-   **Real-time Alerts**: Immediate feedback on detection results.
-   **Portable History**: Access scan logs anywhere.

---

### 6. User Flow (Web)
1.  **Landing**: User arrives at the cinematic Home page.
2.  **Upload**: User navigates to "Detector" and uploads a file (e.g., `suspect_video.mp4`).
3.  **Processing**:
    -   File is securely uploaded to the backend.
    -   Backend extracts frames and runs the ResNet50 model.
    -   Frontend displays a "Processing" state with animated loaders.
4.  **Results**:
    -   System displays "ANOMALY DETECTED" or "INTEGRITY VERIFIED".
    -   User explores the Heatmap and Suspicious Frames.
5.  **Action**: User downloads the forensic report.

---

### 7. Technical Implementation Highlights

#### Backend: `DeepfakeDetector` Class
The core logic resides in `app.py`. It uses a ResNet50 model modified for binary classification (Real vs. Fake).
```python
# Model Definition (Snippet)
self.model = models.resnet50(pretrained=True)
self.model.fc = nn.Sequential(
    nn.Linear(num_features, 512),
    nn.ReLU(),
    nn.Dropout(0.2),
    nn.Linear(256, 2) # Binary Output
)
```

#### Frontend: Dynamic Analysis
The React frontend (`Detector.jsx`) handles the complex state of file uploads and result visualization, dynamically rendering the "Suspicious Frames" grid only when anomalies are found.

---

### 8. Future Roadmap
-   **Real-time Video Stream Analysis**: Support for live webcam or RTSP streams.
-   **Blockchain Integration**: Hashing results to a blockchain for immutable proof of authenticity.
-   **Browser Extension**: A plugin to automatically scan images/videos on social media platforms.
-   **Enhanced Audio Models**: Integrating specialized models (like Wav2Vec) for superior audio deepfake detection.

---

### 9. Setup & Installation Guide

**Prerequisites**: Python 3.9+, Node.js, Flutter SDK.

**1. Backend Setup**
```bash
cd deepfake_detector
pip install -r requirements.txt
python app.py
# Server starts at http://localhost:5000
```

**2. Web App Setup**
```bash
cd deepfake_web
npm install
npm run dev
# App runs at http://localhost:5173
```

**3. Mobile App Setup**
```bash
cd deepguard_mobile
flutter pub get
flutter run
```
