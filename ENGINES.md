# Integration plan
Current: original Canvas 2D animation, Ollama JSON director, Windows SAPI, browser MediaRecorder. All other engines are planned, not connected.
- Blender MCP / Blender: optional external 3D worker; use CPU or supported AMD HIP after local compatibility test.
- OpenToonz, Synfig, Friction, Pencil2D: optional 2D asset authoring, rendered image sequences.
- FreeMoCap: optional capture and retargeting; test CPU and AMD compatibility.
- Effekseer: particle assets; OpenVDB: volumetric assets; Natron: compositing.
- Remotion: optional React timeline renderer; check current commercial terms.
- Lemo Opuscar, Hallmark, Anything2Explainer, Huashu Motion: confirm exact upstream repositories and licenses before adoption.
- Kokoro and Rhubarb: future local speech and phoneme alignment, CPU-first.
Never install all engines at once. Each adapter must declare capabilities, availability, license and fallback; no CUDA-only requirements.
