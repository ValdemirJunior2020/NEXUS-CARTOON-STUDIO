# Nexus Cartoon Studio — AMD Edition

A local-first animated short prototype for Windows, with original reusable 2D characters, editable scenes, an Ollama story director, Windows speech synthesis and browser video export. No NVIDIA, CUDA, paid API key or Docker required. FFmpeg is installed locally by npm for compressed MP4 export.

## Start
Install Node.js 20+ and optionally Ollama. Run npm install once (downloads FFmpeg), then double-click START-STUDIO.bat or run npm start. Open http://127.0.0.1:43172 in current Chrome or Edge. Load the original pilot, press Play, edit scenes, prepare voices, export compressed MP4. Recording runs in real time; keep the tab visible. Local CPU FFmpeg converts to 480p, 24fps H.264/AAC with fast-start for messaging. Click Download Finished Video after compression. If compression fails, Retry MP4 reuses the recording until page refresh. File size depends on duration and content; messaging app limits may vary.

Ollama: run ollama pull qwen3:8b if not already installed. The built-in pilot works without Ollama. Windows voice synthesis uses the installed default SAPI voice, which may not speak Portuguese correctly unless a compatible voice is installed; voice rate varies by character. Voice preparation extends scene duration to fit audio. Mouth movement is audio-timed stylization, not phoneme-level lip sync.

## Hardware
Designed for RX 9060 XT 16 GB / 32 GB RAM. Canvas and browser MediaRecorder work without CUDA. Ollama uses its own hardware configuration; CPU fallback is acceptable. No claim of measured performance on this GPU. The prototype uses 720p/30fps for reliable previews, not a photorealistic 3D renderer.

## Engine roadmap
See ENGINES.md. External engines are not installed or bundled. Validate licenses before commercial redistribution. No automatic execution of generated code.

## Tests
npm test checks scene timing and input normalization. Browser export, SAPI and AMD behavior require Windows acceptance testing.

Recording prefers native MP4 when the browser supports it, otherwise WebM. The local compressor accepts both formats. An invalid or truncated capture must be rendered again; retrying compression alone cannot restore missing frames.

## Frame renderer
MP4 export draws every frame at 24 fps, uploads JPEG frames and a WAV track to the local server, and encodes using CPU FFmpeg. No MediaRecorder or GPU video encoder required. Save editable project (JSON) is not video export. Maximum export duration five minutes, subject to the 250 MB frame budget.

Speech is mandatory for MP4 rendering and preview playback; silent speech or silent mixes stop export. Brazilian Portuguese uses installed Windows SAPI pt-BR voices. Characters have different speaking rates. Mouth opening follows the speech waveform (amplitude-based lip sync, not phoneme recognition). Scenes allow a quarter-second lead-in and at least 1.2 seconds after the spoken line when duration is extended.

## Nexus Voice Studio (replaces Windows SAPI)
Start the existing ELEVEN-LABS-cLONE project with START-AMD.bat. Its Qwen3-TTS API must be available at http://127.0.0.1:8776. Cartoon Studio calls /api/speech locally, using Ryan for Lio and Vivian for Pip, with expressive, scene-directed delivery in Portuguese or English. No Windows language pack is needed. The first voice model load may download weights. Keep both servers running. AMD ROCm compatibility is governed by the Voice Studio setup. Voice Studio saves generated takes in its own audios folder.

## Lio e Pip: O Jardim das Cores
Original Brazilian Portuguese toddler episode, 30 scenes of 11 seconds (5:30 minimum before voice-based extensions). Default project. Original Canvas effects include butterflies, flowers, ducklings, frogs, bubbles, rainbows and gentle sparkles. The original version mixed quiet synthesized music into the MP4; the current version uses dialogue and synchronized sound effects only. Repeated dialogue reuses voice takes in a generation session. Export supports up to ten minutes, with a 650 MB JPEG frame budget; keep both local services running. Effects are original Canvas implementations, not imported Effekseer/OpenVDB. The full episode requires local Qwen3-TTS rendering and Windows acceptance testing.

