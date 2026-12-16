# Nexus Cartoon Studio — AMD Edition

A local-first animated short prototype for Windows, with original reusable 2D characters, editable scenes, an Ollama story director, Windows speech synthesis and browser video export. No NVIDIA, CUDA, API key, npm dependencies or Docker required.

## Start
Install Node.js 20+ and optionally Ollama. Double-click START-STUDIO.bat (or run npm start). Open http://127.0.0.1:8791 in current Chrome or Edge. Load the original pilot, press Play, edit scenes, prepare voices, export WebM. Export runs in real time; keep the tab visible. If available, FFmpeg can convert: ffmpeg -i cartoon.webm -c:v libx264 -pix_fmt yuv420p -c:a aac cartoon.mp4.

Ollama: run ollama pull qwen3:8b if not already installed. The built-in pilot works without Ollama. Windows voice synthesis uses the installed default SAPI voice, which may not speak Portuguese correctly unless a compatible voice is installed; voice rate varies by character. Voice preparation extends scene duration to fit audio. Mouth movement is audio-timed stylization, not phoneme-level lip sync.

## Hardware
Designed for RX 9060 XT 16 GB / 32 GB RAM. Canvas and browser MediaRecorder work without CUDA. Ollama uses its own hardware configuration; CPU fallback is acceptable. No claim of measured performance on this GPU. The prototype uses 720p/30fps for reliable previews, not a photorealistic 3D renderer.

## Engine roadmap
See ENGINES.md. External engines are not installed or bundled. Validate licenses before commercial redistribution. No automatic execution of generated code.

## Tests
npm test checks scene timing and input normalization. Browser export, SAPI and AMD behavior require Windows acceptance testing.
