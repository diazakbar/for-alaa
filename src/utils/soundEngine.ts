// Web Audio API Romantic Ambient Synth & Dual-Track MP3 Audio Engine
// Track 1: Main Background Music (plays across all slides except Slide 6 when Track 2 is set)
// Track 2: Dedicated Vinyl / Top Anthem Song (auto-plays exclusively on Slide 6!)

class SoundEngine {
  private ctx: AudioContext | null = null;
  private isMuted: boolean = false;
  private bgmTimer: number | null = null;
  private isPlayingBgm: boolean = false;
  private isOnAnthemSlide: boolean = false;
  private stepIndex: number = 0;

  private customAudio: HTMLAudioElement | null = null;
  private customAudioUrl: string = '';

  private anthemAudio: HTMLAudioElement | null = null;
  private anthemAudioUrl: string = '';

  private initContext() {
    if (typeof window === 'undefined') return;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
  }

  public setCustomAudioUrl(url: string) {
    const cleanUrl = url.trim();
    if (this.customAudioUrl === cleanUrl) return;
    this.customAudioUrl = cleanUrl;

    if (this.customAudio) {
      this.customAudio.pause();
      this.customAudio = null;
    }

    if (cleanUrl) {
      const audio = new Audio(cleanUrl);
      audio.loop = true;
      audio.volume = 0.45;
      audio.onerror = () => {
        this.customAudio = null;
        if (this.isPlayingBgm && !this.isMuted && !this.shouldPlayAnthemTrack()) {
          this.startSynthLoop();
        }
      };
      this.customAudio = audio;

      if (this.isPlayingBgm && !this.isMuted && !this.shouldPlayAnthemTrack()) {
        this.stopBgmLoopOnly();
        audio.play().catch(() => {
          this.customAudio = null;
          this.startSynthLoop();
        });
      }
    } else if (this.isPlayingBgm && !this.isMuted && !this.shouldPlayAnthemTrack()) {
      this.startSynthLoop();
    }
  }

  public setAnthemAudioUrl(url: string) {
    const cleanUrl = url.trim();
    if (this.anthemAudioUrl === cleanUrl) return;
    this.anthemAudioUrl = cleanUrl;

    if (this.anthemAudio) {
      this.anthemAudio.pause();
      this.anthemAudio = null;
    }

    if (cleanUrl) {
      const audio = new Audio(cleanUrl);
      audio.loop = true;
      audio.volume = 0.62;
      audio.onerror = () => {
        this.anthemAudio = null;
        // Fallback to main BGM if anthem file fails to load
        if (this.isPlayingBgm && !this.isMuted) {
          this.resumeMainChannel();
        }
      };
      this.anthemAudio = audio;

      if (this.isOnAnthemSlide && this.isPlayingBgm && !this.isMuted) {
        this.pauseMainChannelOnly();
        audio.currentTime = 0;
        audio.play().catch(() => {});
      }
    } else if (this.isOnAnthemSlide && this.isPlayingBgm && !this.isMuted) {
      // Anthem track cleared while on Slide 6 -> resume main BGM
      this.resumeMainChannel();
    }
  }

  private shouldPlayAnthemTrack(): boolean {
    return this.isOnAnthemSlide && this.anthemAudio !== null;
  }

  public setAnthemSlideActive(active: boolean) {
    if (this.isOnAnthemSlide === active) return;
    this.isOnAnthemSlide = active;

    if (!this.isPlayingBgm || this.isMuted) {
      if (!active && this.anthemAudio) {
        this.anthemAudio.pause();
      }
      return;
    }

    if (active && this.anthemAudio) {
      // Pause Track 1 (Main BGM) and play Track 2 (Vinyl Anthem) from the beginning!
      this.pauseMainChannelOnly();
      this.anthemAudio.currentTime = 0;
      this.anthemAudio.play().catch(() => {
        // Fallback to main BGM if blocked/error
        this.resumeMainChannel();
      });
    } else {
      // Leaving Slide 6 -> stop Track 2 and seamlessly resume Track 1!
      if (this.anthemAudio) {
        this.anthemAudio.pause();
      }
      this.resumeMainChannel();
    }
  }

  public hasDedicatedAnthemTrack(): boolean {
    return Boolean(this.anthemAudioUrl);
  }

  public restartAnthemTrack() {
    if (this.anthemAudio && !this.isMuted) {
      this.anthemAudio.currentTime = 0;
      this.anthemAudio.play().catch(() => {});
    }
  }

  private pauseMainChannelOnly() {
    this.stopBgmLoopOnly();
    if (this.customAudio) {
      this.customAudio.pause();
    }
  }

  private resumeMainChannel() {
    if (this.isMuted || !this.isPlayingBgm) return;
    this.initContext();
    if (this.customAudio) {
      this.stopBgmLoopOnly();
      this.customAudio.play().catch(() => {
        this.customAudio = null;
        this.startSynthLoop();
      });
    } else {
      this.startSynthLoop();
    }
  }

  public getMuted() {
    return this.isMuted;
  }

  public toggleMute(): boolean {
    this.isMuted = !this.isMuted;
    if (this.isMuted) {
      this.pauseMainChannelOnly();
      if (this.anthemAudio) this.anthemAudio.pause();
    } else {
      this.initContext();
      if (this.isPlayingBgm) {
        if (this.shouldPlayAnthemTrack() && this.anthemAudio) {
          this.anthemAudio.play().catch(() => {
            this.resumeMainChannel();
          });
        } else {
          this.resumeMainChannel();
        }
      }
    }
    return this.isMuted;
  }

  private anthemUnlockedOnIos: boolean = false;

