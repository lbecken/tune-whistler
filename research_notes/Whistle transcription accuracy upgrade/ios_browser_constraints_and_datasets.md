# iOS browser engineering constraints, in-browser pitch/transcription building blocks, and whistle/hum evaluation datasets (as of Dec 2026)

Scope note: research done 2026-12-05 with about 24 search/fetch calls. Several sub-questions were not verified (see each Gaps list). Anything marked "UNVERIFIED" or listed under Gaps comes from prior background knowledge, not from a source fetched in this session. Do not cite those items as fact.

## 1. iOS Safari capture quality: is the signal degraded by iOS audio processing?

### Takeaway
iOS Safari capture is not a clean "measurement" path. As of iOS 26.4/27, WebKit reporters say `echoCancellation` is effectively the only audio constraint Safari applies. Starting capture switches the system audio session to play-and-record (the "VC"/voice-call level), and that has a string of documented side effects: lower output volume, output rerouted to the earpiece, ducking, mono/low-rate output, and crackle on iOS 26.2+. Bluetooth/AirPods input runs at about 16 kHz and has historically broken Web Audio capture. No web API gives you an unprocessed or "measurement"-mode mic. The safest design is: always read the real settings and sample rate at runtime, recommend wired or built-in mic (never AirPods mic), and avoid playing audio through the speaker while recording.

