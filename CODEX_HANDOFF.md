# CryoCore website: handoff for Codex

Repo: `~/Documents/nightroot-lunar-systems` (site in `website/`, Vite + React + TS + Tailwind).
All work below is **local and uncommitted**. Do not push or deploy without the owner's OK.

## Run
    cd website && npm run build && npx vite preview --port 4317 --strictPort
    http://localhost:4317/#controller   (a #hash skips the opening animation)

## What changed
1. New section `src/sections/Controller.tsx`, placed right after the Hero in `App.tsx`.
   - Scroll-driven canvas: assembled box -> screws, lid, boards, nuts, cables separate.
   - Layers in `public/controller/*.webp` (about 250 KB), cut from `assets/controller/reference.png`
     by `scripts/controller-layers.swift` (usage in the file header).
   - Coordinates are in the 1536x1536 upscaled reference frame.
   - Reduced motion: one static exploded view with labels, no tall scroll track.
2. `Hero.tsx`: closing button is now "Next: what drives it" -> `#controller`.
3. `Vision.tsx`: vision heading + mission side by side, three evidence cards, caveat panel, values checklist.
   All citations and qualification text kept.
4. `Team.tsx`: centred intro (pill, title, two paragraphs). Cards and photo unchanged.
5. `Applications.tsx`: glacier panel widens to full bleed on scroll, content fades up.
6. `.gitignore` gained `.gstack/` (added by the screenshot tool).

## 21st.dev references (previews inspected; layouts adapted by hand, no source code copied)
- Evidence cards: https://21st.dev/@tommyjepsen/components/stats-section-with-text
- Values list: https://21st.dev/@tommyjepsen/components/feature-with-advantages
- Team intro: https://21st.dev/@shadcnspace/components/team-02
- Applications entrance: https://21st.dev/@cnippet-dev/components/scroll-reveal
  (the widening background panel is custom, not from that component)

## Google Flow: NOT done
The animation is NOT a Flow clip. In the Chrome-extension session Flow showed "You must be 18 or older";
computer use can only view Chrome, not click in it. No credits were used and nothing was generated.
Only an eligible adult should run Flow, under their own account.

Prompt (attach `website/assets/controller/reference.png` as the END frame):
> Product animation of this exact electronics enclosure. Fixed camera, no zoom, no cuts, consistent soft
> studio lighting, plain uniform deep navy background, generous margin on all sides. Start fully assembled
> and closed. Smoothly unscrew the four screws, lift the slotted lid, raise the electronics, and separate
> the parts into exactly the exploded arrangement of the reference image. Keep every wire connected to the
> same terminals, same colours, same proportions. No new parts, no morphing, no text, no hands.

To use a good clip: check wiring frame by frame, extract about 80 frames with ffmpeg, remove the
background (see `scripts/cutout.swift`, whose colour limits are tuned for the old backdrop), export WebP,
and draw them in `Controller.tsx` the way `Hero.tsx` draws `public/frames/`.

## Findings to resolve
- **Auger claim vs CAD:** the site says "dual counter-rotating augers" (Hero ticker, Innovation) and
  "Dual auger" (Engineering). `cad/parts/PRINT_GUIDE.md` shows one GM37 motor and one auger nose with
  right-hand flights per pod. Confirm with the team which is true.
- **Board mismatch:** CAD notes say ESP32-DevKitM-1; the reference image shows an ESP-WROOM-32 style board.
  Site copy just says "ESP32 board".
- **Part names** (DRV8871, INA219) come from the CAD notes.
- **Reference image is only 512x512**, so the box looks soft on large screens. A larger original would fix it;
  re-run the layer script (polygons assume the same framing).
- Existing issues, not fixed: phone nav labels cut to three letters (`floating-navbar.tsx`, `slice(0, 3)`);
  team cards clip "Tap to flip" on a 1440px screen; team photo is still a placeholder;
  the pod hero ignores reduced motion.

## Verified
- `npm run build` passes (only the existing large-chunk warning).
- Headless Chromium screenshots at 1440x900 and 390x844; reduced motion checked at both, no page errors.
- Not tested on a real phone or in Safari, and card flipping was not re-clicked.


## Codex update: supplied control-box video
- Replaced the manually animated reference layers in `Controller.tsx` with scroll playback of the supplied four-second, 24 fps clip (96 frames).
- Frames live in `public/controller/frames/f_001.webp` through `f_096.webp`; their navy backdrop is removed using the same `scripts/cutout.swift` pipeline as the drill hero.
- Updated source dimensions, framing, and final-state callout coordinates to the video. Reduced motion shows the final exploded frame.
- Regenerate on macOS: `python3 scripts/controller-frames.py "/path/to/control-box.mp4"` (requires ffmpeg, swiftc, cwebp).
- Source supplied by owner: `~/Downloads/Product_animation_of_electronics…_9650b909.mp4`. The MP4 is not bundled in the public website.
- Older reference layers and the layer-generation script are retained as source material; the section no longer loads them.
- Changes remain local. Do not push or deploy without the owner's approval.


## Control-box narration and continuous hardware story
- `HardwareStory.tsx` now places the drill and control box on one persistent cloud background. The ticker follows both chapters.
- `hardware-callout.tsx` is extracted from the existing drill callout; both hardware sections use the same leader-line cards.
- The control-box timeline opens the enclosure first, then reveals explanations for the lid/fasteners, motor driver, ESP32, current sensor, power, cabling and enclosure.
- Phones show one explanation at a time. Reduced motion shows a static exploded frame and a readable parts list.
- Frames begin loading four viewports before the box arrives, with six concurrent decoding workers and a static poster during cold loads.
- Browser-control connection remained unavailable during this update, so live scrolling/performance still needs visual review. Production build passes.


## Vision evidence cards: Peak Chart
- Added the owner-supplied Louis Studios component at `src/components/ui/peak-chart.tsx` and integrated it in `Vision.tsx`.
- Cards keep the supplied canvas glow, animated reveal, dot, counter and hover behavior, sized to each responsive grid column.
- Removed demo period controls/trend arrows from the three claim instances. The first uses the cited noon/midnight observations and a derived 284 K difference. The other two show single reference points, not invented time series.
- Added observed-point hover snapping, static accessible values, live reduced-motion handling and shared cached background layers. Existing evidence, citations and caveats remain below the visuals.
- No additional dependencies or shadcn setup required. Build passes; browser-control host is still unavailable for visual inspection.


## Particle-title bridge between hardware animations
- Added the supplied `src/components/ui/particle-title.tsx`, with CryoCore palettes, Space Grotesk, multiline fitting, and a short first gather.
- `HardwareStory.tsx` now orders the chapters: drill expansion, full-height particle title, control-box animation, ticker.
- Title: "Below, the drill. Above, the control." The drill's continue button now targets `#control-story`; the title's button targets `#controller`.
- Particle work pauses off-screen and when the tab is hidden. Reduced motion retains the real heading without canvas animation.
- No additional dependencies. Changes stay local.


## Latest polish
- Removed the CC-01 badge/status prefix from the floating navigation and removed the designation from page-description metadata.
- Particle title now uses Space Grotesk 700 in the canvas, font loader and fallback heading, with an 88 px desktop maximum and responsive fitting.
- Peak Chart uses navy surfaces, glacier-blue glow/grid, lemon lines/markers/figures, and cool-white text. The original animation remains.
- Each vision claim has one concise summary; the full explanation, original numbers and citations are available in native expandable Evidence & sources disclosures.
- Reused the owner-supplied Peak Chart already installed locally; no dependency reinstall or credential access needed.
