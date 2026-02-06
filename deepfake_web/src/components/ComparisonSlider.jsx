import React, { useState, useRef, useEffect } from 'react';
import './ComparisonSlider.css';
import { MoveHorizontal } from 'lucide-react';

const ComparisonSlider = ({ original, overlay, labelOriginal = "Original", labelOverlay = "Forensic Heatmap" }) => {
    const [sliderPosition, setSliderPosition] = useState(50);
    const [isDragging, setIsDragging] = useState(false);
    const containerRef = useRef(null);

    const handleMouseDown = () => setIsDragging(true);
    const handleMouseUp = () => setIsDragging(false);

    const handleMouseMove = (e) => {
        if (!isDragging || !containerRef.current) return;

        const rect = containerRef.current.getBoundingClientRect();
        const x = Math.max(0, Math.min(e.clientX - rect.left, rect.width));
        const percentage = (x / rect.width) * 100;

        setSliderPosition(percentage);
    };

    // Touch support
    const handleTouchMove = (e) => {
        if (!isDragging || !containerRef.current) return;

        const rect = containerRef.current.getBoundingClientRect();
        const x = Math.max(0, Math.min(e.touches[0].clientX - rect.left, rect.width));
        const percentage = (x / rect.width) * 100;

        setSliderPosition(percentage);
    };

    useEffect(() => {
        document.addEventListener('mouseup', handleMouseUp);
        document.addEventListener('touchend', handleMouseUp);
        return () => {
            document.removeEventListener('mouseup', handleMouseUp);
            document.removeEventListener('touchend', handleMouseUp);
        };
    }, []);

    return (
        <div
            className="comparison-container"
            ref={containerRef}
            onMouseMove={handleMouseMove}
            onTouchMove={handleTouchMove}
        >
            <div className="image-layer original">
                <img src={original} alt="Original" />
                <span className="label">{labelOriginal}</span>
            </div>

            <div
                className="image-layer overlay"
                style={{ clipPath: `polygon(0 0, ${sliderPosition}% 0, ${sliderPosition}% 100%, 0 100%)` }}
            >
                <img src={overlay} alt="Overlay" />
                <span className="label">{labelOverlay}</span>
            </div>

            <div
                className="slider-handle"
                style={{ left: `${sliderPosition}%` }}
                onMouseDown={handleMouseDown}
                onTouchStart={handleMouseDown}
            >
                <div className="slider-line"></div>
                <div className="slider-button">
                    <MoveHorizontal size={20} />
                </div>
            </div>
        </div>
    );
};

export default ComparisonSlider;