### Cited Findings
**Constraints and voice processing**
- WebKit bug 311451, "Degraded audio quality with microphone enabled" (filed 2026-04-03, WebRTC component, status NEW, unassigned, rdar://174529097):
  - Repro: start playback, then call `getUserMedia({audio})` with or without `echoCancellation:false`. Output drops to a lower sample rate and stereo becomes mono.
  - The reporter says `echoCancellation` is "the only constraint Safari currently applies."
  - Reported on iOS 26.4 (iPhone 15 Pro) and described as longstanding.
  - An Oct 2026 comment says that on iOS 27 it has become audible crackling, and links bug 326286: "REGRESSION (iOS 26.2 - 27): Audio output crackles while getUserMedia mic capture with echo cancellation is active."
  - No WebKit engineer has responded and no workaround is documented.
  - — [WebKit bug 311451](https://bugs.webkit.org/show_bug.cgi?id=311451)
- WebKit bug 218012 (filed 2020-10-21, Safari 14; resolved "CONFIGURATION CHANGED", last modified 2026-05-20): Web Audio playback volume drops sharply once mic permission is granted.
  - Reproduced across iOS 13.5.1, 14.x, 15.x, 16.2/16.4, 17.3.1 and 18.6. A 2024 comment reports ducking: output volume drops whenever the user speaks.
  - WebKit engineer youenn fablet: "starting capture changes the audio session category," which likely causes this. Suspending and resuming the AudioContext restored volume for some users.
  - James Howard (WebKit): Safari's play-and-record category options can route output to the earpiece receiver.
  - The fix in bug 233316 covered only MediaStreamTrack audio, not Web Audio. Remaining work moved to bug 236219.
  - Workarounds with mixed results:
    - Route Web Audio through a MediaStreamAudioDestinationNode.
    - Set `navigator.audioSession.type='play-and-record'` before capture and back to `'playback'` afterward. Reported working on iOS 16.4 beta 2; the API is not available on 16.2/16.3.
    - Disable AGC/EC/NS. This helped on iPadOS 17 but did not help on iOS 18.6.
  - — [WebKit bug 218012](https://bugs.webkit.org/show_bug.cgi?id=218012)
- WebKit bug 286680: `getUserMedia({audio:{echoCancellation:{exact:false}}})` failed with OverconstrainedError. Fixed by a WebKit commit in January 2025. So older iOS versions may reject `exact:false`; use plain `false`, not `exact`. — [WebKit bug 286680](https://bugs.webkit.org/show_bug.cgi?id=286680); [webkit-changes commit, Jan 2025](https://lists.webkit.org/pipermail/webkit-changes/2025-January/313045.html)
- WebKit bug 179411 is an older report that the echoCancellation constraint had no effect. I did not verify its current status. — [WebKit bug 179411](https://bugs.webkit.org/show_bug.cgi?id=179411)
- Safari 26.0 release notes:
  - The `configurationchange` event now fires "when a microphone's echo cancellation mode changes." This suggests iOS can toggle voice processing underneath a live track, so apps should listen for this event and re-check `getSettings()`.
  - MediaRecorder gains ALAC and PCM support.
  - The Speaker Selection API arrives on iOS.
  - `enumerateDevices` fixes.
  - — [WebKit Features in Safari 26.0](https://webkit.org/blog/17333/webkit-features-in-safari-26-0/)
- Apple forum report: Safari 26 on macOS records stereo even when `channelCount:1` is requested, if echo cancellation is off. Mono works with EC on. This is evidence that the EC-off path uses a different capture unit, and that `channelCount` is not reliably honoured. — [Apple Developer Forums 804765](https://developer.apple.com/forums/thread/804765) (per search snippet; not fetched in full)
- iOS 26.1 beta regression: `getUserMedia({audio:true})` failed with "No AVAudioSessionCaptureDevice device". Reported fixed in a later beta. — [Apple Developer Forums 802555](https://developer.apple.com/forums/thread/802555)
- Mic routing: a forum report says the WebRTC stream sounds like it uses the headset/receiver-area mic at low volume rather than the bottom mic. The suggested fix (AVAudioSession category) is only available to native apps. — [Apple Developer Forums 747942](https://developer.apple.com/forums/thread/747942)

**Audio Session API**
- The W3C Audio Session spec defines `navigator.audioSession.type` values including `'play-and-record'`, for cases where the microphone is in use. — [W3C Audio Session](https://www.w3.org/TR/audio-session/); [MDN AudioSession.type](https://developer.mozilla.org/docs/Web/API/AudioSession/type)
- Support: Safari and iOS Safari from 16.4. MDN marks the API experimental; web-features marks it "Limited availability". — [caniuse mdn-api_audiosession_type](https://caniuse.com/mdn-api_audiosession_type); [web-features explorer](https://web-platform-dx.github.io/web-features-explorer/features/audio-session)
- Known issue on iOS 17.4: with type `'play-and-record'`, accessing the mic still pauses other apps' audio. — [WebKit bug 264473](https://bugs.webkit.org/show_bug.cgi?id=264473) (from search snippet)
- The spec exposes no "measurement" mode or voice-processing toggle. No source found shows any WebKit path to AVAudioSession `.measurement` mode (see Gaps).

**Does processing damage steady whistles?**
- On discuss-webrtc, a developer reports that sustained tones lose loudness under WebRTC processing. Two explanations were offered:
  - Noise suppression treats a steady note as stationary noise.
  - AGC, whose RNN-based voice-activity detector gives a constant tone a low speech probability and so lowers the gain.
  - Another poster saw dropouts even with noise suppression off.
  - No resolution was reached.
  - — [discuss-webrtc: "How to avoid loudness reduction for sustained tones?"](https://groups.google.com/g/discuss-webrtc/c/PDZYMzAI-_Y)
- Mozilla's WebRTC blog notes that browser audio constraints are tuned for speech, not music. — [Mozilla WebRTC blog: audio constraints](https://blog.mozilla.org/webrtc/fiddle-of-the-week-audio-constraints/)
- Chrome has a separate post on disabling platform/hardware noise suppression, which shows that OS-level NS can exist outside the browser's own pipeline. — [Chrome blog: disabling hardware noise suppression](https://developer.chrome.com/blog/disabling-hardware-noise-suppression)

**Sample rate and Bluetooth**
- WebKit bug 216349: when a Bluetooth headset or AirPods is the input, `onaudioprocess` is never called; the built-in mic works. Reported on iOS Safari too. Tied to the AirPods' 16 kHz rate. — [WebKit bug 216349](https://bugs.webkit.org/show_bug.cgi?id=216349)
- WebKit bug 232728: Bluetooth headsets (AirPods included) generally run at 16 kHz, versus a native 44.1/48 kHz. Switching devices caused pitch and speed distortion ("chipmunk" / "demon voice"). — [WebKit bug 232728](https://bugs.webkit.org/show_bug.cgi?id=232728)
- WebKit bug 232822 ("Audio Rate Gets Messed up With Safari WebRTC and Bluetooth Switching") is marked resolved/fixed. I did not establish the fix version. — [WebKit bug 232822](https://bugs.webkit.org/show_bug.cgi?id=232822)
- WebKit bug 221334: Web Audio becomes delayed and glitchy with AirPods once mic permission is requested. — [WebKit bug 221334](https://bugs.webkit.org/show_bug.cgi?id=221334)

**Latency and timing APIs**
- `AudioContext.getOutputTimestamp()`: iOS Safari since 14.5. — [caniuse getOutputTimestamp](https://caniuse.com/mdn-api_audiocontext_getoutputtimestamp)
  - An Apple forum thread reports a regression after iOS 15.1: the returned `contextTime` was far smaller than `currentTime`, so the two were not in the same units. — [Apple Developer Forums 696356](https://developer.apple.com/forums/thread/696356)
- `baseLatency`: iOS Safari since 14.5. — [caniuse baseLatency](https://caniuse.com/mdn-api_audiocontext_baselatency)
- `outputLatency`: Safari support since 18.4, per web.dev. caniuse did not confirm it. — [web.dev audio output latency](https://web.dev/articles/audio-output-latency)
- Related WebKit bug on output-latency/timestamp: [WebKit bug 215591](https://bugs.webkit.org/show_bug.cgi?id=215591).

**Haptic metronome alternative**
- iOS Safari does not support `navigator.vibrate`; caniuse lists iOS 3.2–26.3 as unsupported. — [caniuse vibration](https://caniuse.com/mdn-api_navigator_vibrate)
- Non-standard workaround: toggling `<input type="checkbox" switch>` fires the Taptic Engine. WebKit lists this from iOS 18.0; some sources say Safari 17.4. Libraries such as ios-haptics use it. — [WebKit bug 285120](https://bugs.webkit.org/show_bug.cgi?id=285120); [ios-haptics how it works](https://mintlify.wiki/tijnjh/ios-haptics/guides/how-it-works)
  - These tricks generally need a user gesture per tap. A polyfill claims to work without user interaction only on iOS 18–18.3. — [ios-vibrator-pro-max](https://awesome.ecosyste.ms/projects/github.com%2Fsamdenty%2Fios-vibrator-pro-max)

### Inferences
- The app's constraints object is probably only partly honoured. `noiseSuppression:false` and `autoGainControl:false` may be ignored, and whether EC-off truly bypasses voice processing (VPIO) is unconfirmed. The app should log `track.getSettings()` and `track.getCapabilities()` on the iPhone 11 and store them alongside each WAV as diagnostic metadata.
- The noise-burst metronome through the speaker is doubly harmful:
  - It bleeds into the mic.
  - Playing output while capturing is exactly the condition that triggers the play-and-record session side effects in bugs 218012, 311451 and 326286.
- Better options for the metronome, in order:
  - Headphones (wired preferred; Bluetooth output only with built-in mic input, if iOS allows that route).
  - A visual metronome, or a count-in only (silence during the take).
  - Known-signal gating: mark frames within about ±30 ms of each scheduled click as unreliable for pitch.
  - Subtraction is hard because the speaker-to-mic path is non-linear and the latency is unknown.
- Before analysis, always resample to a fixed internal rate using the actual `AudioContext.sampleRate` / track settings. Detect 16 or 24 kHz input (the Bluetooth HFP mic) and warn the user, since whistles at 1–3 kHz plus harmonics survive 16 kHz, but quality drops.
- To check whether AGC or NS hurts the take, record a steady sine played from a second device. Look for level dips or "pumping" in the stored WAV, or for the level fading over 1–3 s of a sustained whistle.

### Gaps
- No primary source found on whether WebKit uses VoiceProcessingIO or RemoteIO when `echoCancellation:false`, or on what `getSettings()` reports for `noiseSuppression`/`autoGainControl` on iOS 26/27. This needs an on-device test.
- No source on built-in mic selection (front, bottom or back) or the built-in high-pass/beamforming for web capture. No WebKit path to `.measurement` mode was found.
- Typical round-trip latency on iPhone (speaker+mic, AirPods) was not found in any source. Measure it with a loopback click test.
- AudioWorklet render quantum is 128 frames per the Web Audio spec. Safari AudioWorklet dropout reports were not checked this session.
- Whether `outputLatency` values are reliable on iOS: no data.
- Background (UNVERIFIED): iOS 27 shipped in Sept 2026. A WebKit bug snippet mentions "Safari 27.2" and "27.3 on iOS", which supports this, but release notes were not fetched.

## 2. Running models and heavy DSP in iOS Safari

### Takeaway
Single-threaded WASM (with SIMD) is the dependable baseline on every target iOS version. WebGPU shipped by default in Safari 26 (iOS 26+), so it is only an option for iOS 26+ devices; the iPhone 11 can run iOS 26. WASM threads need cross-origin isolation (COOP/COEP, supported since Safari 15.2), which GitHub Pages can only get through a coi-serviceworker shim. WebNN is not available in Safari. The strongest candidate small models are:
- SwiftF0: about 96k params, 46.9–2093.75 Hz.
- PESTO: about 130k params, streaming, under 10 ms latency.
- CREPE-tiny: about 487k params, around 1–2 MB.
- Basic Pitch: Apache-2.0, TF.js package.

All of these are tiny enough for offline re-analysis on an A13 in single-threaded WASM. essentia.js is AGPL-3.0, and its CREPE weights are CC BY-NC-ND.

### Cited Findings
**Runtimes**
- Safari 26.0 ships WebGPU on macOS, iOS, iPadOS and visionOS. WebKit names ONNX Runtime and Transformers.js as working frameworks. Safari 26.0 also adds a new in-place WebAssembly interpreter for faster launch and lower memory, and AudioEncoder/AudioDecoder (WebCodecs). — [WebKit Features in Safari 26.0](https://webkit.org/blog/17333/webkit-features-in-safari-26-0/)
- `navigator.gpu` requires iOS 26 / macOS Tahoe or later. — [WebKit bug 299237](https://bugs.webkit.org/show_bug.cgi?id=299237) (search snippet)
- The onnxruntime-web README (v1.29.0) compatibility table still lists Safari iOS as: WASM ✔, WebGL ✔ (maintenance mode), WebGPU ✘, WebNN ✘. — [onnxruntime-web 1.29.0 README](https://cdn.jsdelivr.net/npm/onnxruntime-web@1.29.0/README.md)
  - CONFLICT: WebKit's Safari 26 post says ONNX Runtime works on WebGPU. Treat ORT-WebGPU on iOS as officially unlisted and test it.
- WebNN: ORT's table lists it only for Chrome/Edge on Windows behind a flag; not in Safari. — same README
- The Safari 26.0 post does not mention WebNN, relaxed SIMD or memory64. — [WebKit Safari 26.0](https://webkit.org/blog/17333/webkit-features-in-safari-26-0/)
- Safari 15.2 (released 2021-12-13) added COOP/COEP headers. With `Cross-Origin-Opener-Policy: same-origin` plus `Cross-Origin-Embedder-Policy: require-corp`, SharedArrayBuffer and WASM threads are enabled. — [WebKit: New features in Safari 15.2](https://webkit.org/blog/12140/new-webkit-features-in-safari-15-2/); [WebKit bug 229559](https://bugs.webkit.org/show_bug.cgi?id=229559)
- GitHub Pages cannot set headers. Projects ship coi-serviceworker (MIT, by Guido Zuidhof) as `enable-threads.js` to inject COOP/COEP; check `self.crossOriginIsolated`. — [HF Space enable-threads.js](https://huggingface.co/spaces/awacke1/OpenAI-CLIP-JavaScript/blob/b1e8f113f8d61ecdee10cc2f114d528c8de86585/enable-threads.js)
  - mini-coi says it always uses `require-corp` "to have this working on Safari." — [mini-coi](https://github.com/WebReflection/mini-coi)
  - A WebKit bug reports problems with nested module workers under a COOP/COEP-injecting service worker (Safari 27.2); a coworker could not reproduce it on iOS 27.3. — [WebKit bug 322883](https://bugs.webkit.org/show_bug.cgi?id=322883)

**Packages and models**
- **pitchy** (McLeod Pitch Method, pure JS, aimed at real-time tuners):
  - npm 4.0.x/4.1.0. v4 has no functional changes over v3.
  - Single maintainer; last release about one year old per Socket.
  - — [pitchy GitHub](https://github.com/ianprime0509/pitchy); [Socket pitchy](https://socket.dev/npm/package/pitchy)
- **pitchfinder** (YIN, AMDF, McLeod, etc.): latest 2.3.x, last release over 2–3 years ago. Stale. — [pitchfinder GitHub](https://github.com/peterkhayes/pitchfinder); [Snyk](https://security.snyk.io/package/npm/pitchfinder)
- **essentia.js**:
  - Licence AGPL-3.0; a commercial licence is available on request.
  - Runs in browser and Node for real-time and offline analysis; described as "under rapid development."
  - Essentia models are CC BY-NC-ND 4.0, though CREPE/OpenL3 architectures derive from MIT work. These licence statements conflict, so check each model.
  - — [essentia.js](https://essentia.upf.edu/essentiajs); [Essentia licensing](https://essentia.upf.edu/licensing_information.html); [Essentia models LICENSE](https://essentia.upf.edu/models/LICENSE)
  - Whether the WASM build exposes PitchYinProbabilistic or PitchMelodia was not verified (see Gaps).
- **Basic Pitch** (Spotify):
  - Apache-2.0. The TypeScript package `@spotify/basic-pitch` (repo spotify/basic-pitch-ts) uses `@tensorflow/tfjs` and accepts a model URL.
  - The model is also published in CoreML, TFLite and ONNX formats. A community ONNX port exists: daserge/basic-pitch-onnx.
  - Model file size was not confirmed. Spotify describes it as lightweight.
  - — [basic-pitch-ts](https://github.com/spotify/basic-pitch-ts); [basic-pitch](https://github.com/spotify/basic-pitch); [Spotify engineering blog](https://engineering.atspotify.com/meet-basic-pitch/); [HF basic-pitch-onnx](https://huggingface.co/daserge/basic-pitch-onnx)
- **SwiftF0** (arXiv 2508.18440, Aug 2025):
  - 95,842 parameters; claims about 42× faster than CREPE on CPU.
  - Range 46.875–2093.75 Hz (G1–C7). Uses ONNX inference; pip package `swift-f0`; the web demo uses ONNX.
  - ONNX file size not confirmed.
  - The 2093.75 Hz ceiling is below the top of the whistling range (whistles often run about 500 Hz–3+ kHz; UNVERIFIED). This matters for high whistles.
  - — [SwiftF0 arXiv](https://arxiv.org/abs/2508.18440v1); [swift-f0 PyPI](https://pypi.org/project/swift-f0/)
- **PESTO** (Sony CSL, arXiv 2508.01488, 2025 journal version):
  - About 130k parameters, latency under 10 ms, streamable VQT with cached convolutions.
  - Offline speed is about 12× real-time in plain PyTorch.
  - No official ONNX/web port found. An HF repo, Scicom-intl/fcpe-onnx, mentions a "pesto-onnx" sibling, unverified.
  - — [PESTO arXiv](https://arxiv.org/abs/2508.01488); [SonyCSLParis/pesto](https://github.com/SonyCSLParis/pesto)
- **FCPE ONNX**: about 10.8M parameters. — [Scicom-intl/fcpe-onnx](https://huggingface.co/Scicom-intl/fcpe-onnx)
- **CREPE**:
  - Capacities tiny/small/medium/large/full. The official browser demo uses a stripped-down model with under 3% of the parameters.
  - Tiny is 487,096 params and small 1,629,192 (MLX port). crepe-tiny f16 GGUF is 0.93 MB versus 42.4 MB for full. The full TFLite fp16 is 44.5 MB.
  - Essentia documents CREPE conversion to TF.js.
  - — [CREPE demo](https://marl.github.io/crepe); [marl/crepe](https://github.com/marl/crepe); [crepe-mlx](https://huggingface.co/clarsam/crepe-mlx); [crepe-GGUF](https://huggingface.co/cstr/crepe-GGUF); [CREPE LiteRT](https://huggingface.co/litert-community/CREPE-pitch-LiteRT); [Essentia conversion wiki](https://github.com/MTG/essentia.js/wiki/Converting-Essentia-TensorFlow-Models)
- **fnaught**: another lightweight monophonic F0 model, a single 428 KB ONNX file, same 46.875–2093.75 Hz range. Provenance and quality unverified. — [HF fnaught](https://huggingface.co/mnaoizyyy/fnaught)

### Inferences
- Recommended architecture for GitHub Pages:
  - Keep the live MPM for UI feedback.
  - After recording, run offline re-analysis in a Web Worker using onnxruntime-web single-threaded WASM (no COI needed). This avoids coi-serviceworker risk; for sub-500k-param models, threads are not needed.
  - Optionally try WebGPU on iOS 26+ behind feature detection.
- A neural f0 tracker alone gives frame f0. Note segmentation (onset/offset, quantisation) still needs an HMM/Viterbi layer, a pYIN-style note tracker, or Basic Pitch's note head.
- Licence-safe stack: SwiftF0 (check repo licence) or PESTO (check repo licence), Basic Pitch (Apache-2.0), pitchy (MIT; UNVERIFIED), and your own TypeScript/Rust pYIN. Avoid essentia.js unless the app is AGPL.
- OfflineAudioContext can resample to 16 kHz (CREPE / SwiftF0 input rate; UNVERIFIED for SwiftF0) and apply a BiquadFilter high-pass before inference.

### Gaps
- iOS PWA memory limits: no primary source found.
- Measured ORT-web latency for these models on A13: not found. These are inferences only; a benchmark is needed.
- Not verified this session:
  - aubiojs (WASM aubio, GPL-3.0 as aubio itself; UNVERIFIED) maintenance.
  - essentia.js algorithm availability: PitchYinProbabilistic, PitchMelodia, onset detectors.
  - ml5 pitchDetection model size.
  - Magenta SPICE TF.js status.
  - RMVPE ONNX size.
  - Rust crates: `pitch-detection` (McLeod/autocorrelation), `pyin` crate, rustfft.
  - TF.js iOS WebGL backend issues.
  - LiteRT.js / MediaPipe audio.
- Licences of SwiftF0 and PESTO repos not checked.

## 3. Evaluation data for whistling and humming

### Takeaway
No public dataset combines real whistling with note- or f0-level annotations; I found only song-label corpora (MLEnd). The best annotated proxies:
- HumTrans: 56 h humming with MIDI; CC BY-NC 4.0; onset alignment is flawed, so use the corrected "Dynamic HumTrans" subset.
- Vocadito: 40 solo-singing excerpts with f0 and two note annotations; CC BY 4.0.
- MDB-stem-synth: 230 resynthesised stems with perfect f0; CC BY-NC 4.0.
- MTG-QBH: 118 sung or hummed queries, song labels only.

A 2026 study found that synthetic whistles did not transfer to real whistles. That makes a small in-house real corpus (whistle along to known MIDI in headphones, then align) the necessary ground truth.

### Cited Findings
- **MLEnd Hums and Whistles** (Queen Mary University of London students):
  - Labels: song (8 songs including Potter, Frozen, Hakuna, Mamma, Panther, Rain, Showman, StarWars), performance type (hum/whistle), interpreter ID, demographics. No pitch or note annotations.
  - Download via `pip install mlend` then `download_hums_whistles`. Licence not stated on the page.
  - — [MLEnd Hums and Whistles](https://mlenddatasets.github.io/hums_whistles); [mlend PyPI](https://pypi.org/project/mlend/)
  - Size is described as hums and whistles of 8 songs from about 200 people. — [Rivolta 2026, arXiv 2610.25371](https://arxiv.org/pdf/2610.25371)
- **Rivolta, "Whistle and Wrong Lyrics: Synthetic Queries Are Not Enough for Real-World Query-by-Melody"** (arXiv 2610.25371, 18 Oct 2026):
  - Uses 339 real MLEnd test whistles and synthetic whistles (physics-grounded generator, DDSP whistle synth, commercial neural model) rendered from the melodies of 11,083 songs.
  - Synthetic training improved synthetic test top-1 (whistles 0.180 to 0.251) but not real-whistle retrieval (210/339 versus a 214/339 baseline).
  - Conclusion: real queries must be collected. Code is public; data is "will be released."
  - — [arXiv 2610.25371](https://arxiv.org/abs/2610.25371)
- **HumTrans** (Liu et al., 2023, arXiv 2309.09623):
  - 56.22 h of humming, 44.1 kHz WAV, each paired with a MIDI label.
  - 10 music-trained students (5 men, 5 women) hummed while a score and melody audio played as reference.
  - CC BY-NC 4.0, on Hugging Face (dadinghh2/HumTrans) with official train/valid/test splits.
  - — [HumTrans arXiv](https://arxiv.org/abs/2309.09623v2); [HF HumTrans](https://huggingface.co/datasets/dadinghh2/HumTrans)
- **Dynamic HumTrans** (Gupta et al., 2024, arXiv 2410.05455): reports that HumTrans onsets and offsets are poorly aligned. They release heuristically corrected onset/offset labels, a subset whose note counts match, and code on GitHub. — [Dynamic HumTrans](https://arxiv.org/pdf/2410.05455)
- **Vocadito** (Bittner et al., 2021):
  - 40 short solo monophonic singing excerpts. Frame-level f0, two note annotations from two annotators, lyrics, language.
  - CC BY 4.0. Zenodo record 5557945 (vocadito.zip, about 58.5 MB; a newer version exists). Included in mirdata.
  - — [Vocadito Zenodo](https://zenodo.org/records/5557945); [arXiv 2110.05580](https://arxiv.org/abs/2110.05580)
- **MTG-QBH** (UPF, Salamon/Serrà/Gómez):
  - 118 a cappella sung or hummed queries by 17 subjects, recorded on a basic laptop mic, 11–98 s each (mean 26.8 s).
  - Metadata only: song labels, no f0 or notes. Target audio not included.
  - Zenodo record 1290712, v1.0, Nov 2012, about 223 MB. For academic research; cite the paper.
  - — [MTG-QBH page](https://www.upf.edu/web/mtg/mtg-qbh); [Zenodo 1290712](https://zenodo.org/record/1290712)
- **MDB-stem-synth**:
  - 230 resynthesised solo stems from MedleyDB with "perfect" f0 CSVs (time, Hz; 0 = unvoiced).
  - Built with the Salamon et al. ISMIR 2017 analysis/resynthesis method.
  - CC BY-NC 4.0. Zenodo 1481172, about 1.8 GB.
  - — [Zenodo 1481172](https://zenodo.org/records/1481172); [mirdata loader](https://mirdata.readthedocs.io/en/latest/_modules/mirdata/datasets/mdb_stem_synth.html)
- Lyra-QBH (Tencent QQ Music humming dataset) exists. Details not checked. — [Lyra-QBH](https://lyracobar.y.qq.com/hum_dataset_eng.html)

### Inferences
- An evaluation design that fits the app:
  1. Note-level, real-device ground truth. Users whistle or hum along with a MIDI melody in wired headphones (no bleed), on the same iPhone pipeline. Labels come from the MIDI, aligned by DTW or onset fitting on the recorded f0, then hand-corrected in the app's own score editor. This mirrors how HumTrans was collected.
  2. Frame-f0 ground truth via MDB-stem-synth-style resynthesis. Track f0 of real whistles offline (e.g. pYIN or CREPE-full on desktop), then resynthesise a sinusoid plus noise with that exact contour and play it through the iPhone speaker into a second device, or inject it digitally. This yields perfect f0 for real contours (vibrato, scoops).
  3. Public sanity sets: Vocadito (notes and f0, CC BY), the HumTrans test split (use the corrected labels), MDB-stem-synth (f0). Use MLEnd whistles only for song-level checks.
- Metrics: mir_eval `transcription` (onset ±50 ms, pitch ±50 cents, optional offset 20%/50 ms) and `melody` (RPA, RCA, VR, VFA, OA). These standard definitions are from background knowledge and were not fetched this session. A JS port is easy to write, or score offline in Python.
- Per Rivolta 2026, do not rely on synthetic whistles alone for evaluation or training.

### Gaps
- Not verified this session; size, licence and annotation details would come from background knowledge only:
  - MIR-QBSH (Jang; believed to include ground-truth semitone/pitch vectors and MIDI)
  - IOACAS QBH
  - TONAS (flamenco singing with note annotations)
  - MIR-1K
  - PTDB-TUG (speech with laryngograph f0)
  - Molina et al. 2014 SVT evaluation dataset (38 sung melodies with note annotations)
  - FSD50K / AudioSet "Whistling" class (clip-level labels only)
  - Silbo Gomero / whistled-language corpora
- MLEnd licence and exact counts not confirmed on the official page.
- No JS implementation of mir_eval was found or verified.