## Storybook visual upgrade
Original shaded, articulated character sprites, layered illustrated scenery, expressive eyes, ears, tails, speech mouths, soft shadows, subtle camera motion and cached backgrounds. The Canvas renderer remains CPU-friendly; no new dependencies. This is enhanced 2D artwork with dimensional shading, not Blender 3D or AI-generated image assets. Existing Qwen voices and MP4 export remain intact.

## Real Blender 3D cinema test
Install Blender 4.2 or newer (standard Windows installer). The studio locates Blender in Program Files or PATH; alternatively set BLENDER_EXE to the executable. Start Nexus Voice Studio, then click Render 10-second 3D test. It creates actual modeled characters, garden geometry, Eevee lighting, camera animation and waveform-driven mouth movement. Output: exports/3d-preview/nexus-3d-preview.mp4 and preview.blend. The separate existing 2D pipeline is retained. This is a procedural 3D prototype, not a finished film-quality character rig. Rendering performance and visual quality must be verified on your machine.

## 2D illustrated character update
Lio and Pip now use authored Bezier silhouettes, coherent ink outlines, scarf accents, expressive eyes and mouth shapes, articulated limbs, ear and tail movement. This is a vector illustration update, not a claim of independently verified studio-grade artwork. The existing story, voices, effects and MP4 export are unchanged.

## Illustrated 2D production mode
The default pipeline uses original vector character silhouettes, cached picture-book landscapes, varied plants, trees, houses, pond and sky, animated foreground accents and optional captions. Save a PNG of any preview frame without generating audio or rendering the full episode. Blender is optional and not required for 2D export. Existing local TTS, story generation and MP4 pipeline are retained. Visual quality is subjective and requires review of actual rendered output.

## Ready-to-render educational library
Ten original Brazilian Portuguese preschool episodes: colors, counting, animals, shapes, fruits, movement, emotions, hygiene, nature and bedtime. Each button invokes the existing voice, animation, effects and MP4 render pipeline; no Ollama story generation required. The existing original 30-scene episode remains available. Short curated episodes have 12 scenes each; duration depends on generated speech. Colors and character shading have been refreshed without replacing the animation rig.

## Blender production engine
The default export now uses local Blender Eevee, with original organically remeshed characters, rounded sets, articulated parts and the existing voice/sound timeline. No new paid service or external assets. Set BLENDER_EXE if Blender is not found. Start with Generate 3D quality sample. Full movie and episode buttons use the same renderer. MP4s are saved under exports/production. The browser canvas is only a storyboard. RAEA remains in the repository as a legacy renderer. Lip motion is amplitude-driven, not phoneme/Rhubarb based. Blender quality and performance must be reviewed on a real GPU before full production.

### Cinema quality update
Default: 1920x1080 Blender Cycles, 192 adaptive samples, denoising, HIP when supported, CPU otherwise. Standard saturated color pipeline, stronger pigments, subtle material bump detail and higher-resolution character geometry. No fixed render/encoding timeout. Uses FFmpeg libass bold white captions on dark boxes, not 3D text. Eevee 720p is available only as a faster alternative. Long renders may consume substantial temporary disk space; use the short sample first. Requires a FFmpeg build with libass (normally ffmpeg-static). Visual quality must be checked on the actual machine.

## Storybook Cinema — recommended
Storybook is a new 2.5D production engine: original AI-created, pre-rendered 3D-style characters and rich scenic artwork, composited with live effects and motion. Blender remains selectable as a legacy engine, but is not required. The 1080p camera draws frames at 1920×1080 and streams batches into FFmpeg instead of waiting for ray-traced 3D frames or retaining an entire film's JPEGs in browser memory. The nine unique backgrounds cover ten chapters (numbers and animals share the pond). Character poses are raster sprites, not a skeletal 3D rig; speech uses amplitude-based mouth pose selection. The 8-second visual test skips TTS and includes the sound-effects track. It is meant for quick visual approval before generating the full narrated film. Actual speed depends on the machine. Outputs are stored in exports/storybook and can be downloaded in the studio. The generated backgrounds and characters are replaceable files under public/storybook.

