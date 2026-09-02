#!/usr/bin/env python3
"""
PRALAYA AI — National Landslide Early Warning & Disaster Intelligence Platform
Smart India Hackathon 2026 | Problem Statement: SIH26001
Ministry of Development of North Eastern Region (MDoNER)

Launcher script to start the backend API server and serve the command centre UI.
"""
import uvicorn
import os
import sys

# Ensure backend directory is in python path
sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), "backend")))

if __name__ == "__main__":
    print("=" * 72)
    print("  PRALAYA AI — Real Data-First Disaster Intelligence Platform")
    print("  SIH26001: AI-Based Early Warning & Landslide Risk Monitoring System in NER")
    print("  Zero Mock Policy: ENFORCED")
    print("  Access Command Centre at: http://localhost:8000/ or http://localhost:8000/ui")
    print("  Access REST API Docs at:  http://localhost:8000/docs")
    print("=" * 72)

    uvicorn.run(
        "app.main:app",
        host="0.0.0.0",
        port=8000,
        reload=False,
        log_level="info"
    )
