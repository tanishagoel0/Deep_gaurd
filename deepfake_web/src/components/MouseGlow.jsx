import React, { useEffect, useState } from 'react';
import './MouseGlow.css';

const MouseGlow = () => {
    const [position, setPosition] = useState({ x: 0, y: 0 });
    const [isHovering, setIsHovering] = useState(false);

    useEffect(() => {
        const handleMouseMove = (e) => {
            setPosition({ x: e.clientX, y: e.clientY });

            // Check if hovering over interactive elements
            const target = e.target;
            const isInteractive = target.tagName === 'BUTTON' || target.tagName === 'A' || target.closest('.interactive');
            setIsHovering(!!isInteractive);
        };

        window.addEventListener('mousemove', handleMouseMove);
        return () => window.removeEventListener('mousemove', handleMouseMove);
    }, []);

    return (
        <>
            <div
                className={`mouse-glow ${isHovering ? 'hover' : ''}`}
                style={{
                    left: `${position.x}px`,
                    top: `${position.y}px`
                }}
            />
            <div
                className="mouse-cursor-dot"
                style={{
                    left: `${position.x}px`,
                    top: `${position.y}px`
                }}
            />
        </>
    );
};

export default MouseGlow;
