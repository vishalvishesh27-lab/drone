# CHAKRA RESQ — Intelligent Disaster Rescue & Communication Drone Network

Interactive aerospace and robotics web application built for the **CHAKRA RESQ** college innovation project.

## Project Structure

```text
drone/
├── index.html                  # Complete semantic single-page web application
├── css/
│   └── styles.css              # Deep black & rescue red aerospace UI, glassmorphism & responsive grid
├── js/
│   └── main.js                 # Interactive architecture, drone network simulation, dashboard, videos & forms
├── assets/
│   └── images/                 # Concept renders and technical blueprint illustrations
├── public/
│   └── videos/                 # Place video1.mp4 .. video5.mp4 here
│       └── README.md
├── server.py                   # Local Python HTTP server (maps /videos/* -> public/videos/* with Range support)
└── README.md
```

## Running Locally

This environment uses Python (`python.exe`, zero external dependencies required):

```powershell
python server.py
```

Then open in your browser:

```text
http://127.0.0.1:8000
```

Optional custom port:

```powershell
python server.py --port 5500
```

## Adding Local Project Videos

Place your 5 MP4 files inside `public/videos/`:

- `public/videos/video1.mp4`
- `public/videos/video2.mp4`
- `public/videos/video3.mp4`
- `public/videos/video4.mp4`
- `public/videos/video5.mp4`

The video gallery references `/videos/video1.mp4` through `/videos/video5.mp4` directly and renders a clean fallback state whenever a video file has not been added yet.
