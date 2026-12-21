#!/usr/bin/env python3
"""Extract the control-box clip and remove its backdrop using the hero's matte pipeline.

Usage: python3 scripts/controller-frames.py /path/to/control-box.mp4
Requires macOS Vision, swiftc, ffmpeg, and cwebp. Outputs 1280x720 transparent
WebP frames at the original 24 fps (96 frames for the supplied four-second clip).
"""
import argparse
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
import subprocess
import tempfile

parser = argparse.ArgumentParser(description=__doc__)
parser.add_argument("video", type=Path)
args = parser.parse_args()
site = Path(__file__).resolve().parents[1]
output = site / "public/controller/frames"
output.mkdir(parents=True, exist_ok=True)

def run(*args):
    subprocess.run([str(arg) for arg in args], check=True)

with tempfile.TemporaryDirectory(prefix="cryocore-controller-") as tmp:
    work = Path(tmp)
    matte = work / "transparent"
    matte.mkdir()
    run("ffmpeg", "-hide_banner", "-loglevel", "error", "-i", args.video.resolve(),
        "-an", "-vf", "fps=24,scale=1280:720:force_original_aspect_ratio=decrease,pad=1280:720:(ow-iw)/2:(oh-ih)/2",
        work / "frame-%03d.png")
    frames = sorted(work.glob("frame-*.png"))
    if len(frames) != 96:
        raise SystemExit(f"Expected 96 frames, got {len(frames)}. Update FRAME_COUNT in Controller.tsx for a different clip.")
    run("swiftc", "-O", "-module-cache-path", work / "swift-cache",
        site / "scripts/cutout.swift", "-o", work / "cutout")
    run(work / "cutout", matte, *frames)
    def convert(frame):
        number = frame.stem.rsplit("-", 1)[1]
        run("cwebp", "-quiet", "-q", "86", "-alpha_q", "100",
            matte / frame.name, "-o", output / f"f_{number}.webp")
    with ThreadPoolExecutor(max_workers=4) as pool:
        list(pool.map(convert, frames))
print(f"Wrote {len(frames)} transparent frames to {output}")
