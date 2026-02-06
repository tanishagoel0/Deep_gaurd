import React from 'react';
import { Shield, Users, Globe, Lock, Cpu, Network, Database, Code, Activity } from 'lucide-react';
import './About.css';

const About = () => {
    return (
        <div className="about-page">
            <div className="container">
                <div className="about-header text-center">
                    <div className="header-badge">SYSTEM_INFO // ARCHITECTURE</div>
                    <h1 className="section-title">CORE <span className="text-primary">PROTOCOLS</span></h1>
                    <p className="section-subtitle">Restoring digital trust through advanced neural network analysis.</p>
                </div>

                <div className="bento-grid">
                    {/* Main Mission Card - Large */}
                    <div className="bento-card mission-card glass-panel">
                        <div className="card-header">
                            <Shield className="text-primary" size={24} />
                            <h3>MISSION_DIRECTIVE</h3>
                        </div>
                        <p className="card-desc">
                            To deploy military-grade algorithms capable of detecting synthetic media manipulation with 99.9% accuracy, protecting democratic integrity and personal reputation across international digital borders.
                        </p>
                        <div className="tech-decoration-corner"></div>
                    </div>

                    {/* Stats Card - Medium */}
                    <div className="bento-card stats-card glass-panel">
                        <div className="stat-row">
                            <div className="stat-number">99.9%</div>
                            <div className="stat-label">ACCURACY</div>
                        </div>
                        <div className="stat-row">
                            <div className="stat-number">50ms</div>
                            <div className="stat-label">LATENCY</div>
                        </div>
                    </div>

                    {/* Team Card - Medium */}
                    <div className="bento-card team-card glass-panel">
                        <div className="card-header">
                            <Users className="text-accent" size={24} />
                            <h3>OPERATIVES</h3>
                        </div>
                        <p className="card-desc">Elite AI researchers & cybersecurity experts.</p>
                        <div className="team-avatars">
                            <div className="avatar">AI</div>
                            <div className="avatar">SEC</div>
                            <div className="avatar">DEV</div>
                        </div>
                    </div>

                    {/* Tech Specs - Wide */}
                    <div className="bento-card specs-card glass-panel">
                        <div className="card-header">
                            <Cpu className="text-success" size={24} />
                            <h3>NEURAL_ENGINE_SPECS</h3>
                        </div>
                        <div className="specs-grid-mini">
                            <div className="spec-mini">
                                <Lock size={16} />
                                <span>ARTIFACT_SCAN</span>
                            </div>
                            <div className="spec-mini">
                                <Activity size={16} />
                                <span>BIO_SIGNAL</span>
                            </div>
                            <div className="spec-mini">
                                <Network size={16} />
                                <span>AUDIO_SPECTRO</span>
                            </div>
                            <div className="spec-mini">
                                <Code size={16} />
                                <span>SEMANTIC_LLM</span>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default About;
