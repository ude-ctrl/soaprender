let audio: AudioContext | undefined;
export function studySound(correct: boolean, volume: number) {
  if (volume <= 0) return;
  try {
    audio ??= new AudioContext();
    void audio.resume().catch(() => {});
    const start = audio.currentTime;
    const tone = audio.createOscillator();
    const gain = audio.createGain();
    tone.type = 'sine';
    tone.frequency.setValueAtTime(correct ? 523 : 330, start);
    tone.frequency.setValueAtTime(correct ? 659 : 262, start + .09);
    gain.gain.setValueAtTime(.0001, start);
    gain.gain.exponentialRampToValueAtTime(Math.max(.0002, volume * .0011), start + .02);
    gain.gain.exponentialRampToValueAtTime(.0001, start + .2);
    tone.connect(gain).connect(audio.destination);
    tone.onended = () => { tone.disconnect(); gain.disconnect(); };
    tone.start(start); tone.stop(start + .21);
  } catch { /* Visual feedback remains available if the browser blocks audio. */ }
}