### External artwork production options
The supplied reference images depict nine actual open-source tools, plus two promotional slides. The default renderer deliberately does not launch nine separate applications for every frame. The compatible artwork workflow is:
- **Synfig Studio and Friction:** create tweened character or prop animation; export PNG artwork/frames for future sprite sets.
- **Pencil2D:** draw hand-animated key poses and expressions; export transparent PNG poses, convert to WebP and replace the corresponding character files.
- **SVG.js and Theatre.js:** author vector artwork and keyframe motion for future web-based animation modules. The current runtime uses its own Canvas motion and does not install these packages.
- **Effekseer:** author particle sequences offline; export effects imagery for future overlays. Current effects are original procedural Canvas effects.
- **Natron:** composite and color grade background plates, export still images, convert to WebP and replace matching scene backgrounds.
- **FreeMoCap:** capture real movement for future retargeted 3D character rigs; it is not a direct renderer for raster sprites.
- **OpenVDB:** author volumetric effects upstream in a compatible 3D application and bake into background or effect plates. It is not a stand-alone cartoon renderer.

None of those external packages is automatically installed or invoked by Storybook Cinema. They are optional artist tools, not a requirement to render the movie. Existing Blender and RAEA paths remain intact. For custom artwork, filenames and dimensions are important: background files use a wide 16:9 composition; each actor pose is a square transparent WebP with the feet near the bottom. The current assets were generated specifically for this studio, not copied from the reference posters. The default movie is one English screenplay with one introduction, ten linked chapters, continuous audio and chapter crossfades.

### Calm Motion update
- Storybook defaults to true 30 FPS; 60 FPS is selectable. Both are passed to FFmpeg as the source frame rate (not interpolation). Legacy Blender remains 24 FPS.
- Lio and Pip have separate open, approaching and touching clapping poses, matched to the same three cue timestamps that trigger audio. Body movement is reduced and speaking animation is localized to the mouth. Poses are 2.5D crossfades, not a skeletal rig.
- The main full-movie button renders one file, with the selected language. English uses the continuous original screenplay; Portuguese includes every original lesson, links between ten chapters and only one opening and ending. The separate ten-file batch is removed. Individual episode rendering is optional.
- Storybook accepts up to 20 minutes and streams JPEG batches rather than retaining all frames. 60 FPS renders twice as many frames as 30 FPS, so start with 30 FPS.
- New original transparent pose atlas was created with built-in image generation using the existing character atlas as identity reference: same character, proportions, lighting, three clapping positions (hands open, closer, touching), then extracted into six WebP files under public/storybook.

## Fast Vector 2D — five-minute educational movie (current default)

Start Nexus Voice Studio with `C:\Users\nobody\Downloads\projetos\ELEVEN-LABS-cLONE\START-AMD.bat`, then run `START-STUDIO.bat` from this repository and open http://127.0.0.1:43172.

- **Render 8-second page-turn test** previews a genuine curved paper turn between two backgrounds without making voice requests.
- **Generate 5-minute 2D movie** uses the selected English or Brazilian Portuguese language, 40 original short lesson scenes, 10 distinct vector sets, and nine 1.2-second turning pages. Production is 1280×720 at 24 FPS (7,200 frames), using the existing Canvas paths and FFmpeg streaming, not Blender or RAEA. This is SVG-style vector artwork rendered with Canvas, not SVG file export.
- The original illustrated Storybook and optional 3D engines remain available via the quality selector. To use those with the new screenplay, preview the storyboard, select a quality, then export separately.
- The voice timeline reserves room for each page turn and fits actual speech within 300 seconds without cutting dialogue. If all takes cannot fit, shorten the dialogue; the app reports the problem explicitly. Frame progress includes the estimated remaining frame-render time.
- Cancel stops the 2D render; generated voice takes remain cached in the current browser session for retries. Closing or refreshing the page clears the in-memory cache. Completed frames are not yet checkpointed to disk for resume.
- Final files save in `exports/storybook/` and can also be downloaded. Actual five-minute production speed and Qwen3-TTS voice quality must be verified on the target Windows/AMD computer.


## Expressive Lio — dialogue and effects only

