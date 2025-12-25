
import React, { useState, useEffect } from 'react';

interface CalibrationOverlayProps {
  onComplete: () => void;
}

const CalibrationOverlay: React.FC<CalibrationOverlayProps> = ({ onComplete }) => {
  const [pointIndex, setPointIndex] = useState(0);
  const [clicksPerPoint, setClicksPerPoint] = useState(0);

  const points = [
    { x: '10%', y: '10%' },
    { x: '50%', y: '10%' },
    { x: '90%', y: '10%' },
    { x: '10%', y: '50%' },
    { x: '50%', y: '50%' },
    { x: '90%', y: '50%' },
    { x: '10%', y: '90%' },
    { x: '50%', y: '90%' },
    { x: '90%', y: '90%' },
  ];

  const handleClick = () => {
    if (clicksPerPoint < 4) {
      setClicksPerPoint(prev => prev + 1);
    } else {
      if (pointIndex < points.length - 1) {
        setPointIndex(prev => prev + 1);
        setClicksPerPoint(0);
      } else {
        onComplete();
      }
    }
  };

  return (
    <div className="fixed inset-0 bg-black/80 z-[10000] flex items-center justify-center">
      <div className="text-center text-white mb-8 absolute top-20 w-full">
        <h2 className="text-3xl font-bold mb-2">Eye Tracking Calibration</h2>
        <p className="text-neutral-400">Click the red point 5 times while looking directly at it.</p>
        <p className="text-blue-400 mt-2 font-mono">Point {pointIndex + 1} of {points.length}</p>
      </div>

      <button
        onClick={handleClick}
        className="absolute w-12 h-12 bg-red-600 rounded-full border-4 border-white shadow-[0_0_30px_rgba(220,38,38,0.5)] transform -translate-x-1/2 -translate-y-1/2 transition-all hover:scale-110 active:scale-95 flex items-center justify-center font-bold"
        style={{ 
          left: points[pointIndex].x, 
          top: points[pointIndex].y 
        }}
      >
        {5 - clicksPerPoint}
      </button>

      <div className="absolute bottom-10 text-neutral-600 text-sm">
        Ensure your face is well-lit and you stay still during this process.
      </div>
    </div>
  );
};

export default CalibrationOverlay;
