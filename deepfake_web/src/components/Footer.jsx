import React from 'react';
import { Github, Twitter, Linkedin, Server, ShieldCheck, Activity } from 'lucide-react';
import './Footer.css';

const Footer = () => {
    return (
        <footer className="footer">
            <div className="container footer-content">
                <div className="footer-brand">
                    <div className="brand-logo">
                        <ShieldCheck size={24} className="text-primary" />
                        <span>DEEPGUARD_AI</span>
                    </div>
                    <p className="brand-desc">
                        Advanced neural network forensics for the verification of digital media integrity.
                    </p>
                    <div className="system-status">
                        <div className="status-item">
                            <div className="status-dot success"></div>
                            <span>SYSTEM: ONLINE</span>
                        </div>
                        <div className="status-item">
                            <div className="status-dot success"></div>
                            <span>DB: CONNECTED</span>
                        </div>
                    </div>
                </div>

                <div className="footer-links">
                    <div className="link-group">
                        <h4>PROTOCOLS</h4>
                        <a href="#">PRIVACY_POLICY</a>
                        <a href="#">TERMS_OF_SERVICE</a>
                        <a href="#">API_DOCS</a>
                    </div>
                    <div className="link-group">
                        <h4>NETWORK</h4>
                        <div className="social-links">
                            <a href="#" className="social-link"><Github size={18} /></a>
                            <a href="#" className="social-link"><Twitter size={18} /></a>
                            <a href="#" className="social-link"><Linkedin size={18} /></a>
                        </div>
                    </div>
                </div>
            </div>

            <div className="footer-bottom">
                <div className="container bottom-content">
                    <p>&copy; 2024 DEEPGUARD_AI // ALL_RIGHTS_RESERVED</p>
                    <div className="server-info">
                        <Server size={14} />
                        <span>SERVER_ID: US-EAST-1A</span>
                        <Activity size={14} className="text-success" />
                        <span>LATENCY: 12ms</span>
                    </div>
                </div>
            </div>
        </footer>
    );
};

export default Footer;
