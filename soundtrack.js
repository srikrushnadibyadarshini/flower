// Web Audio API Procedural Romantic Ambient Soundtrack & Audio Analyser
// Provides a deeply emotional, cinematic ambient soundscape in D Minor
// Also supports loading custom user audio files via File / URL

class RomanticSoundtrack {
  constructor() {
    this.ctx = null;
    this.analyser = null;
    this.dataArray = null;
    this.isPlaying = false;
    this.isMuted = false;
    this.volume = 0.75;
    this.masterGain = null;
    this.customAudio = null;
    this.customSource = null;
    this.mode = 'ambient'; // 'ambient' | 'custom'
    this.intervalId = null;
    this.reverbNode = null;
    this.audioData = {
      bass: 0,
      mid: 0,
      treble: 0,
      energy: 0
    };
  }

  init() {
    if (this.ctx) return;
    const AudioContext = window.AudioContext || window.webkitAudioContext;
    this.ctx = new AudioContext();

    this.analyser = this.ctx.createAnalyser();
    this.analyser.fftSize = 256;
    this.analyser.smoothingTimeConstant = 0.85;
    this.dataArray = new Uint8Array(this.analyser.frequencyBinCount);

    this.masterGain = this.ctx.createGain();
    this.masterGain.gain.setValueAtTime(this.volume, this.ctx.currentTime);

    // Create algorithmic convolution reverb for a lush cathedral hall acoustic
    this.createConvolver();

    this.masterGain.connect(this.analyser);
    this.analyser.connect(this.ctx.destination);
  }

  createConvolver() {
    const rate = this.ctx.sampleRate;
    const length = rate * 3.5; // 3.5 seconds reverb tail
    const impulse = this.ctx.createBuffer(2, length, rate);
    const left = impulse.getChannelData(0);
    const right = impulse.getChannelData(1);

    for (let i = 0; i < length; i++) {
      const decay = Math.exp(-i / (rate * 1.2));
      left[i] = (Math.random() * 2 - 1) * decay;
      right[i] = (Math.random() * 2 - 1) * decay;
    }

    this.reverbNode = this.ctx.createConvolver();
    this.reverbNode.buffer = impulse;
    this.reverbNode.connect(this.masterGain);
  }

  playPianoNote(freq, timeOffset = 0, duration = 3.2, velocity = 0.45) {
    if (!this.ctx || !this.isPlaying || this.mode !== 'ambient') return;
    const t = this.ctx.currentTime + timeOffset;

    // Harmonic layers for a rich, warm felt piano tone
    const osc1 = this.ctx.createOscillator();
    const osc2 = this.ctx.createOscillator();
    const oscSub = this.ctx.createOscillator();
    const noteGain = this.ctx.createGain();
    const filter = this.ctx.createBiquadFilter();

    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(1400, t);
    filter.frequency.exponentialRampToValueAtTime(350, t + duration);

    osc1.type = 'triangle';
    osc1.frequency.setValueAtTime(freq, t);

    osc2.type = 'sine';
    osc2.frequency.setValueAtTime(freq * 2, t); // 1st overtone

    oscSub.type = 'sine';
    oscSub.frequency.setValueAtTime(freq * 0.5, t); // gentle warm sub

    // Envelope
    noteGain.gain.setValueAtTime(0.0001, t);
    noteGain.gain.exponentialRampToValueAtTime(velocity * 0.35, t + 0.04);
    noteGain.gain.exponentialRampToValueAtTime(velocity * 0.18, t + 0.5);
    noteGain.gain.exponentialRampToValueAtTime(0.0001, t + duration);

    osc1.connect(filter);
    osc2.connect(filter);
    oscSub.connect(filter);

    filter.connect(noteGain);
    noteGain.connect(this.masterGain);
    if (this.reverbNode) {
      noteGain.connect(this.reverbNode);
    }

    osc1.start(t);
    osc2.start(t);
    oscSub.start(t);
    osc1.stop(t + duration);
    osc2.stop(t + duration);
    oscSub.stop(t + duration);
  }

