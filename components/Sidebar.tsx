
import React from 'react';
import { AppState } from '../types';

interface SidebarProps {
  appState: AppState;
  onStartCalibration: () => void;
  onStartRecording: () => void;
  onStopRecording: () => void;
  onReset: () => void;
  showGazeDot: boolean;
  toggleGazeDot: () => void;
  showLiveFixations: boolean;
  toggleLiveFixations: () => void;
  boardSize: number;
  setBoardSize: (s: number) => void;
  clearBoard: () => void;
  openDoc: () => void;
  onLoadSGF: (e: React.ChangeEvent<HTMLInputElement>) => void;
  onExportSGF: () => void;
}

const Sidebar: React.FC<SidebarProps> = ({ 
  appState, onStartCalibration, onStartRecording, onStopRecording, onReset, 
  showGazeDot, toggleGazeDot, showLiveFixations, toggleLiveFixations,
  boardSize, setBoardSize, clearBoard, openDoc, onLoadSGF, onExportSGF
}) => {
  return (
    <div className="w-80 bg-neutral-800 border-l border-neutral-700 p-6 flex flex-col gap-6 overflow-y-auto">
      <div>
        <h2 className="text-sm font-bold uppercase tracking-widest text-neutral-400 mb-4">Experiment Control</h2>
        <div className="flex flex-col gap-3">
          {appState === AppState.IDLE && (
            <>
              <button 
                onClick={onStartCalibration}
                className="bg-blue-600 hover:bg-blue-500 text-white font-bold py-3 px-4 rounded-lg transition-colors flex items-center justify-center gap-2 shadow-lg"
              >
                🎯 Run Calibration
              </button>
              <button 
                onClick={onStartRecording}
                className="bg-green-600 hover:bg-green-500 text-white font-bold py-3 px-4 rounded-lg transition-colors flex items-center justify-center gap-2 shadow-lg"
              >
                ⏺️ Start Recording
              </button>
            </>
          )}

          {appState === AppState.RECORDING && (
            <button 
              onClick={onStopRecording}
              className="bg-red-600 hover:bg-red-500 text-white font-bold py-3 px-4 rounded-lg transition-colors flex items-center justify-center gap-2 shadow-lg"
            >
              ⏹️ Stop & Analyze
            </button>
          )}

          {appState === AppState.ANALYZING && (
             <button 
             onClick={onReset}
             className="bg-neutral-600 hover:bg-neutral-500 text-white font-bold py-3 px-4 rounded-lg transition-colors flex items-center justify-center gap-2"
           >
             🔄 New Trial
           </button>
          )}
        </div>
      </div>

      <div className="border-t border-neutral-700 pt-6">
        <h2 className="text-sm font-bold uppercase tracking-widest text-neutral-400 mb-4">SGF Tools</h2>
        <div className="grid grid-cols-2 gap-2">
          <label className="bg-neutral-700 hover:bg-neutral-600 text-white text-xs font-bold py-2 px-3 rounded cursor-pointer text-center border border-neutral-600 transition-colors">
            📂 Load SGF
            <input type="file" accept=".sgf" onChange={onLoadSGF} className="hidden" />
          </label>
          <button 
            onClick={onExportSGF}
            className="bg-neutral-700 hover:bg-neutral-600 text-white text-xs font-bold py-2 px-3 rounded border border-neutral-600 transition-colors"
          >
            💾 Save SGF
          </button>
        </div>
      </div>

      <div className="border-t border-neutral-700 pt-6">
        <h2 className="text-sm font-bold uppercase tracking-widest text-neutral-400 mb-4">Visualization</h2>
        <div className="flex flex-col gap-3">
          <label className="flex items-center justify-between cursor-pointer group">
            <span className="text-neutral-300 text-sm">Gaze Pointer</span>
            <div className="relative inline-flex items-center">
              <input type="checkbox" checked={showGazeDot} onChange={toggleGazeDot} className="sr-only peer" />
              <div className="w-11 h-6 bg-neutral-600 rounded-full peer peer-checked:bg-blue-600 after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:after:translate-x-full"></div>
            </div>
          </label>
          <label className="flex items-center justify-between cursor-pointer group">
            <span className="text-neutral-300 text-sm">Live Fixations</span>
            <div className="relative inline-flex items-center">
              <input type="checkbox" checked={showLiveFixations} onChange={toggleLiveFixations} className="sr-only peer" />
              <div className="w-11 h-6 bg-neutral-600 rounded-full peer peer-checked:bg-blue-400 after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:after:translate-x-full"></div>
            </div>
          </label>
        </div>
      </div>

      <div className="border-t border-neutral-700 pt-6">
        <h2 className="text-sm font-bold uppercase tracking-widest text-neutral-400 mb-4">Board Settings</h2>
        <div className="flex flex-col gap-4">
          <select 
            value={boardSize}
            onChange={(e) => setBoardSize(parseInt(e.target.value))}
            disabled={appState !== AppState.IDLE}
            className="w-full bg-neutral-700 text-white p-2 rounded border border-neutral-600 focus:border-blue-500 outline-none disabled:opacity-50 text-sm"
          >
            <option value={9}>9x9 (Small)</option>
            <option value={13}>13x13 (Medium)</option>
            <option value={19}>19x19 (Standard)</option>
          </select>
          <button 
            onClick={clearBoard}
            disabled={appState !== AppState.IDLE}
            className="text-xs text-red-400 hover:text-red-300 transition-colors uppercase font-bold text-left disabled:opacity-50"
          >
            Clear All Stones
          </button>
        </div>
      </div>

      <div className="border-t border-neutral-700 pt-6">
        <button 
          onClick={openDoc}
          className="w-full bg-neutral-900/50 hover:bg-neutral-800 text-neutral-400 py-3 rounded-lg text-xs font-bold transition-all flex items-center justify-center gap-2 border border-neutral-700"
        >
          📄 Technical Specification
        </button>
      </div>
    </div>
  );
};

export default Sidebar;
