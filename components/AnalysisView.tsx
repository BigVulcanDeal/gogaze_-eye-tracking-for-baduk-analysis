
import React, { useEffect, useRef, useState } from 'react';
import { GazePoint, Player } from '../types';
import { processGazeData } from '../utils/eyeTrackingUtils';
import { GoogleGenAI } from "@google/genai";
import GoBoard from './GoBoard';

interface AnalysisViewProps {
  gazeHistory: GazePoint[];
  grid: Player[][];
  onReset: () => void;
  onDownload: () => void;
}

const AnalysisView: React.FC<AnalysisViewProps> = ({ gazeHistory, grid, onReset, onDownload }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [showHeatmap, setShowHeatmap] = useState(true);
  const [showFixations, setShowFixations] = useState(true);
  const [aiInsight, setAiInsight] = useState<string>('');
  const [loadingInsight, setLoadingInsight] = useState(false);

  const { fixations, saccades } = processGazeData(gazeHistory);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Clear
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    if (showHeatmap) {
      gazeHistory.forEach(point => {
        const gradient = ctx.createRadialGradient(point.x, point.y, 0, point.x, point.y, 30);
        gradient.addColorStop(0, 'rgba(255, 0, 0, 0.1)');
        gradient.addColorStop(1, 'rgba(255, 0, 0, 0)');
        ctx.fillStyle = gradient;
        ctx.fillRect(point.x - 30, point.y - 30, 60, 60);
      });
    }

    if (showFixations) {
      // Draw Saccades
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.4)';
      ctx.lineWidth = 1;
      saccades.forEach(s => {
        ctx.beginPath();
        ctx.moveTo(s.from.x, s.from.y);
        ctx.lineTo(s.to.x, s.to.y);
        ctx.stroke();
      });

      // Draw Fixations
      fixations.forEach((f, idx) => {
        const radius = Math.min(Math.max(f.duration / 10, 10), 50);
        ctx.beginPath();
        ctx.arc(f.x, f.y, radius, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(59, 130, 246, 0.4)';
        ctx.fill();
        ctx.strokeStyle = 'white';
        ctx.stroke();
        
        ctx.fillStyle = 'white';
        ctx.font = '10px Inter';
        ctx.textAlign = 'center';
        ctx.fillText((idx + 1).toString(), f.x, f.y + 4);
      });
    }
  }, [gazeHistory, showHeatmap, showFixations, fixations, saccades]);

  const generateAIInsight = async () => {
    setLoadingInsight(true);
    try {
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
      const summary = `
        Go Player Gaze Analysis:
        - Total duration: ${(gazeHistory[gazeHistory.length-1]?.timestamp - gazeHistory[0]?.timestamp) / 1000}s
        - Number of fixations: ${fixations.length}
        - Average fixation duration: ${fixations.reduce((a,b) => a + b.duration, 0) / fixations.length}ms
        - Board Size: ${grid.length}x${grid.length}
        
        Fixation coordinates (relative to screen):
        ${fixations.map((f, i) => `[${i+1}] x:${f.x.toFixed(0)}, y:${f.y.toFixed(0)}, dur:${f.duration}ms`).join('\n')}
      `;

      const response = await ai.models.generateContent({
        model: 'gemini-3-flash-preview',
        contents: `As an expert Go (Baduk) psychology researcher, analyze this gaze data summary of a player looking at a board position. 
        Focus on identifying potential "blind spots", areas of deep reading (high fixation density), and overall scanning efficiency. 
        Format as a professional report with bullet points.
        Data: ${summary}`,
        config: { temperature: 0.7 }
      });
      setAiInsight(response.text || "No insights generated.");
    } catch (err) {
      setAiInsight("Failed to connect to AI for analysis. Please check your network.");
    } finally {
      setLoadingInsight(false);
    }
  };

  return (
    <div className="w-full h-full flex flex-col gap-6 items-center p-4">
      <div className="w-full flex justify-between items-center mb-4">
        <div>
          <h2 className="text-2xl font-bold text-white">Trial Analysis</h2>
          <p className="text-neutral-400 text-sm">Reviewing {fixations.length} fixations across {gazeHistory.length} gaze samples.</p>
        </div>
        <div className="flex gap-3">
          <button 
            onClick={onDownload}
            className="px-4 py-2 bg-neutral-700 hover:bg-neutral-600 rounded-lg text-sm font-semibold transition-all flex items-center gap-2"
          >
            📥 Export for Python
          </button>
          <button 
            onClick={generateAIInsight}
            disabled={loadingInsight}
            className="px-4 py-2 bg-purple-600 hover:bg-purple-500 rounded-lg text-sm font-semibold transition-all flex items-center gap-2 disabled:opacity-50"
          >
            {loadingInsight ? '✨ Thinking...' : '✨ Get AI Insights'}
          </button>
        </div>
      </div>

      <div className="flex flex-1 gap-8 w-full overflow-hidden">
        {/* Visual Overlay */}
        <div className="flex-1 relative bg-neutral-800 rounded-2xl overflow-hidden flex items-center justify-center border border-neutral-700">
          <div className="opacity-40">
            <GoBoard size={grid.length} grid={grid} onPlaceStone={() => {}} isInteractive={false} />
          </div>
          <canvas 
            ref={canvasRef}
            width={window.innerWidth} 
            height={window.innerHeight}
            className="absolute inset-0 pointer-events-none"
          />
          
          <div className="absolute bottom-6 left-6 flex gap-4 bg-black/60 backdrop-blur-md p-3 rounded-xl border border-white/10">
            <label className="flex items-center gap-2 text-xs font-bold uppercase text-neutral-400">
              <input type="checkbox" checked={showHeatmap} onChange={() => setShowHeatmap(!showHeatmap)} />
              Heatmap
            </label>
            <label className="flex items-center gap-2 text-xs font-bold uppercase text-neutral-400">
              <input type="checkbox" checked={showFixations} onChange={() => setShowFixations(!showFixations)} />
              Fixations
            </label>
          </div>
        </div>

        {/* Sidebar Insights */}
        <div className="w-96 flex flex-col gap-4 overflow-y-auto pr-2">
          {aiInsight ? (
            <div className="bg-neutral-800 p-6 rounded-2xl border border-purple-500/30 shadow-[0_0_20px_rgba(168,85,247,0.1)]">
              <h3 className="text-purple-400 font-bold uppercase text-xs mb-4 flex items-center gap-2">
                <span className="w-2 h-2 bg-purple-400 rounded-full animate-pulse" />
                Gemini Analysis
              </h3>
              <div className="text-sm text-neutral-300 leading-relaxed whitespace-pre-wrap font-serif">
                {aiInsight}
              </div>
            </div>
          ) : (
             <div className="bg-neutral-800 p-6 rounded-2xl border border-neutral-700 flex flex-col items-center justify-center text-center py-20">
              <div className="w-12 h-12 bg-neutral-700 rounded-full flex items-center justify-center mb-4">
                <span className="text-2xl">📊</span>
              </div>
              <p className="text-neutral-400 text-sm">Click "Get AI Insights" to analyze the player's cognitive scanning patterns.</p>
            </div>
          )}

          <div className="bg-neutral-800 p-6 rounded-2xl border border-neutral-700">
            <h3 className="text-white font-bold mb-4 flex items-center justify-between">
              Statistics
              <span className="text-[10px] text-neutral-500 bg-neutral-700 px-2 py-1 rounded">RAW DATA</span>
            </h3>
            <div className="grid grid-cols-2 gap-4">
              <div className="bg-neutral-900 p-3 rounded-lg border border-neutral-700">
                <div className="text-xs text-neutral-500 uppercase">Duration</div>
                <div className="text-xl font-bold">{((gazeHistory[gazeHistory.length-1]?.timestamp - gazeHistory[0]?.timestamp) / 1000).toFixed(1)}s</div>
              </div>
              <div className="bg-neutral-900 p-3 rounded-lg border border-neutral-700">
                <div className="text-xs text-neutral-500 uppercase">Saccades</div>
                <div className="text-xl font-bold">{saccades.length}</div>
              </div>
              <div className="bg-neutral-900 p-3 rounded-lg border border-neutral-700 col-span-2">
                <div className="text-xs text-neutral-500 uppercase">Avg Fixation</div>
                <div className="text-xl font-bold">{(fixations.reduce((a,b) => a+b.duration, 0) / fixations.length || 0).toFixed(0)}ms</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AnalysisView;
