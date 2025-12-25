
import { GazePoint, Fixation, Saccade } from '../types';

/**
 * Basic fixation detection using I-DT (Dispersion-Threshold) algorithm
 * A fixation is a cluster of points within a maximum distance (e.g. 50px) over a duration (e.g. 100ms)
 */
export const processGazeData = (data: GazePoint[]) => {
  if (data.length < 2) return { fixations: [], saccades: [] };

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
        // Check if duration was long enough
        const duration = data[j-1].timestamp - data[i].timestamp;
        if (duration >= FIXATION_DURATION_THRESHOLD) {
          const avgX = window.reduce((sum, p) => sum + p.x, 0) / window.length;
          const avgY = window.reduce((sum, p) => sum + p.y, 0) / window.length;
          fixations.push({
            x: avgX,
            y: avgY,
            duration,
            startTime: data[i].timestamp,
            endTime: data[j-1].timestamp
          });
        }
        i = j;
      } else {
        j++;
      }
    }

    if (j >= data.length) break;
  }

  const saccades: Saccade[] = [];
  for (let k = 0; k < fixations.length - 1; k++) {
    const from = fixations[k];
    const to = fixations[k+1];
    saccades.push({
      from: { x: from.x, y: from.y, timestamp: from.endTime },
      to: { x: to.x, y: to.y, timestamp: to.startTime },
      duration: to.startTime - from.endTime
    });
  }

  return { fixations, saccades };
};
