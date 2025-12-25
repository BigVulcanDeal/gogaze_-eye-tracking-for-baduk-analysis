
import React, { useState, useEffect, useCallback, useRef, useMemo } from 'react';
import { AppState, GazePoint, Fixation, ExperimentData, BoardState } from './types';
import GoBoard from './components/GoBoard';
import CalibrationOverlay from './components/CalibrationOverlay';
import Sidebar from './components/Sidebar';
import AnalysisView from './components/AnalysisView';
import DocumentationView from './components/DocumentationView';
import { processGazeData } from './utils/eyeTrackingUtils';
import { generateSGF, parseSGF } from './utils/sgfUtils';

declare const webgazer: any;

const App: React.FC = () => {
  const [appState, setAppState] = useState<AppState>(AppState.IDLE);
  const [boardSize, setBoardSize] = useState(19);
  const [grid, setGrid] = useState<( 'black' | 'white' | null )[][]>(
    Array(19).fill(null).map(() => Array(19).fill(null))
  );
  const [gazeHistory, setGazeHistory] = useState<GazePoint[]>([]);
  const [isWebgazerReady, setIsWebgazerReady] = useState(false);
  const [showGazeDot, setShowGazeDot] = useState(true);
  const [showLiveFixations, setShowLiveFixations] = useState(false);
  const [showDoc, setShowDoc] = useState(false);

  const gazeDotRef = useRef<HTMLDivElement>(null);

  // Computed Live Fixations (last 3 seconds of data)
  const liveFixations = useMemo(() => {
    if (!showLiveFixations || gazeHistory.length === 0) return [];
    const now = Date.now();
    const recentGaze = gazeHistory.filter(p => now - p.timestamp < 3000);
    return processGazeData(recentGaze).fixations;
  }, [gazeHistory, showLiveFixations]);

  useEffect(() => {
    const initWebGazer = async () => {
      try {
        await webgazer.setRegression('ridge')
          .setTracker('TKMAM')
          .setGazeListener((data: any) => {
            if (data == null) return;
            
            if (gazeDotRef.current) {
              gazeDotRef.current.style.left = `${data.x}px`;
              gazeDotRef.current.style.top = `${data.y}px`;
            }

            // Always track for live fixations, but we'll manage memory
            const newPoint = { x: data.x, y: data.y, timestamp: Date.now() };
            setGazeHistory(prev => {
              // Keep history manageable in IDLE state if just doing live view
              const maxHistory = appState === AppState.RECORDING ? 100000 : 500; 
              const next = [...prev, newPoint];
              return next.length > maxHistory ? next.slice(-maxHistory) : next;
            });
          })
          .begin();

        webgazer.showVideoPreview(false).showPredictionPoints(false);
        setIsWebgazerReady(true);
      } catch (err) {
        console.error("WebGazer failed to initialize:", err);
      }
    };

    initWebGazer();
    return () => { if (typeof webgazer !== 'undefined') webgazer.end(); };
  }, [appState]);

  const handleStartCalibration = () => setAppState(AppState.CALIBRATING);
  const handleCalibrationComplete = () => setAppState(AppState.IDLE);

  const startRecording = () => {
    setGazeHistory([]);
    setAppState(AppState.RECORDING);
  };

  const stopRecording = () => setAppState(AppState.ANALYZING);
  const resetExperiment = () => {
    setAppState(AppState.IDLE);
    setGazeHistory([]);
  };

  const handlePlaceStone = (r: number, c: number, player: 'black' | 'white') => {
    const newGrid = [...grid.map(row => [...row])];
    newGrid[r][c] = grid[r][c] === player ? null : player;
    setGrid(newGrid);
  };

  const handleLoadSGF = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (event) => {
      const content = event.target?.result as string;
      const newGrid = parseSGF(content, boardSize);
      setGrid(newGrid);
    };
    reader.readAsText(file);
  };

  const handleExportSGF = () => {
    const sgf = generateSGF(grid, boardSize);
    const blob = new Blob([sgf], { type: 'application/x-go-sgf' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `position_${Date.now()}.sgf`;
    a.click();
  };

  const downloadData = () => {
    const data: ExperimentData = {
      boardState: { grid, size: boardSize },
      gazeData: gazeHistory,
      fixations: processGazeData(gazeHistory).fixations,
      timestamp: new Date().toISOString()
    };
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `gogaze_session_${Date.now()}.json`;
    a.click();
  };

  return (
    <div className="flex flex-col h-screen bg-neutral-900 text-white overflow-hidden font-sans">
      {showDoc && <DocumentationView onClose={() => setShowDoc(false)} />}

      {showGazeDot && !showDoc && (
        <div 
          ref={gazeDotRef}
          className="fixed w-4 h-4 bg-red-500 rounded-full pointer-events-none z-[9999] opacity-50 shadow-lg border-2 border-white transform -translate-x-1/2 -translate-y-1/2 transition-transform duration-75"
        />
      )}

      <header className="h-16 flex items-center justify-between px-6 bg-neutral-800 border-b border-neutral-700">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-white rounded-full flex items-center justify-center">
            <div className="w-6 h-6 bg-black rounded-full" />
          </div>
          <h1 className="text-xl font-bold tracking-tight">GoGaze <span className="text-neutral-500 font-normal">v1.1</span></h1>
        </div>
        <div className="flex gap-4">
          {!isWebgazerReady ? (
            <span className="text-orange-400 flex items-center gap-2">
              <div className="animate-spin h-4 w-4 border-2 border-orange-400 border-t-transparent rounded-full" />
              Camera...
            </span>
          ) : (
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse" />
              <span className="text-green-500 text-sm font-medium">Tracking Active</span>
            </div>
          )}
        </div>
      </header>

      <main className="flex-1 flex overflow-hidden">
        <div className="flex-1 relative flex items-center justify-center bg-neutral-900 p-8 overflow-auto">
          {appState === AppState.ANALYZING ? (
            <AnalysisView 
              gazeHistory={gazeHistory} 
              grid={grid} 
              onReset={resetExperiment}
              onDownload={downloadData}
            />
          ) : (
            <GoBoard 
              size={boardSize} 
              grid={grid} 
              onPlaceStone={handlePlaceStone}
              isInteractive={appState !== AppState.RECORDING}
              fixations={liveFixations}
            />
          )}

          {appState === AppState.CALIBRATING && (
            <CalibrationOverlay onComplete={handleCalibrationComplete} />
          )}

          {appState === AppState.RECORDING && (
            <div className="absolute top-4 right-4 bg-red-600 px-4 py-2 rounded-full animate-pulse flex items-center gap-2 shadow-lg z-50">
              <div className="w-2 h-2 bg-white rounded-full" />
              RECORDING GAZE
            </div>
          )}
        </div>

        <Sidebar 
          appState={appState}
          onStartCalibration={handleStartCalibration}
          onStartRecording={startRecording}
          onStopRecording={stopRecording}
          onReset={resetExperiment}
          showGazeDot={showGazeDot}
          toggleGazeDot={() => setShowGazeDot(!showGazeDot)}
          showLiveFixations={showLiveFixations}
          toggleLiveFixations={() => setShowLiveFixations(!showLiveFixations)}
          boardSize={boardSize}
          setBoardSize={setBoardSize}
          clearBoard={() => setGrid(Array(boardSize).fill(null).map(() => Array(boardSize).fill(null)))}
          openDoc={() => setShowDoc(true)}
          onLoadSGF={handleLoadSGF}
          onExportSGF={handleExportSGF}
        />
      </main>
    </div>
  );
};

export default App;
