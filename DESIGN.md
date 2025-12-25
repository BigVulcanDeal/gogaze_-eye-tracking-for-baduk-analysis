
# GoGaze Technical Design Document
**Version:** 1.1.0  
**Project:** Eye-Tracking for Baduk Analysis  
**Architecture:** React/WebGazer -> I-DT Algorithm -> Gemini AI Analysis

---

## 1. Abstract
GoGaze is a research tool for analyzing cognitive scanning patterns in Go players. This document provides the full specification required to replicate the system in other environments, such as Python.

---

## 2. System Architecture

### 2.1 Data Acquisition (Input)
The system requires a continuous stream of gaze coordinates $(x, y)$ relative to a fixed coordinate system (the screen or the board).
- **Sampling Frequency:** Minimum 30Hz recommended.
- **Noise Reduction:** Raw gaze data is highly jittery and requires temporal clustering.

### 2.2 Identification by Dispersion-Threshold (I-DT) Algorithm
To convert raw gaze into meaningful "Fixations," we use the I-DT algorithm.

**Algorithm Pseudo-code:**
```text
FUNCTION process_gaze(data_points, dispersion_threshold, duration_threshold):
    fixations = []
    i = 0
    WHILE i < length(data_points):
        j = i + 1
        WHILE j < length(data_points):
            window = data_points[i:j]
            dispersion = (max(window.x) - min(window.x)) + (max(window.y) - min(window.y))
            
            IF dispersion > dispersion_threshold:
                duration = data_points[j-1].timestamp - data_points[i].timestamp
                IF duration >= duration_threshold:
                    centroid_x = mean(window.x)
                    centroid_y = mean(window.y)
                    fixations.append(Fixation(centroid_x, centroid_y, duration))
                i = j
                BREAK
            ELSE:
                j += 1
    RETURN fixations
```

### 2.3 Constants
- `FIXATION_DISPERSION_THRESHOLD`: 80 pixels (adjust based on screen DPI).
- `FIXATION_DURATION_THRESHOLD`: 150ms (cognitive threshold for information processing).

---

## 3. Data Structures (JSON Schema)

### Experiment Object
```json
{
  "metadata": {
    "timestamp": "ISO-8601",
    "board_size": 19
  },
  "board_state": [
    ["black", null, "white", "..."],
    ["...", "...", "...", "..."]
  ],
  "raw_gaze": [
    {"x": 450, "y": 300, "t": 1625000000}
  ],
  "fixations": [
    {"x": 455, "y": 305, "duration": 450}
  ]
}
```

---

## 4. Python Replication Strategy
To duplicate this application in Python, the following stack is recommended:

1.  **Gaze Tracking:** 
    - Use `OpenCV` for webcam access.
    - Use `MediaPipe Iris` to detect landmarks.
    - Calculate the gaze vector based on pupil-to-eye-corner ratios.
2.  **GUI/Board:** 
    - Use `PyGame` or `Tkinter` to render the Go board.
    - Map screen pixels to board coordinates: `row = (y - board_top) / cell_height`.
3.  **Analysis:**
    - Implement the I-DT function provided in Section 2.2.
    - Use `Matplotlib` for heatmap generation (Gaussian kernels).
4.  **AI Integration:**
    - Use the `google-generativeai` Python package.
    - Model: `gemini-2.0-flash`.

---

## 5. Instructions for Running
1. **Calibrate:** Map pupil positions to screen corners.
2. **Setup:** Place stones on the virtual board to recreate the tactical problem.
3. **Capture:** Record gaze during a "Deep Reading" phase (30-60 seconds).
4. **Export:** Save the resulting JSON for statistical analysis.
