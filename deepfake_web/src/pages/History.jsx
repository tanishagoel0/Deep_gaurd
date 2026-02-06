import React from 'react';
import { Clock, FileVideo, FileImage, FileAudio, CheckCircle, AlertTriangle, FileText, Search, Filter } from 'lucide-react';
import './History.css';

const History = () => {
    // Mock data
    const historyData = [
        { id: 'LOG-8921', type: 'video', name: 'interview_clip_01.mp4', date: '2024-03-15 14:30:22', result: 'fake', score: 98.5 },
        { id: 'LOG-8920', type: 'image', name: 'profile_pic_hq.jpg', date: '2024-03-14 09:15:11', result: 'real', score: 12.3 },
        { id: 'LOG-8919', type: 'audio', name: 'voicemail_recording.mp3', date: '2024-03-12 18:45:00', result: 'fake', score: 89.1 },
        { id: 'LOG-8918', type: 'text', name: 'news_article_snippet.txt', date: '2024-03-10 11:20:33', result: 'real', score: 5.4 },
    ];

    const getIcon = (type) => {
        switch (type) {
            case 'video': return <FileVideo size={16} />;
            case 'image': return <FileImage size={16} />;
            case 'audio': return <FileAudio size={16} />;
            case 'text': return <FileText size={16} />;
            default: return <Clock size={16} />;
        }
    };

    return (
        <div className="history-page">
            <div className="container">
                <div className="history-header">
                    <div className="header-badge">DATABASE // ACCESS_LOGS</div>
                    <h1 className="section-title">SECURITY <span className="text-primary">LOGS</span></h1>
                </div>

                <div className="log-interface glass-panel">
                    {/* Toolbar */}
                    <div className="log-toolbar">
                        <div className="search-box">
                            <Search size={16} className="text-muted" />
                            <input type="text" placeholder="SEARCH_LOGS..." />
                        </div>
                        <div className="filter-box">
                            <Filter size={16} className="text-muted" />
                            <span>FILTER: ALL</span>
                        </div>
                    </div>

                    {/* Table Header */}
                    <div className="log-table-header">
                        <div className="col-id">LOG_ID</div>
                        <div className="col-file">FILE_NAME</div>
                        <div className="col-type">TYPE</div>
                        <div className="col-date">TIMESTAMP</div>
                        <div className="col-status">INTEGRITY</div>
                        <div className="col-score">THREAT_LVL</div>
                        <div className="col-action">ACTION</div>
                    </div>

                    {/* Table Body */}
                    <div className="log-table-body">
                        {historyData.map((item) => (
                            <div key={item.id} className="log-row">
                                <div className="col-id font-mono text-accent">{item.id}</div>
                                <div className="col-file">
                                    {getIcon(item.type)}
                                    <span>{item.name}</span>
                                </div>
                                <div className="col-type font-mono">{item.type.toUpperCase()}</div>
                                <div className="col-date font-mono text-muted">{item.date}</div>
                                <div className="col-status">
                                    <span className={`status-badge ${item.result}`}>
                                        {item.result === 'fake' ? 'COMPROMISED' : 'VERIFIED'}
                                    </span>
                                </div>
                                <div className="col-score">
                                    <div className="score-indicator">
                                        <div
                                            className={`score-bar ${item.result}`}
                                            style={{ width: `${item.score}%` }}
                                        ></div>
                                    </div>
                                    <span className="font-mono">{item.score}%</span>
                                </div>
                                <div className="col-action">
                                    <button className="btn-icon">VIEW</button>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default History;
