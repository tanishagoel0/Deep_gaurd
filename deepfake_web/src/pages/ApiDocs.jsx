import React from 'react';
import { Code, Terminal, Copy } from 'lucide-react';
import './ApiDocs.css';

const ApiDocs = () => {
    const copyToClipboard = (text) => {
        navigator.clipboard.writeText(text);
        // Could add a toast notification here
    };

    return (
        <div className="api-page">
            <div className="container">
                <div className="api-header">
                    <h1 className="section-title">Developer <span className="gradient-text">API</span></h1>
                    <p className="section-subtitle">Integrate DeepGuard's detection capabilities directly into your applications.</p>
                </div>

                <div className="api-content">
                    <div className="api-sidebar glass">
                        <h3>Documentation</h3>
                        <ul>
                            <li><a href="#authentication" className="active">Authentication</a></li>
                            <li><a href="#endpoints">Endpoints</a></li>
                            <li><a href="#models">Models</a></li>
                            <li><a href="#errors">Error Handling</a></li>
                        </ul>
                    </div>

                    <div className="api-main">
                        <section id="authentication" className="doc-section glass">
                            <h2>Authentication</h2>
                            <p>All API requests require an API key to be included in the header.</p>
                            <div className="code-block">
                                <div className="code-header">
                                    <span>Headers</span>
                                    <button onClick={() => copyToClipboard('Authorization: Bearer YOUR_API_KEY')}><Copy size={16} /></button>
                                </div>
                                <pre>Authorization: Bearer YOUR_API_KEY</pre>
                            </div>
                        </section>

                        <section id="endpoints" className="doc-section glass">
                            <h2>Endpoints</h2>

                            <div className="endpoint-card">
                                <div className="endpoint-header">
                                    <span className="method post">POST</span>
                                    <span className="url">/v1/detect/image</span>
                                </div>
                                <p>Analyze an image for deepfake artifacts.</p>
                                <div className="code-block">
                                    <div className="code-header">
                                        <span>cURL</span>
                                        <button onClick={() => copyToClipboard('curl -X POST ...')}><Copy size={16} /></button>
                                    </div>
                                    <pre>
                                        {`curl -X POST https://api.deepguard.ai/v1/detect/image \\
  -H "Authorization: Bearer YOUR_API_KEY" \\
  -F "file=@image.jpg"`}
                                    </pre>
                                </div>
                            </div>

                            <div className="endpoint-card">
                                <div className="endpoint-header">
                                    <span className="method post">POST</span>
                                    <span className="url">/v1/detect/video</span>
                                </div>
                                <p>Analyze a video file. Returns frame-by-frame analysis.</p>
                            </div>
                        </section>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default ApiDocs;
