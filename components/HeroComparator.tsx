
import React, { useState, useRef, useCallback, useEffect } from 'react';
import { ArrowsRightLeftIcon } from './Icons';

interface HeroComparatorProps {
  before: string;
  after: string;
}

const HeroComparator: React.FC<HeroComparatorProps> = ({ before, after }) => {
  const [sliderPosition, setSliderPosition] = useState(50);
  const [isDragging, setIsDragging] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  const handleMove = useCallback((clientX: number) => {
    if (!containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    let newPosition = ((clientX - rect.left) / rect.width) * 100;
    newPosition = Math.max(0, Math.min(100, newPosition));
    setSliderPosition(newPosition);
  }, []);

  const handleMouseDown = (e: React.MouseEvent) => {
    e.preventDefault();
    handleMove(e.clientX);
    setIsDragging(true);
  };

  const handleTouchStart = (e: React.TouchEvent) => {
    handleMove(e.touches[0].clientX);
    setIsDragging(true);
  };

  const handleMouseUp = useCallback(() => {
    setIsDragging(false);
  }, []);

  const handleTouchEnd = useCallback(() => {
    setIsDragging(false);
  }, []);

  const handleMouseMove = useCallback((e: MouseEvent) => {
    if (isDragging) {
      handleMove(e.clientX);
    }
  }, [isDragging, handleMove]);

  const handleTouchMove = useCallback((e: TouchEvent) => {
    if (isDragging) {
      handleMove(e.touches[0].clientX);
    }
  }, [isDragging, handleMove]);

  useEffect(() => {
    const currentRef = containerRef.current;
    if (currentRef) {
      window.addEventListener('mousemove', handleMouseMove);
      window.addEventListener('mouseup', handleMouseUp);
      currentRef.addEventListener('touchmove', handleTouchMove);
      currentRef.addEventListener('touchend', handleTouchEnd);
    }

    return () => {
        if (currentRef) {
            window.removeEventListener('mousemove', handleMouseMove);
            window.removeEventListener('mouseup', handleMouseUp);
            currentRef.removeEventListener('touchmove', handleTouchMove);
            currentRef.removeEventListener('touchend', handleTouchEnd);
        }
    };
  }, [handleMouseMove, handleMouseUp, handleTouchMove, handleTouchEnd]);

  return (
    <div
      ref={containerRef}
      className="relative w-full aspect-video select-none overflow-hidden rounded-lg cursor-ew-resize group"
      onMouseDown={handleMouseDown}
      onTouchStart={handleTouchStart}
    >
      <img
        src={after}
        alt="Enhanced food photography"
        className="absolute inset-0 w-full h-full object-cover pointer-events-none"
        draggable={false}
      />
      
      <div
        className="absolute inset-0 w-full h-full pointer-events-none overflow-hidden"
        style={{ width: `${sliderPosition}%`}}
      >
        <img
          src={before}
          alt="Original food photography"
          className="absolute inset-0 w-full h-full object-cover max-w-none"
          style={{ width: '100vw', maxWidth: 'initial' }}
          draggable={false}
        />
        <div className="absolute top-2 left-2 px-3 py-1 bg-black/50 text-white text-sm font-semibold rounded-full backdrop-blur-sm pointer-events-none">
            Before
        </div>
      </div>
      
       <div className="absolute top-2 right-2 px-3 py-1 bg-black/50 text-white text-sm font-semibold rounded-full backdrop-blur-sm pointer-events-none"
        style={{
            opacity: sliderPosition < 85 ? 1 : 0, // Hide when slider is far right
            transition: 'opacity 0.2s'
        }}
       >
        After
      </div>

      <div
        className="absolute top-0 bottom-0 w-1 bg-white/80 backdrop-blur-sm shadow-2xl cursor-ew-resize pointer-events-none"
        style={{ left: `${sliderPosition}%`, transform: 'translateX(-50%)' }}
      >
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-10 h-10 bg-white dark:bg-slate-800 rounded-full flex items-center justify-center shadow-lg border-2 border-slate-200 dark:border-slate-700 transition-transform group-hover:scale-110">
          <ArrowsRightLeftIcon className="w-5 h-5 text-orange-600 dark:text-orange-400" />
        </div>
      </div>
    </div>
  );
};

export default HeroComparator;