  private unlockAnthemForIosAutoAdvance() {
    if (this.anthemUnlockedOnIos || !this.anthemAudio || this.shouldPlayAnthemTrack()) return;
    const audio = this.anthemAudio;
    const targetVol = 0.62;
    audio.volume = 0;
    const p = audio.play();
    if (p !== undefined) {
      p.then(() => {
        if (!this.shouldPlayAnthemTrack()) {
          audio.pause();
          audio.currentTime = 0;
        }
        audio.volume = targetVol;
        this.anthemUnlockedOnIos = true;
      }).catch(() => {
        audio.volume = targetVol;
      });
    } else {
      audio.volume = targetVol;
    }
  }

  public startBgm() {
    this.isPlayingBgm = true;
    if (this.isMuted) return;
    this.initContext();
    this.unlockAnthemForIosAutoAdvance();

    if (this.shouldPlayAnthemTrack() && this.anthemAudio) {
      this.pauseMainChannelOnly();
      this.anthemAudio.play().catch(() => {
        this.resumeMainChannel();
      });
      return;
    }

    this.resumeMainChannel();
  }

  private startSynthLoop() {
    if (this.bgmTimer !== null) return;

    // Warm dreamy major-7th / add9 progression (Fmaj7 -> Em7 -> Dm7 -> Cmaj9)
    const progression = [
      [174.61, 220.0, 261.63, 329.63, 392.0],
      [164.81, 246.94, 293.66, 392.0, 493.88],
      [146.83, 220.0, 261.63, 349.23, 440.0],
      [130.81, 196.0, 246.94, 293.66, 392.0],
    ];

    const playStep = () => {
      if (this.isMuted || !this.isPlayingBgm || this.shouldPlayAnthemTrack() || !this.ctx) return;
      const chordIdx = Math.floor(this.stepIndex / 4) % progression.length;
      const subStep = this.stepIndex % 4;
      const chord = progression[chordIdx];

      if (subStep === 0) {
        this.playWarmPad([chord[0], chord[2], chord[3]], 2.6, 0.026);
      }
      const arpNote = chord[(subStep + 1) % chord.length] * (subStep === 3 ? 2 : 1);
      this.playBellNote(arpNote, 1.1, 0.024);

      this.stepIndex++;
    };

    playStep();
    this.bgmTimer = window.setInterval(playStep, 680);
  }

  private stopBgmLoopOnly() {
    if (this.bgmTimer !== null) {
      clearInterval(this.bgmTimer);
      this.bgmTimer = null;
    }
  }

  public stopBgm() {
    this.isPlayingBgm = false;
    this.pauseMainChannelOnly();
    if (this.anthemAudio) {
      this.anthemAudio.pause();
    }
  }

  private playWarmPad(freqs: number[], duration: number, volume: number) {
    if (!this.ctx || this.isMuted) return;
    const now = this.ctx.currentTime;
    freqs.forEach((freq) => {
      if (!this.ctx) return;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now);

      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(volume, now + 0.35);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(now);
      osc.stop(now + duration + 0.05);
    });
  }

  private playBellNote(freq: number, duration: number, volume: number) {
    if (!this.ctx || this.isMuted) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = 'triangle';
    osc.frequency.setValueAtTime(freq, now);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(volume, now + 0.03);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.05);
  }

  public playPop(pitchMultiplier = 1) {
    if (this.isMuted) return;
    this.initContext();
    if (!this.ctx) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(420 * pitchMultiplier, now);
    osc.frequency.exponentialRampToValueAtTime(680 * pitchMultiplier, now + 0.09);

    gain.gain.setValueAtTime(0.05, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.11);

    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start(now);
    osc.stop(now + 0.12);
  }

  public playSecretUnlock() {
    if (this.isMuted) return;
    this.initContext();
    if (!this.ctx) return;
    const notes = [523.25, 659.25, 783.99, 1046.5, 1318.5];
    notes.forEach((n, idx) => {
      window.setTimeout(() => {
        this.playBellNote(n, 0.55, 0.065);
      }, idx * 70);
    });
  }

  public playGenreChord(index: number) {
    if (this.isMuted) return;
    this.initContext();
    const chords = [
      [261.63, 329.63, 392.0, 493.88],
      [293.66, 369.99, 440.0, 554.37],
      [329.63, 415.3, 493.88, 622.25],
      [349.23, 440.0, 523.25, 659.25],
    ];
    const chord = chords[index % chords.length];
    chord.forEach((freq, i) => {
      window.setTimeout(() => this.playBellNote(freq, 0.7, 0.05), i * 45);
    });
  }

  public playHeartbeat() {
    if (this.isMuted) return;
    this.initContext();
    if (!this.ctx) return;
    const pulse = (delayMs: number, strength: number) => {
      window.setTimeout(() => {
        if (!this.ctx || this.isMuted) return;
        const now = this.ctx.currentTime;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(110, now);
        osc.frequency.exponentialRampToValueAtTime(48, now + 0.14);
        gain.gain.setValueAtTime(strength, now);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.16);
        osc.connect(gain);
        gain.connect(this.ctx.destination);
        osc.start(now);
        osc.stop(now + 0.18);
      }, delayMs);
    };
    pulse(0, 0.12);
    pulse(170, 0.08);
  }

  public playVinylScratch() {
    if (this.isMuted) return;
    this.initContext();
    if (!this.ctx) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(180, now);
    osc.frequency.linearRampToValueAtTime(520, now + 0.07);
    osc.frequency.linearRampToValueAtTime(210, now + 0.14);

    gain.gain.setValueAtTime(0.025, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.15);
    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start(now);
    osc.stop(now + 0.16);
  }
}

export const soundEngine = new SoundEngine();
