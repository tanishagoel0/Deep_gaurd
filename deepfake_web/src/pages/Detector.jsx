import React, { useState } from 'react';
import { Image, Video, Mic, Type, UploadCloud, AlertCircle, CheckCircle2, FileText, ShieldCheck, AlertTriangle, Scan, Activity } from 'lucide-react';
import './Detector.css';
import './Print.css';
import ComparisonSlider from '../components/ComparisonSlider';
import AudioVisualizer from '../components/AudioVisualizer';

const Detector = () => {
    const [activeTab, setActiveTab] = useState('image');
    const [isAnalyzing, setIsAnalyzing] = useState(false);
    const [result, setResult] = useState(null);
    const [file, setFile] = useState(null);
    const [frames, setFrames] = useState([]);
    const [error, setError] = useState(null);

    const [textContent, setTextContent] = useState('');

    const handleFileChange = (e) => {
        if (e.target.files && e.target.files[0]) {
            setFile(e.target.files[0]);
            setResult(null);
            setFrames([]);
            setError(null);
        }
    };

    const handleAnalyze = async () => {
        if (!file && activeTab !== 'text') return;
        if (activeTab === 'text' && !textContent.trim()) return;

        setIsAnalyzing(true);
        setError(null);
        setFrames([]);
        setResult(null);

        try {
            // 1. Upload File
            const formData = new FormData();

            if (activeTab === 'text') {
                // Create a text file from content
                const blob = new Blob([textContent], { type: 'text/plain' });
                const textFile = new File([blob], "analysis_text.txt", { type: "text/plain" });
                formData.append('videos', textFile);
            } else {
                formData.append('videos', file);
            }

            const uploadRes = await fetch('http://localhost:5000/api/upload', {
                method: 'POST',
                body: formData,
            });

            if (!uploadRes.ok) {
                const errorData = await uploadRes.json();
                throw new Error(errorData.error || 'Upload failed. Please check the server connection.');
            }

            const uploadData = await uploadRes.json();
            const uploadedFiles = uploadData.files;

            // 2. Analyze File
            const analyzeRes = await fetch('http://localhost:5000/api/analyze', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({ files: uploadedFiles }),
            });

            if (!analyzeRes.ok) {
                throw new Error('Analysis failed.');
            }

            const analyzeData = await analyzeRes.json();
            const analysisResult = analyzeData.results[0];

            // 3. Process Results
            setResult({
                score: Math.round(analysisResult.confidence * 100),
                isFake: analysisResult.is_deepfake,
                details: analysisResult.is_deepfake
                    ? 'Deepfake signatures detected. High probability of manipulation.'
                    : 'No significant deepfake artifacts detected. Media appears authentic.',
                metadata: analysisResult.metadata,
                heatmapUrl: analysisResult.heatmap_url,
                originalUrl: null // Will use object URL from file input
            });

            // 4. Process Frames
            if (analysisResult.frame_analysis && analysisResult.frame_analysis.suspicious_frame_urls) {
                const processedFrames = analysisResult.frame_analysis.suspicious_frame_urls.map((frame, index) => ({
                    id: index,
                    time: frame.time,
                    isFake: true,
                    confidence: frame.confidence,
                    url: `http://localhost:5000${frame.url}`
                }));
                setFrames(processedFrames);
            }

        } catch (err) {
            console.error(err);
            setError(err.message || 'An error occurred during analysis.');
        } finally {
            setIsAnalyzing(false);
        }
    };

    const tabs = [
        { id: 'video', label: 'VIDEO_SCAN', icon: Video },
        { id: 'image', label: 'IMAGE_SCAN', icon: Image },
        { id: 'audio', label: 'AUDIO_SCAN', icon: Mic },
        { id: 'text', label: 'TEXT_SCAN', icon: Type },
    ];

    return (
        <div className="detector-page">
            <div className="container">
                <div className="detector-header animate-fade-in">
                    <div className="header-badge">SYSTEM_READY</div>
                    <h1 className="section-title">INITIATE <span className="text-accent">ANALYSIS</span></h1>
                    <p className="section-subtitle">Select media type and upload for forensic verification.</p>
                </div>

                <div className="detector-interface glass-panel animate-fade-in delay-100">
                    <div className="interface-grid">
                        <div className="media-tabs-vertical">
                            {tabs.map((tab) => (
                                <button
                                    key={tab.id}
                                    className={`media-tab ${activeTab === tab.id ? 'active' : ''}`}
                                    onClick={() => { setActiveTab(tab.id); setFile(null); setTextContent(''); setResult(null); setFrames([]); setError(null); }}
                                >
                                    <div className="tab-indicator"></div>
                                    <tab.icon size={20} />
                                    <span>{tab.label}</span>
                                </button>
                            ))}
                        </div>

                        <div className="upload-section">
                            {activeTab === 'text' ? (
                                <div className="text-input-wrapper">
                                    <div className="corner-bracket top-left"></div>
                                    <div className="corner-bracket top-right"></div>
                                    <div className="corner-bracket bottom-left"></div>
                                    <div className="corner-bracket bottom-right"></div>
                                    <textarea
                                        className="text-input"
                                        placeholder="> PASTE_TEXT_CONTENT_HERE..."
                                        rows={8}
                                        value={textContent}
                                        onChange={(e) => setTextContent(e.target.value)}
                                    ></textarea>
                                </div>
                            ) : (
                                <div className={`drop-zone ${file ? 'has-file' : ''}`}>
                                    <div className="scan-grid"></div>
                                    <input type="file" id="file-upload" className="file-input" onChange={handleFileChange} accept={activeTab === 'video' ? "video/*" : "image/*,video/*,audio/*"} />
                                    <label htmlFor="file-upload" className="drop-label">
                                        <div className="upload-icon-circle">
                                            {isAnalyzing ? (
                                                <Activity size={40} className="animate-pulse" />
                                            ) : (
                                                <UploadCloud size={40} className="upload-icon" />
                                            )}
                                        </div>
                                        {file ? (
                                            <div className="file-info">
                                                <span className="file-name">{file.name}</span>
                                                <span className="change-file">CHANGE_FILE</span>
                                            </div>
                                        ) : (
                                            <div className="upload-prompt">
                                                <span className="prompt-main">DROP_FILE_HERE</span>
                                                <span className="prompt-sub">OR CLICK TO UPLOAD</span>
                                            </div>
                                        )}
                                    </label>
                                </div>
                            )}

                            {error && (
                                <div className="error-message">
                                    <AlertCircle size={20} />
                                    <span>{error}</span>
                                </div>
                            )}

                            <div className="action-area">
                                <button
                                    className={`btn-primary analyze-btn ${isAnalyzing ? 'loading' : ''}`}
                                    onClick={handleAnalyze}
                                    disabled={(!file && activeTab !== 'text') || (activeTab === 'text' && !textContent.trim()) || isAnalyzing}
                                >
                                    {isAnalyzing ? (
                                        <>
                                            <Scan className="spin-icon" size={18} /> PROCESSING_DATA...
                                        </>
                                    ) : (
                                        <>
                                            <Scan size={18} /> RUN_DIAGNOSTICS
                                        </>
                                    )}
                                </button>
                            </div>
                        </div>
                    </div>
                </div>

                {result && (
                    <div className="result-section animate-fade-in">
                        <div className={`result-card glass-panel ${result.isFake ? 'danger' : 'safe'}`}>
                            <div className="result-header">
                                <div className="status-icon">
                                    {result.isFake ? <AlertTriangle size={32} /> : <CheckCircle2 size={32} />}
                                </div>
                                <div className="status-text">
                                    <h2>{result.isFake ? 'ANOMALY DETECTED' : 'INTEGRITY VERIFIED'}</h2>
                                    <div className="confidence-bar-wrapper">
                                        <div className="confidence-label">CONFIDENCE_LEVEL: <strong>{result.score}%</strong></div>
                                        <div className="confidence-track">
                                            <div
                                                className="confidence-fill"
                                                style={{ width: `${result.score}%`, background: result.isFake ? 'var(--danger)' : 'var(--success)' }}
                                            ></div>
                                        </div>
                                    </div>
                                </div>
                                <button className="download-report-btn" onClick={() => window.print()}>
                                    <FileText size={18} />
                                    <span>EXPORT_REPORT</span>
                                </button>
                            </div>

                            <div className="result-body">
                                <div className="report-section">
                                    <h3 className="tech-header">ANALYSIS_SUMMARY</h3>
                                    <p className="tech-desc">{result.details}</p>

                                    {result.heatmapUrl && (
                                        <div className="heatmap-section animate-fade-in delay-200">
                                            <h4 className="subsection-title"><Activity size={16} /> FORENSIC_HEATMAP</h4>
                                            <p className="subsection-desc">
                                                Thermal overlay indicating regions of potential manipulation.
                                            </p>
                                            <div className="heatmap-container">
                                                <ComparisonSlider
                                                    original={result.originalUrl || URL.createObjectURL(file)}
                                                    overlay={`http://localhost:5000${result.heatmapUrl}`}
                                                />
                                            </div>
                                        </div>
                                    )}

                                    {activeTab === 'audio' && (
                                        <div className="audio-section animate-fade-in delay-200">
                                            <h4 className="subsection-title"><Mic size={16} /> AUDIO_SPECTRUM</h4>
                                            <p className="subsection-desc">
                                                Visualizing frequency anomalies and synthetic patterns.
                                            </p>
                                            <AudioVisualizer audioUrl={file ? URL.createObjectURL(file) : null} />
                                        </div>
                                    )}

                                    <div className="meta-grid">
                                        <div className="meta-item">
                                            <span className="label">ARTIFACTS</span>
                                            <span className="value">{result.isFake ? 'DETECTED' : 'NONE'}</span>
                                        </div>
                                        <div className="meta-item">
                                            <span className="label">RESOLUTION</span>
                                            <span className="value">{result.metadata?.resolution || 'N/A'}</span>
                                        </div>
                                        <div className="meta-item">
                                            <span className="label">MODEL</span>
                                            <span className="value">RESNET-50</span>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {frames.length > 0 && (
                                <div className="frames-section">
                                    <h3 className="tech-header">SUSPICIOUS_FRAMES</h3>
                                    <div className="frames-grid">
                                        {frames.map((frame) => (
                                            <div key={frame.id} className="frame-card">
                                                <div className="frame-image">
                                                    <img src={frame.url} alt={`Frame at ${frame.time}`} />
                                                    <span className="frame-time">{frame.time}</span>
                                                </div>
                                                <div className="frame-info">
                                                    <span className="frame-status">SUSPICIOUS</span>
                                                    <span className="frame-conf">{frame.confidence}%</span>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};

export default Detector;
