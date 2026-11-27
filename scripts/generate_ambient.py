"""Synthesize a restrained 56s dark-ambient soundtrack for the Braess's Paradox film."""

from __future__ import annotations

import math
import os
import struct
import wave

SAMPLE_RATE = 44100
DURATION_SEC = 56.0
TOTAL_SAMPLES = int(SAMPLE_RATE * DURATION_SEC)


def clamp_sample(v: float) -> int:
    s = max(-0.95, min(0.95, v))
    return int(s * 32767.0)


def smoothstep(edge0: float, edge1: float, x: float) -> float:
    t = max(0.0, min(1.0, (x - edge0) / (edge1 - edge0)))
    return t * t * (3.0 - 2.0 * t)


def main() -> None:
    out_dir = os.path.join(os.path.dirname(os.path.dirname(__file__)), "public")
    os.makedirs(out_dir, exist_ok=True)
    out_path = os.path.join(out_dir, "ambient.wav")

    # Frequencies in D minor / Dsus2
    f_root = 73.416  # D2
    f_fifth = 110.0  # A2
    f_octave = 146.832  # D3
    f_ninth = 164.814  # E3
    f_minor_third = 174.614  # F3
    f_tension = 155.563  # Eb3 (subtle tension during Nash lock-in)

    two_pi = 2.0 * math.pi
    frames = bytearray()

    for i in range(TOTAL_SAMPLES):
        t = i / SAMPLE_RATE

        # Tension envelope rises during Act 3 (17..31s) and resolves in Act 5 (40..47s)
        tension_in = smoothstep(16.0, 29.0, t)
        tension_out = 1.0 - smoothstep(39.6, 46.5, t)
        tension = tension_in * tension_out

        # Shortcut discovery chime shimmer around 8.4s..13s
        chime_env = 0.0
        if 8.4 <= t <= 14.0:
            dt = t - 8.4
            chime_env = math.exp(-dt * 0.75) * smoothstep(0.0, 0.15, dt)

        # Sever transition pulse at 39.6s
        sever_env = 0.0
        if 39.6 <= t <= 43.0:
            dt = t - 39.6
            sever_env = math.exp(-dt * 1.4) * smoothstep(0.0, 0.05, dt)

        # Slow breathing LFO
        lfo_a = 0.5 + 0.5 * math.sin(two_pi * 0.08 * t)
        lfo_b = 0.5 + 0.5 * math.cos(two_pi * 0.055 * t)

        # Warm sub & pad layers
        bass = 0.28 * math.sin(two_pi * f_root * t)
        bass += 0.07 * math.sin(two_pi * f_root * 2.0 * t)

        pad_l = (
            0.16 * math.sin(two_pi * f_fifth * t)
            + 0.12 * (0.6 + 0.4 * lfo_a) * math.sin(two_pi * f_octave * t + 0.4)
            + 0.09 * (1.0 - tension * 0.7) * math.sin(two_pi * f_ninth * t + 0.8)
            + 0.08 * math.sin(two_pi * (f_minor_third + 0.25) * t)
        )
        pad_r = (
            0.16 * math.sin(two_pi * (f_fifth + 0.35) * t + 0.3)
            + 0.12 * (0.6 + 0.4 * lfo_b) * math.sin(two_pi * (f_octave - 0.25) * t + 1.1)
            + 0.09 * (1.0 - tension * 0.7) * math.sin(two_pi * (f_ninth - 0.3) * t + 0.2)
            + 0.08 * math.sin(two_pi * (f_minor_third - 0.2) * t + 0.7)
        )

        # Subtle harmonic tension layer during congestion
        dissonance = tension * 0.09 * math.sin(two_pi * f_tension * t + 0.3 * math.sin(t * 2.2))

        # Restrained 60 BPM soft pulse (beats every 1.0s)
        beat_phase = t % 1.0
        pulse = 0.11 * math.exp(-beat_phase * 8.5) * math.sin(two_pi * 55.0 * beat_phase)

        # Gentle bell-like harmonic at shortcut & sever moments
        chime = chime_env * 0.11 * math.sin(two_pi * 440.0 * t) + chime_env * 0.05 * math.sin(
            two_pi * 659.25 * t
        )
        sever = sever_env * 0.12 * math.sin(two_pi * 293.66 * t)

        # Overall master fade in/out
        master = smoothstep(0.0, 2.2, t) * (1.0 - smoothstep(52.5, 56.0, t))

        left = master * (bass + pad_l + dissonance + pulse + chime * 0.7 + sever)
        right = master * (bass + pad_r + dissonance + pulse + chime + sever * 0.7)

        frames.extend(struct.pack("<hh", clamp_sample(left), clamp_sample(right)))

    with wave.open(out_path, "wb") as wf:
        wf.setnchannels(2)
        wf.setsampwidth(2)
        wf.setframerate(SAMPLE_RATE)
        wf.writeframes(bytes(frames))

    print(f"Generated {out_path} ({os.path.getsize(out_path)} bytes)")


if __name__ == "__main__":
    main()
