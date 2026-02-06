import React from 'react';
import { Link } from 'react-router-dom';
import { Shield, CheckCircle, Zap, Lock, ArrowRight, Activity, Globe } from 'lucide-react';
import './Hero.css';

const Hero = () => {
    return (
        <section className="hero">
            <div className="hero-bg-glow"></div>
            <div className="hero-grid-overlay"></div>

            <div className="container hero-content">
                <div className="hero-text animate-fade-in">
                    <div className="hero-badge">
                        <span className="badge-dot"></span>
                        <span className="badge-text">SYSTEM ONLINE // V.2.0.4</span>
                    </div>
                    <h1 className="hero-title">
                        DEEPFAKE <br />
                        <span className="gradient-text glitch-effect" data-text="DETECTION">DETECTION</span>
                    </h1>
                    <p className="hero-subtitle delay-100">
                        Advanced forensic analysis for the digital age.
                        Verify authenticity with military-grade AI algorithms in real-time.
                    </p>
                    <div className="hero-actions delay-200">
                        <Link to="/detect" className="btn-primary btn-lg">
                            INITIALIZE SCAN <ArrowRight size={18} style={{ marginLeft: '8px' }} />
                        </Link>
                        <Link to="/about" className="btn-outline btn-lg">
                            SYSTEM PROTOCOLS
                        </Link>
                    </div>

                    <div className="hero-stats delay-300">
                        <div className="stat-item">
                            <span className="stat-val">99.9%</span>
                            <span className="stat-label">ACCURACY</span>
                        </div>
                        <div className="stat-divider"></div>
                        <div className="stat-item">
                            <span className="stat-val">0.4s</span>
                            <span className="stat-label">LATENCY</span>
                        </div>
                        <div className="stat-divider"></div>
                        <div className="stat-item">
                            <span className="stat-val">24/7</span>
                            <span className="stat-label">MONITORING</span>
                        </div>
                    </div>
                </div>

                <div className="hero-visual animate-fade-in delay-200">
                    <div className="hologram-container">
                        <div className="hologram-ring ring-1"></div>
                        <div className="hologram-ring ring-2"></div>
                        <div className="hologram-ring ring-3"></div>

                        <div className="cyber-card glass-panel">
                            <div className="card-header-tech">
                                <Activity size={18} className="text-accent" />
                                <span className="tech-font">LIVE_ANALYSIS_FEED</span>
                                <div className="status-dot blink"></div>
                            </div>

                            <div className="card-body-tech">
                                <div className="scan-line"></div>
                                <div className="tech-row">
                                    <span className="tech-label">TARGET_ID:</span>
                                    <span className="tech-value">XJ-9021</span>
                                </div>
                                <div className="tech-row">
                                    <span className="tech-label">INTEGRITY:</span>
                                    <span className="tech-value text-success">VERIFIED</span>
                                </div>

                                <div className="waveform-visual">
                                    {[...Array(12)].map((_, i) => (
                                        <div key={i} className="wave-bar" style={{ animationDelay: `${i * 0.1}s` }}></div>
                                    ))}
                                </div>

                                <div className="tech-metrics">
                                    <div className="metric-box">
                                        <span className="metric-label">AUDIO</span>
                                        <div className="metric-bar"><div className="metric-fill" style={{ width: '92%' }}></div></div>
                                    </div>
                                    <div className="metric-box">
                                        <span className="metric-label">VIDEO</span>
                                        <div className="metric-bar"><div className="metric-fill" style={{ width: '98%' }}></div></div>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Floating Elements */}
                        <div className="float-badge badge-top glass">
                            <Shield size={16} className="text-primary" />
                            <span>SECURE</span>
                        </div>
                        <div className="float-badge badge-bottom glass">
                            <Globe size={16} className="text-accent" />
                            <span>GLOBAL_NET</span>
                        </div>
                    </div>
                </div>
            </div>
        </section>
    );
};

export default Hero;
