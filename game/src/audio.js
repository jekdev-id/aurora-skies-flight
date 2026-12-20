// Procedural cockpit audio: engine hum, wind and ring chimes. No audio files.
export class FlightAudio {
  constructor() { this.ctx = null; }
  start() {
    if (this.ctx) { this.ctx.resume(); return; }
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    this.ctx = new AC();
    this.master = this.ctx.createGain();
    this.master.gain.value = 0.16;
    this.master.connect(this.ctx.destination);
    this.engine = this.ctx.createOscillator();
    this.engine.type = 'sawtooth';
    this.engine.frequency.value = 82;
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass'; filter.frequency.value = 420;
    this.engineGain = this.ctx.createGain(); this.engineGain.gain.value = 0.5;
    this.engine.connect(filter).connect(this.engineGain).connect(this.master);
    this.engine.start();
  }
  setThrottle(t, speed) {
    if (!this.ctx) return;
    this.engine.frequency.setTargetAtTime(62 + t * 95 + speed * 0.08, this.ctx.currentTime, 0.12);
    this.engineGain.gain.setTargetAtTime(0.28 + t * 0.5, this.ctx.currentTime, 0.15);
  }
  chime(good = true) {
    if (!this.ctx) return;
    const notes = good ? [880, 1318] : [220, 164];
    notes.forEach((freq, i) => {
      const osc = this.ctx.createOscillator(), gain = this.ctx.createGain();
      osc.type = 'sine'; osc.frequency.value = freq;
      const at = this.ctx.currentTime + i * 0.11;
      gain.gain.setValueAtTime(0.0001, at);
      gain.gain.exponentialRampToValueAtTime(0.7, at + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, at + 0.55);
      osc.connect(gain).connect(this.master);
      osc.start(at); osc.stop(at + 0.6);
    });
  }
}
