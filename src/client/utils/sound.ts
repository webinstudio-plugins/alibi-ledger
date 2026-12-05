type Cue = 'paper' | 'ink' | 'stamp' | 'win';
let audio: AudioContext | undefined;
export function playSound(cue: Cue, muted: boolean) {
  if (muted) return;
  try {
    audio ??= new AudioContext();
    const ctx = audio;
    if (ctx.state === 'suspended') void ctx.resume().catch(() => undefined);
    const tone = (
      start: number,
      end: number,
      delay: number,
      length: number,
      gain: number,
      type: OscillatorType
    ) => {
      const oscillator = ctx.createOscillator(),
        volume = ctx.createGain(),
        t = ctx.currentTime + delay;
      oscillator.type = type;
      oscillator.frequency.setValueAtTime(start, t);
      oscillator.frequency.exponentialRampToValueAtTime(end, t + length);
      volume.gain.setValueAtTime(0.0001, t);
      volume.gain.exponentialRampToValueAtTime(gain, t + 0.006);
      volume.gain.exponentialRampToValueAtTime(0.0001, t + length);
      oscillator.connect(volume).connect(ctx.destination);
      oscillator.start(t);
      oscillator.stop(t + length);
      oscillator.onended = () => {
        oscillator.disconnect();
        volume.disconnect();
      };
    };
    if (cue === 'win')
      [392, 494, 587].forEach((f, i) =>
        tone(f, f, 0.075 * i, 0.38, 0.037, 'triangle')
      );
    if (cue === 'stamp') {
      tone(132, 39, 0, 0.15, 0.16, 'sine');
      tone(620, 110, 0.012, 0.045, 0.035, 'triangle');
    }
    if (cue === 'ink') tone(880, 440, 0, 0.045, 0.035, 'triangle');
    if (cue === 'paper') {
      tone(1250, 630, 0, 0.045, 0.012, 'sawtooth');
      tone(820, 360, 0.035, 0.055, 0.012, 'triangle');
    }
  } catch {
    /* Reddit may suspend audio while the iframe is hidden. */
  }
}
