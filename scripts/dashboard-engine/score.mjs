// Original electronic cue. No music from the store trailer is used.
import { writeFileSync } from "node:fs";

export function score(path, duration) {
    const hz = 48000,
        beat = 60 / 96,
        tau = 2 * Math.PI;
    const pcm = Buffer.alloc(hz * duration * 4);
    const chords = [
        [38, 57, 60, 64, 65],
        [34, 53, 57, 60, 62],
        [41, 57, 60, 64, 67],
        [36, 55, 60, 62, 64],
    ];
    const note = (m) => 440 * 2 ** ((m - 69) / 12);
    const clamp = (x) => Math.max(0, Math.min(x, 1));
    const phase = (f, t) => Math.sin(tau * f * t);
    let seed = 1708,
        previous = 0;
    for (let i = 0; i < pcm.length / 4; i++) {
        const t = i / hz,
            b = t / beat,
            bar = Math.floor(b / 4),
            dt = t % beat;
        const chord = chords[Math.floor(bar / 2) % 4];
        const bass = note(chord[0]);
        const accent = b % 4 < 1 || (b % 4 >= 2 && b % 4 < 3);
        const kick = accent
            ? 0.28 *
              phase(48, dt + 0.22 * (1 - Math.exp(-dt * 24))) *
              Math.exp(-dt * 15)
            : 0;
        const low =
            (0.13 * phase(bass, t) + 0.05 * phase(bass * 2, t)) *
            Math.exp(-dt * 2.8) *
            clamp(dt * 50);
        seed = (Math.imul(1664525, seed) + 1013904223) >>> 0;
        const noise = seed / 2147483648 - 1;
        const hat =
            (noise - previous) *
            0.036 *
            Math.exp(-((t + beat / 2) % beat) * 50);
        previous = noise;
        const step = Math.floor(b * 2),
            bell = note(chord[[1, 3, 2, 4, 3, 1, 4, 2][step % 8]] + 12);
        const u = t % (beat / 2);
        const arp =
            (phase(bell, u) + 0.23 * phase(2.003 * bell, u)) *
            Math.exp(-u * 16) *
            clamp(u * 130);
        const intro = clamp(t * 2) * clamp((duration - t) * 1.3);
        const duck =
            1 -
            0.67 *
                Math.max(
                    ...[
                        [0.3, 1.95],
                        [9.35, 17.1],
                        [25.1, 32.1],
                    ].map(
                        ([start, end]) =>
                            clamp((t - start + 0.25) * 4) *
                            clamp((end - t + 0.5) * 2),
                    ),
                );
        for (let side = 0; side < 2; side++) {
            let pad = 0;
            for (let j = 1; j < 5; j++) {
                const f = note(chord[j]);
                pad +=
                    phase(f + (side ? 1 : -1) * j * 0.073, t) +
                    0.28 * phase(2 * f, t);
            }
            const swell = clamp((b % 8) * 1.5) * clamp((8 - (b % 8)) * 1.2);
            const bed =
                0.044 * pad * swell + arp * (side === step % 2 ? 0.082 : 0.04);
            const mix =
                bed +
                low +
                clamp((t - 2.45) * 2) *
                    clamp(duration - 2.2 - t) *
                    (kick + hat);
            pcm.writeInt16LE(
                Math.round(32767 * Math.tanh(mix * 1.14) * duck * intro),
                i * 4 + side * 2,
            );
        }
    }
    writeFileSync(path, pcm);
}