  startAmbientSoundtrack() {
    if (this.mode !== 'ambient') return;
    
    // Romantic D-minor / F-major chord progression with lyrical arpeggiations:
    // Dm9 -> BbMaj7 -> Fmaj7 -> C(add9) / Gm7 -> A7sus4
    const chords = [
      // Dm9: D3, F3, A3, C4, E4
      { bass: 146.83, notes: [220.00, 261.63, 329.63, 440.00, 523.25] },
      // BbMaj7: Bb2, D3, F3, A3, D4
      { bass: 116.54, notes: [174.61, 220.00, 293.66, 349.23, 440.00] },
      // Fmaj7: F2, A3, C4, E4, G4
      { bass: 87.31, notes: [174.61, 220.00, 261.63, 329.63, 392.00] },
      // C(add9): C3, G3, D4, E4, G4
      { bass: 130.81, notes: [196.00, 293.66, 329.63, 392.00, 523.25] },
      // Gm9: G2, D3, F3, Bb3, D4
      { bass: 98.00, notes: [146.83, 174.61, 233.08, 293.66, 349.23] },
      // Asus4: A2, E3, A3, D4, E4
      { bass: 110.00, notes: [164.81, 220.00, 293.66, 329.63, 440.00] },
    ];

    let chordIndex = 0;
    const playChordCycle = () => {
      if (!this.isPlaying || this.mode !== 'ambient') return;
      const current = chords[chordIndex % chords.length];
      chordIndex++;

      // Deep root cello/piano bass note
      this.playPianoNote(current.bass, 0, 4.8, 0.55);

      // Delicate lyrical melody notes spaced gracefully
      current.notes.forEach((freq, idx) => {
        const delay = 0.2 + idx * 0.55 + Math.random() * 0.15;
        this.playPianoNote(freq, delay, 3.8, 0.38 - idx * 0.03);
      });

      // Extra top shimmer note
      const shimmer = current.notes[Math.floor(Math.random() * current.notes.length)] * 2;
      this.playPianoNote(shimmer, 2.2 + Math.random() * 0.5, 3.2, 0.18);
    };

    playChordCycle();
    this.intervalId = setInterval(playChordCycle, 3800);
  }

  play() {
    this.init();
    if (this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
    this.isPlaying = true;

    if (this.mode === 'custom' && this.customAudio) {
      this.customAudio.play();
    } else {
      this.startAmbientSoundtrack();
    }
  }

  pause() {
    this.isPlaying = false;
    if (this.intervalId) {
      clearInterval(this.intervalId);
      this.intervalId = null;
    }
    if (this.customAudio) {
      this.customAudio.pause();
    }
  }

  toggle() {
    if (this.isPlaying) {
      this.pause();
    } else {
      this.play();
    }
    return this.isPlaying;
  }

  setVolume(val) {
    this.volume = Math.max(0, Math.min(1, val));
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.setValueAtTime(this.isMuted ? 0 : this.volume, this.ctx.currentTime);
    }
  }

  toggleMute() {
    this.isMuted = !this.isMuted;
    this.setVolume(this.volume);
    return this.isMuted;
  }

  loadCustomAudioFile(file) {
    this.init();
    if (this.intervalId) {
      clearInterval(this.intervalId);
      this.intervalId = null;
    }

    if (this.customAudio) {
      this.customAudio.pause();
      this.customAudio.src = '';
    }

    const url = URL.createObjectURL(file);
    this.customAudio = new Audio(url);
    this.customAudio.loop = true;
    this.customAudio.crossOrigin = "anonymous";

    if (!this.customSource) {
      this.customSource = this.ctx.createMediaElementSource(this.customAudio);
      this.customSource.connect(this.masterGain);
    }

    this.mode = 'custom';
    if (this.isPlaying) {
      this.customAudio.play();
    }
    return file.name;
  }

  update() {
    if (!this.analyser || !this.isPlaying) {
      this.audioData.bass = 0;
      this.audioData.mid = 0;
      this.audioData.treble = 0;
      this.audioData.energy = 0;
      return this.audioData;
    }

    this.analyser.getByteFrequencyData(this.dataArray);
    const bins = this.dataArray.length; // 128 bins

    // Bass: bins 1 to 12
    let bassSum = 0;
    const bassCount = 12;
    for (let i = 1; i <= bassCount; i++) {
      bassSum += this.dataArray[i];
    }
    const currentBass = bassSum / (bassCount * 255);

    // Mid: bins 13 to 45
    let midSum = 0;
    const midCount = 33;
    for (let i = 13; i <= 45; i++) {
      midSum += this.dataArray[i];
    }
    const currentMid = midSum / (midCount * 255);

    // Treble: bins 46 to 100
    let trebleSum = 0;
    const trebleCount = 55;
    for (let i = 46; i <= 100; i++) {
      trebleSum += this.dataArray[i];
    }
    const currentTreble = trebleSum / (trebleCount * 255);

    // Smooth response
    this.audioData.bass += (currentBass - this.audioData.bass) * 0.25;
    this.audioData.mid += (currentMid - this.audioData.mid) * 0.25;
    this.audioData.treble += (currentTreble - this.audioData.treble) * 0.25;
    this.audioData.energy = (this.audioData.bass * 1.5 + this.audioData.mid * 1.0 + this.audioData.treble * 0.8) / 3.3;

    return this.audioData;
  }
}

export const soundEngine = new RomanticSoundtrack();
