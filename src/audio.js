let audioContext = null;

function getAudioContext() {
  if (audioContext) return audioContext;
  const AudioContextClass = window.AudioContext || window.webkitAudioContext;
  if (!AudioContextClass) return null;
  audioContext = new AudioContextClass();
  return audioContext;
}

function resumeAudio(context) {
  if (!context) return;
  if (context.state === 'suspended' || context.state === 'interrupted') {
    context.resume().catch(() => {});
  }
}

/**
 * Membuka AudioContext saat gesture pengguna (tombol mulai).
 * iOS Safari memblokir audio yang baru dibuat setelah timer selesai.
 */
export function primeZenAudio() {
  try {
    resumeAudio(getAudioContext());
  } catch (e) {
    console.warn('AudioContext tidak bisa disiapkan:', e);
  }
}

export function playZenChime() {
  try {
    const ctx = getAudioContext();
    if (!ctx) return;
    resumeAudio(ctx);

    const frequencies = [528, 660, 792];
    const now = ctx.currentTime;

    frequencies.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now);
      gain.gain.setValueAtTime(0.001, now);
      gain.gain.exponentialRampToValueAtTime(0.18 / (idx + 1), now + 0.05);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 1.8);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 1.85);
    });
  } catch (e) {
    console.warn('AudioContext tidak diizinkan:', e);
  }
}
