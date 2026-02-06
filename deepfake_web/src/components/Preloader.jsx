import React, { useState, useEffect } from 'react';
import { Shield, Cpu, Network, Zap } from 'lucide-react';
import './Preloader.css';

const Preloader = ({ onComplete }) => {
    const [phase, setPhase] = useState('VOID'); // VOID, IGNITION, GENESIS, BIG_BANG

    useEffect(() => {
        const sequence = async () => {
            // Phase 1: The Void (Singularity)
            await new Promise(r => setTimeout(r, 500));
            setPhase('IGNITION');

            // Phase 2: Ignition (Expansion of Reality)
            await new Promise(r => setTimeout(r, 1200));
            setPhase('GENESIS');

            // Phase 3: Genesis (Critical Mass)
            await new Promise(r => setTimeout(r, 800));
            setPhase('BIG_BANG');

            // Phase 4: The Big Bang (Reveal)
            await new Promise(r => setTimeout(r, 400));
            if (onComplete) onComplete();
        };

        sequence();
    }, [onComplete]);

    return (
        <div className={`genesis-container ${phase === 'BIG_BANG' ? 'vanish' : ''}`}>
            <div className="genesis-scene">

                {/* Layer 1: The Reality Grid (3D Wireframe) */}
                <div className={`reality-grid ${phase}`}>
                    <div className="grid-plane plane-x"></div>
                    <div className="grid-plane plane-y"></div>
                    <div className="grid-plane plane-z"></div>
                </div>

                {/* Layer 2: The Singularity Core */}
                <div className={`singularity-core ${phase}`}>
                    <div className="core-energy"></div>
                    <div className="event-horizon"></div>
                </div>

                {/* Layer 3: Orbital Data Streams */}
                <div className={`orbital-system ${phase}`}>
                    <div className="orbit-ring ring-1"></div>
                    <div className="orbit-ring ring-2"></div>
                    <div className="orbit-ring ring-3"></div>

                    {/* Floating Artifacts */}
                    <div className="artifact a1"><Cpu size={20} /></div>
                    <div className="artifact a2"><Network size={20} /></div>
                    <div className="artifact a3"><Zap size={20} /></div>
                </div>

                {/* Layer 4: The Brand Manifestation */}
                <div className={`brand-manifest ${phase}`}>
                    <Shield size={64} className="manifest-icon" />
                    <div className="manifest-text">
                        <span className="glitch-char">S</span>
                        <span className="glitch-char">Y</span>
                        <span className="glitch-char">S</span>
                        <span className="glitch-char">T</span>
                        <span className="glitch-char">E</span>
                        <span className="glitch-char">M</span>
                    </div>
                </div>

                {/* Layer 5: The Shockwave */}
                <div className={`genesis-shockwave ${phase}`}></div>
            </div>
        </div>
    );
};

export default Preloader;
