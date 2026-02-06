# DeepGuard - Deepfake Detection Web Application

DeepGuard is a powerful web application designed to detect deepfake media using advanced computer vision and deep learning techniques. This repository contains the source code for the DeepGuard web platform.

## 📂 Project Structure

This repository consists of two main components:

*   **`deepfake_web/`**: The Frontend application built with React, Vite, and TailwindCSS.
*   **`deepfake_detector/`**: The Backend API built with Flask, PyTorch, and OpenCV.

---

## 🚀 Getting Started

Follow these instructions to set up and run the application locally.

### Prerequisites

*   **Node.js** (v18 or higher)
*   **Python** (3.10 or higher)
*   **Git**

---

### 1️⃣ Backend Setup (`deepfake_detector`)

The backend handles the deep learning models and video processing.

1.  Navigate to the backend directory:
    ```bash
    cd deepfake_detector
    ```

2.  Create a virtual environment (recommended):
    ```bash
    # Windows
    python -m venv venv
    .\venv\Scripts\activate

    # macOS/Linux
    python3 -m venv venv
    source venv/bin/activate
    ```

3.  Install dependencies:
    ```bash
    pip install -r requirements.txt
    ```

4.  Run the Flask server:
    ```bash
    python app.py
    ```
    The backend will start at `http://localhost:5000` (or the port specified in the logs).

---

### 2️⃣ Frontend Setup (`deepfake_web`)

The frontend provides the user interface for uploading and analyzing media.

1.  Open a new terminal and navigate to the frontend directory:
    ```bash
    cd deepfake_web
    ```

2.  Install dependencies:
    ```bash
    npm install
    ```

3.  Run the development server:
    ```bash
    npm run dev
    ```
    The web application will be available at `http://localhost:5173`.

---

## 🛠️ Tech Stack

### Frontend
*   **Framework**: React (Vite)
*   **Styling**: Vanilla CSS / TailwindCSS
*   **Icons**: Lucide React
*   **Routing**: React Router DOM

### Backend
*   **Framework**: Flask
*   **ML Framework**: PyTorch, Torchvision
*   **Video Processing**: OpenCV, MoviePy
*   **Utilities**: NumPy, SciPy

## 📝 Notes
*   Ensure the backend is running before using the analysis features on the frontend.
*   Large model files may be downloaded on the first run of the backend.
