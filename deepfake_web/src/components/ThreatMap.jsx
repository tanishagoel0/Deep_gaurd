import React, { useEffect, useRef, useState } from 'react';
import { Globe, ShieldAlert, Activity } from 'lucide-react';
import './ThreatMap.css';

const ThreatMap = () => {
    const [threats, setThreats] = useState([]);

    // Generate random threats
    useEffect(() => {
        const interval = setInterval(() => {
            const newThreat = {
                id: Date.now(),
                x: Math.random() * 100, // percentage
                y: Math.random() * 100, // percentage
                size: Math.random() * 10 + 5,
                type: Math.random() > 0.5 ? 'deepfake' : 'authentic',
                timestamp: new Date().toLocaleTimeString()
            };
            setThreats(prev => [...prev.slice(-19), newThreat]);
        }, 2000);

        return () => clearInterval(interval);
    }, []);

    return (
        <div className="threat-map-container glass-panel">
            <div className="map-header">
                <div className="header-title">
                    <Globe className="text-primary" size={24} />
                    <h3>GLOBAL_THREAT_MONITOR</h3>
                </div>
                <div className="live-indicator">
                    <span className="pulse-dot"></span>
                    LIVE_FEED
                </div>
            </div>

            <div className="map-visualizer">
                <div className="map-grid-overlay"></div>
                <div className="map-scan-line"></div>

                {/* Abstract World Map Background (SVG) */}
                <svg className="world-map-svg" viewBox="0 0 1000 500" xmlns="http://www.w3.org/2000/svg">
                    <path d="M150,150 Q200,100 250,150 T350,150 T450,150" fill="none" stroke="rgba(6, 182, 212, 0.2)" strokeWidth="2" />
                    {/* Simplified continents for visual effect */}
                    <path d="M200,100 L220,120 L250,110 L230,80 Z" fill="rgba(6, 182, 212, 0.1)" /> {/* NA */}
                    <path d="M450,100 L480,120 L500,100 L470,80 Z" fill="rgba(6, 182, 212, 0.1)" /> {/* EU */}
                    <path d="M650,150 L680,180 L700,150 L670,120 Z" fill="rgba(6, 182, 212, 0.1)" /> {/* ASIA */}
                    {/* Tech markers */}
                    <circle cx="200" cy="300" r="2" fill="rgba(255,255,255,0.5)" />
                    <circle cx="500" cy="200" r="2" fill="rgba(255,255,255,0.5)" />
                    <circle cx="800" cy="400" r="2" fill="rgba(255,255,255,0.5)" />
                </svg>

                {/* Threat Pings */}
                {threats.map(threat => (
                    <div
                        key={threat.id}
                        className={`threat-ping ${threat.type}`}
                        style={{ left: `${threat.x}%`, top: `${threat.y}%` }}
                    >
                        <div className="ping-ring"></div>
                        <div className="ping-dot"></div>
                        <div className="ping-label">
                            {threat.type === 'deepfake' ? '⚠️ DETECTED' : '✅ VERIFIED'}
                            <span className="ping-time">{threat.timestamp}</span>
                        </div>
                    </div>
                ))}
            </div>

            <div className="map-stats">
                <div className="stat-item">
                    <span className="stat-value">24,592</span>
                    <span className="stat-label">SCANS_TODAY</span>
                </div>
                <div className="stat-divider"></div>
                <div className="stat-item">
                    <span className="stat-value danger">1,204</span>
                    <span className="stat-label">THREATS_BLOCKED</span>
                </div>
                <div className="stat-divider"></div>
                <div className="stat-item">
                    <span className="stat-value success">99.9%</span>
                    <span className="stat-label">ACCURACY</span>
                </div>
            </div>
        </div>
    );
};

export default ThreatMap;
