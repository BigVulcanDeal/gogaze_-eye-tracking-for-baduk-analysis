
import React from 'react';
import { Player, Fixation } from '../types';

interface GoBoardProps {
  size: number;
  grid: Player[][];
  onPlaceStone: (r: number, c: number, player: 'black' | 'white') => void;
  isInteractive: boolean;
  fixations?: Fixation[];
}

const GoBoard: React.FC<GoBoardProps> = ({ size, grid, onPlaceStone, isInteractive, fixations = [] }) => {
  const [activeColor, setActiveColor] = React.useState<'black' | 'white'>('black');
  const boardRef = React.useRef<HTMLDivElement>(null);

  const starPoints = size === 19 ? [3, 9, 15] : size === 13 ? [3, 6, 9] : [2, 4, 6];

  return (
    <div className="flex flex-col items-center gap-6 select-none">
      {isInteractive && (
        <div className="flex gap-4 p-2 bg-neutral-800 rounded-lg shadow-inner">
          <button 
            onClick={() => setActiveColor('black')}
            className={`w-10 h-10 rounded-full border-2 transition-all ${activeColor === 'black' ? 'bg-black border-white scale-110 shadow-lg' : 'bg-neutral-600 border-transparent opacity-50'}`}
          />
          <button 
            onClick={() => setActiveColor('white')}
            className={`w-10 h-10 rounded-full border-2 transition-all ${activeColor === 'white' ? 'bg-white border-black scale-110 shadow-lg' : 'bg-neutral-400 border-transparent opacity-50'}`}
          />
        </div>
      )}

      <div 
        ref={boardRef}
        className="relative bg-[#DBA159] p-4 rounded-sm shadow-2xl border-4 border-[#8B5A2B]"
        style={{ width: 'fit-content' }}
      >
        {/* Real-time Fixation Overlays */}
        <div className="absolute inset-0 pointer-events-none z-30 overflow-hidden">
          {fixations.map((f, i) => (
            <div 
              key={i}
              className="absolute bg-blue-500/20 border border-blue-400/50 rounded-full shadow-[0_0_15px_rgba(59,130,246,0.3)] animate-pulse"
              style={{
                left: f.x,
                top: f.y,
                width: Math.min(Math.max(f.duration / 5, 40), 120),
                height: Math.min(Math.max(f.duration / 5, 40), 120),
                transform: 'translate(-50%, -50%)',
                // Adjusting coordinate space manually because WebGazer is screen-relative
                position: 'fixed' 
              }}
            />
          ))}
        </div>

        <div 
          className="grid relative z-10"
          style={{ 
            gridTemplateColumns: `repeat(${size}, 32px)`,
            gridTemplateRows: `repeat(${size}, 32px)`
          }}
        >
          {Array.from({ length: size * size }).map((_, i) => {
            const r = Math.floor(i / size);
            const c = i % size;
            const stone = grid[r][c];
            const isStarPoint = starPoints.includes(r) && starPoints.includes(c);

            return (
              <div 
                key={i} 
                className="relative flex items-center justify-center cursor-pointer group"
                onClick={() => isInteractive && onPlaceStone(r, c, activeColor)}
              >
                {/* Grid Lines */}
                <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                  <div className={`h-[1.5px] bg-black opacity-30 ${c === 0 ? 'w-1/2 ml-auto' : c === size - 1 ? 'w-1/2 mr-auto' : 'w-full'}`} />
                </div>
                <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                  <div className={`w-[1.5px] bg-black opacity-30 ${r === 0 ? 'h-1/2 mt-auto' : r === size - 1 ? 'h-1/2 mb-auto' : 'h-full'}`} />
                </div>

                {/* Star Point */}
                {isStarPoint && (
                  <div className="absolute w-2 h-2 bg-black rounded-full pointer-events-none" />
                )}

                {/* Stone */}
                {stone && (
                  <div className={`z-10 w-[28px] h-[28px] rounded-full shadow-md transform transition-transform ${stone === 'black' ? 'bg-gradient-to-br from-neutral-700 to-black' : 'bg-gradient-to-br from-white to-neutral-200'} shadow-black/50`} />
                )}

                {/* Preview Stone */}
                {!stone && isInteractive && (
                  <div className={`z-10 w-[28px] h-[28px] rounded-full opacity-0 group-hover:opacity-40 transition-opacity pointer-events-none ${activeColor === 'black' ? 'bg-black' : 'bg-white'}`} />
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default GoBoard;
