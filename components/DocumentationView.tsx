
import React, { useState } from 'react';

interface DocumentationViewProps {
  onClose: () => void;
}

const DocumentationView: React.FC<DocumentationViewProps> = ({ onClose }) => {
  const [copied, setCopied] = useState(false);

  const designDocContent = `# GoGaze Technical Design Document
**Version:** 1.1.0  
**Project:** Eye-Tracking for Baduk Analysis

---

## 1. Abstract
GoGaze is a research tool for analyzing cognitive scanning patterns in Go players.

## 2. I-DT (Identification by Dispersion-Threshold) Algorithm
Thresholds: Dispersion < 80px, Duration > 150ms.

## 3. Data Schema
GazePoint: {x, y, timestamp}
Fixation: {x, y, duration}
`;

  const fullTechnicalBundle = `
# GoGaze: Full Technical Implementation Bundle
Generated on: ${new Date().toLocaleString()}

## 1. Core Design Specification
${designDocContent}

---

## 2. Core Logic (I-DT Algorithm)
This is the TypeScript implementation used in the web version. Your Python port should replicate this logic using NumPy or standard lists.

\`\`\`typescript
/**
 * Dispersion-Threshold (I-DT) Algorithm
 */
export const processGazeData = (data: GazePoint[]) => {
  const FIXATION_DISPERSION_THRESHOLD = 80; // pixels
  const FIXATION_DURATION_THRESHOLD = 150; // ms

  const fixations: Fixation[] = [];
  let i = 0;

  while (i < data.length) {
    let j = i + 1;
    let inFixation = true;

    while (j < data.length && inFixation) {
      const window = data.slice(i, j + 1);
      const minX = Math.min(...window.map(p => p.x));
      const maxX = Math.max(...window.map(p => p.x));
      const minY = Math.min(...window.map(p => p.y));
      const maxY = Math.max(...window.map(p => p.y));

      const dispersion = (maxX - minX) + (maxY - minY);

      if (dispersion > FIXATION_DISPERSION_THRESHOLD) {
        inFixation = false;
        const duration = data[j-1].timestamp - data[i].timestamp;
        if (duration >= FIXATION_DURATION_THRESHOLD) {
          const avgX = window.reduce((sum, p) => sum + p.x, 0) / window.length;
          const avgY = window.reduce((sum, p) => sum + p.y, 0) / window.length;
          fixations.push({ x: avgX, y: avgY, duration, startTime: data[i].timestamp, endTime: data[j-1].timestamp });
        }
        i = j;
      } else {
        j++;
      }
    }
    if (j >= data.length) break;
  }
  return fixations;
};
\`\`\`

---

## 3. Python Porting Roadmap
To duplicate this app, follow these steps:

1. **Environment Setup**: Install \`opencv-python\`, \`mediapipe\`, \`pygame\`, and \`google-generativeai\`.
2. **Gaze Source**: Use MediaPipe's Face Mesh to track the iris. Map the iris center to normalized screen coordinates.
3. **Recording**: Store $(x, y, t)$ tuples in a list while the user examines a board image.
4. **Analysis**: Run the I-DT algorithm (Section 2) on the captured list.
5. **AI Interpretation**: Send the resulting fixation centroids and durations to the Gemini API for qualitative analysis.

---

## 4. Expected Data Structure (JSON)
\`\`\`json
{
  "metadata": { "board_size": 19 },
  "fixations": [
    { "x": 102.5, "y": 450.2, "duration": 320 }
  ]
}
\`\`\`
  `.trim();

  const handleCopy = () => {
    navigator.clipboard.writeText(fullTechnicalBundle);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const downloadFile = (content: string, filename: string) => {
    const blob = new Blob([content], { type: 'text/markdown' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="fixed inset-0 bg-white text-black z-[20000] overflow-y-auto p-8 md:p-16 font-serif print:p-0">
      <div className="max-w-5xl mx-auto shadow-sm p-8 md:p-12 border border-neutral-200 print:border-none print:shadow-none bg-white">
        <div className="flex justify-between items-start mb-12 print:hidden font-sans">
          <button 
            onClick={onClose}
            className="text-blue-700 font-semibold hover:underline flex items-center gap-2"
          >
            <span>←</span> Return to App
          </button>
          <div className="flex flex-wrap gap-2 justify-end">
            <button 
              onClick={handleCopy}
              className="bg-neutral-100 text-neutral-700 px-4 py-2 rounded font-bold border border-neutral-300 hover:bg-neutral-200 transition-colors text-xs"
            >
              {copied ? '✅ Copied' : '📋 Copy Bundle MD'}
            </button>
            <button 
              onClick={() => downloadFile(designDocContent, 'DESIGN.md')}
              className="bg-neutral-800 text-white px-4 py-2 rounded font-bold shadow-md hover:bg-black transition-colors text-xs"
            >
              Download DESIGN.md
            </button>
            <button 
              onClick={() => downloadFile(fullTechnicalBundle, 'GOGAZE_TECH_BUNDLE.md')}
              className="bg-green-700 text-white px-4 py-2 rounded font-bold shadow-md hover:bg-green-800 transition-colors text-xs flex items-center gap-2"
            >
              📥 Download Tech Bundle (.md)
            </button>
            <button 
              onClick={() => window.print()}
              className="bg-blue-700 text-white px-4 py-2 rounded font-bold shadow-md hover:bg-blue-800 transition-colors text-xs"
            >
              Print Document
            </button>
          </div>
        </div>

        <header className="text-center mb-16 border-b-2 border-black pb-12">
          <h1 className="text-5xl font-bold mb-4 tracking-tight">GoGaze: Tech Bundle</h1>
          <p className="text-2xl text-neutral-600 mb-2">Technical Documentation & Porting Guide</p>
          <div className="flex justify-center gap-8 mt-6 text-sm font-sans font-bold text-neutral-500 uppercase tracking-widest">
            <span>Version 1.1.0</span>
            <span>•</span>
            <span>Archive Format: Markdown</span>
          </div>
        </header>

        <section className="mb-12">
          <h2 className="text-2xl font-bold mb-4 border-b border-neutral-300 font-sans uppercase text-sm tracking-wider py-1">Executive Summary</h2>
          <p className="mb-4 text-lg">
            This bundle is designed for developers intending to replicate or port the GoGaze system. 
            It contains the <strong>Full Technical Implementation Bundle</strong> in Markdown format, which is 
            ideal for viewing in VS Code, GitHub, or converting to PDF/Docx.
          </p>
          <div className="p-4 bg-blue-50 border-l-4 border-blue-500 rounded text-sm font-sans text-blue-800">
            <strong>Pro-tip:</strong> Use the "Download Tech Bundle" button above to get a single file containing all algorithms and schemas.
          </div>
        </section>

        <section className="mb-12">
          <h2 className="text-2xl font-bold mb-4 border-b border-neutral-300 font-sans uppercase text-sm tracking-wider py-1">What's in the Bundle?</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 font-sans">
            <div className="p-4 border border-neutral-200 rounded-lg">
              <h4 className="font-bold text-neutral-800 mb-2">DESIGN.md</h4>
              <p className="text-xs text-neutral-500 italic">Structural goals and abstract methodology.</p>
            </div>
            <div className="p-4 border border-neutral-200 rounded-lg">
              <h4 className="font-bold text-neutral-800 mb-2">Logic Spec</h4>
              <p className="text-xs text-neutral-500 italic">The I-DT algorithm for fixation detection.</p>
            </div>
            <div className="p-4 border border-neutral-200 rounded-lg">
              <h4 className="font-bold text-neutral-800 mb-2">Porting Guide</h4>
              <p className="text-xs text-neutral-500 italic">Step-by-step instructions for Python developers.</p>
            </div>
          </div>
        </section>

        <footer className="mt-20 pt-8 border-t border-neutral-200 text-center text-sm text-neutral-400 font-sans">
          GoGaze Research Documentation &copy; {new Date().getFullYear()}
        </footer>
      </div>
    </div>
  );
};

export default DocumentationView;
