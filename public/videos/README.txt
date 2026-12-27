Place the following 6 CCTV demo video files in this folder:

  camera01-normal.mp4      — Camera 01 (Main Entrance) — NORMAL ACTIVITY
  camera02-parking.mp4     — Camera 02 (Corridor)     — NORMAL ACTIVITY
  camera03-suspicious.mp4  — Camera 03 (Parking)      — SUSPICIOUS ACTIVITY (high risk)
  camera04-loitering.mp4   — Camera 04 (Warehouse)    — LOITERING (mild suspicious)
  camera05-normal.mp4      — Camera 05 (Retail)       — NORMAL ACTIVITY
  camera06-suspicious.mp4  — Camera 06 (Emergency)    — SUSPICIOUS ACTIVITY (moderate)

Requirements for each file:
- Format: MP4 (H.264 encoded, AAC audio)
- Resolution: 1280x720 or 1920x1080 (16:9 aspect ratio)
- Duration: 15-30 seconds (videos loop automatically)
- Content: Security-camera-style footage matching the camera name

AI detection overlays are simulated based on the video timeline:
  Cameras 01, 02, 05: NORMAL ACTIVITY only (no detection box)
  Camera 03:  0-5s normal → 5-10s person detected → 10-15s suspicious → 15s+ HIGH RISK
  Camera 04:  0-5s normal → 5-10s person detected → 10s+ loitering (amber)
  Camera 06:  0-5s normal → 5-10s person detected → 10s+ suspicious (amber)

If a video file is missing, the camera shows a "CAMERA DEMO FEED UNAVAILABLE"
fallback with a retry button.