- Ryan remains Lio's original voice. Most lines use the original Heartfelt preset, with stronger smile, warmth, emotion and varied intonation. Energetic is reserved for active play; brisk pace is requested for excited lines, natural pace for calm or conversational ones. Pip remains Vivian with her existing profile.
- **Test Lio’s expressive voice** generates only one sample using the selected language and the local Voice Studio service, without replacing the storyboard. Listen before starting the full export.
- The 40-scene educational film keeps the ten backgrounds, 300-second target and page turns, with more interactive call-and-response dialogue, playful reactions and speaking gestures. Speech is never cut to force the target; excessively slow takes may require shorter lines.
- The exported audio now mixes dialogue and synchronized sound effects only. No continuous background music is generated. Older, already rendered MP4s are unchanged.
- The voice model's actual delivery and render runtime must be confirmed on the Windows/AMD machine.

### Startup troubleshooting after updating

If the browser reports a dynamic module fetch failure, close only the Cartoon Studio terminal (not Voice Studio or other applications), run `git pull --ff-only` in the Cartoon Studio folder, and launch `START-STUDIO.bat` again. Then hard-refresh the browser (Ctrl+F5). The frontend now loads with the previous 2D server's existing module routes and checks the backend's voice-profile version before generating speech. A stale server is identified with a restart notice rather than a blank studio.

### Novas aventuras de cinco minutos

- **Criar novo episódio / prévia** writes and archives an original adventure. Leave the theme empty for a new suggestion, or enter a theme, choose the language and local text model.
- The first automatic adventure is **O Mistério do Arco-Íris** (available without Ollama); further adventures use the installed Ollama model. Invalid or substantially duplicated dialogue/title is rejected instead of silently replaying an old film. Review each AI-written storyboard for age suitability and factual accuracy.
- **Gerar MP4 da aventura** renders the current preview at 720p/24 fps, or creates a new episode when no new preview is active. Use the history to intentionally reopen an earlier episode. Archives are stored as JSON under `exports/episode-history/` on your PC; earlier videos and the existing curated library are unchanged.
- 18 new procedural 2D environment types, with persistent scene seeds and 10 distinct locations per episode. These are generated illustrations, not downloaded images or an external image-generation service. Original cast and page turns remain unchanged. The voices and no-background-music mix remain unchanged.
- If Ollama is unavailable after the first adventure, start Ollama or select an installed text model and retry. No automatic fallback to the old film. Keep the episode archive when backing up or reinstalling the studio.


### Sincronização por fala (v5)
- A aventura do arco-íris agora tem 80 falas curtas, com 10 capítulos. A versão antiga no histórico é atualizada ao abrir, sem apagar o JSON original ou MP4 existente.
- Objetos, quantidades e gestos são dirigidos por cada fala. Flor-coração vermelha, peixes e cenouras contáveis, braços abertos, gestos e efeitos específicos. Novos episódios do Ollama usam o vocabulário visual; revise a prévia porque um modelo pode escrever detalhes que o renderizador não conhece.
- As trocas normais de diálogo têm cerca de 0,2–0,35 s de pausa após a fala; tempo extra é reservado a participação infantil e finais de capítulo. A meta é 300 s, mas a duração real pode variar com o TTS para preservar a fala inteira e não inserir longos silêncios.
- Use **Testar sincronização (3 falas)** para produzir um MP4 curto com as vozes reais e conferir os três exemplos. Depois abra a aventura no histórico para o MP4 completo. A produção sincronizada usa o renderizador vetorial 720p/24 FPS.

### Geração confiável (v6)
- A geração automática, com o tema vazio, oferece primeiro episódios inéditos originais já verificados: **O Mistério do Arco-Íris**, depois **A Festa das Formas**. Não reutiliza episódios já registrados no histórico e não depende de Ollama para essas duas histórias.
- Para temas personalizados ou depois de utilizar as histórias disponíveis, Ollama continua sendo o diretor. A importação agora corrige metadados de animação opcionais (sinônimos, maiúsculas, valores ausentes), aceita 6–10 falas por capítulo e pequenas repetições naturais, mas rejeita roteiros repetidos, falas vazias, locais inválidos e repetição excessiva. Erros específicos com capítulo e fala são registrados no terminal. Nenhum episódio antigo é silenciosamente renderizado como novo.
