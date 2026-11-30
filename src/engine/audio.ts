import { RadioStation, RingtoneId, VehicleType } from '../types/game';

class SoundEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private radioGain: GainNode | null = null;
  private engineOsc: OscillatorNode | null = null;
  private engineGain: GainNode | null = null;
  private sirenOsc: OscillatorNode | null = null;
  private sirenGain: GainNode | null = null;
  private tornadoOsc1: OscillatorNode | null = null;
  private tornadoOsc2: OscillatorNode | null = null;
  private tornadoGain: GainNode | null = null;
  private airRaidOsc1: OscillatorNode | null = null;
  private airRaidOsc2: OscillatorNode | null = null;
  private airRaidGain: GainNode | null = null;
  private rainNode: AudioBufferSourceNode | null = null;
  private rainGain: GainNode | null = null;
  private cityNode: AudioBufferSourceNode | null = null;
  private cityGain: GainNode | null = null;
  private muted = false;
  private masterVolume = 0.75;
  private radioVolume = 0.8;
  private initialized = false;
  private stepTimer = 0;
  private sirenPhase = 0;
  private tornadoSirenPhase = 0;
  private airRaidPhase = 0;
  private speechCooldown = 0;
  private radioTimer = 0;
  private radioStep = 0;
  private concertTimer = 0;
  private concertStep = 0;
  private protestTimer = 0;
  private protestStep = 0;
  private ringtoneId: RingtoneId = 'classic_olip';

  public init() {
    if (this.initialized) {
      if (this.ctx && this.ctx.state === 'suspended') {
        this.ctx.resume().catch(() => {});
      }
      return;
    }
    try {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return;
      this.ctx = new AudioCtx();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = this.muted ? 0 : this.masterVolume * 0.6;
      this.masterGain.connect(this.ctx.destination);

      this.radioGain = this.ctx.createGain();
      this.radioGain.gain.value = this.radioVolume;
      this.radioGain.connect(this.masterGain);

      // Engine synthesizer
      this.engineOsc = this.ctx.createOscillator();
      this.engineOsc.type = 'sawtooth';
      this.engineOsc.frequency.value = 52;
      const engineFilter = this.ctx.createBiquadFilter();
      engineFilter.type = 'lowpass';
      engineFilter.frequency.value = 240;
      this.engineGain = this.ctx.createGain();
      this.engineGain.gain.value = 0;
      this.engineOsc.connect(engineFilter);
      engineFilter.connect(this.engineGain);
      this.engineGain.connect(this.masterGain);
      this.engineOsc.start();

      // Police / Emergency Siren synthesizer
      this.sirenOsc = this.ctx.createOscillator();
      this.sirenOsc.type = 'triangle';
      this.sirenOsc.frequency.value = 680;
      this.sirenGain = this.ctx.createGain();
      this.sirenGain.gain.value = 0;
      this.sirenOsc.connect(this.sirenGain);
      this.sirenGain.connect(this.masterGain);
      this.sirenOsc.start();

      // Civil-defense Tornado Warning Siren ("Kasırga Alarmı" dual-tone wail)
      this.tornadoOsc1 = this.ctx.createOscillator();
      this.tornadoOsc1.type = 'sawtooth';
      this.tornadoOsc1.frequency.value = 410;
      this.tornadoOsc2 = this.ctx.createOscillator();
      this.tornadoOsc2.type = 'triangle';
      this.tornadoOsc2.frequency.value = 415;
      const tornadoFilter = this.ctx.createBiquadFilter();
      tornadoFilter.type = 'lowpass';
      tornadoFilter.frequency.value = 1150;
      this.tornadoGain = this.ctx.createGain();
      this.tornadoGain.gain.value = 0;
      this.tornadoOsc1.connect(tornadoFilter);
      this.tornadoOsc2.connect(tornadoFilter);
      tornadoFilter.connect(this.tornadoGain);
      this.tornadoGain.connect(this.masterGain);
      this.tornadoOsc1.start();
      this.tornadoOsc2.start();

      // Air-raid / Fighter-Jet Alert Siren ("Savaş Uçağı Alarmı")
      this.airRaidOsc1 = this.ctx.createOscillator();
      this.airRaidOsc1.type = 'sawtooth';
      this.airRaidOsc1.frequency.value = 320;
      this.airRaidOsc2 = this.ctx.createOscillator();
      this.airRaidOsc2.type = 'square';
      this.airRaidOsc2.frequency.value = 480;
      const airRaidFilter = this.ctx.createBiquadFilter();
      airRaidFilter.type = 'lowpass';
      airRaidFilter.frequency.value = 1050;
      this.airRaidGain = this.ctx.createGain();
      this.airRaidGain.gain.value = 0;
      this.airRaidOsc1.connect(airRaidFilter);
      this.airRaidOsc2.connect(airRaidFilter);
      airRaidFilter.connect(this.airRaidGain);
      this.airRaidGain.connect(this.masterGain);
      this.airRaidOsc1.start();
      this.airRaidOsc2.start();

      // Filtered noise buffer for city ambience and rain
      const bufferSize = this.ctx.sampleRate * 2;
      const noiseBuffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
      const data = noiseBuffer.getChannelData(0);
      let lastOut = 0;
      for (let i = 0; i < bufferSize; i++) {
        const white = Math.random() * 2 - 1;
        data[i] = (lastOut + 0.03 * white) / 1.03;
        lastOut = data[i];
      }

      // City ambience loop
      this.cityNode = this.ctx.createBufferSource();
      this.cityNode.buffer = noiseBuffer;
      this.cityNode.loop = true;
      const cityFilter = this.ctx.createBiquadFilter();
      cityFilter.type = 'lowpass';
      cityFilter.frequency.value = 320;
      this.cityGain = this.ctx.createGain();
      this.cityGain.gain.value = 0.08;
      this.cityNode.connect(cityFilter);
      cityFilter.connect(this.cityGain);
      this.cityGain.connect(this.masterGain);
      this.cityNode.start();

      // Rain loop
      this.rainNode = this.ctx.createBufferSource();
      this.rainNode.buffer = noiseBuffer;
      this.rainNode.loop = true;
      const rainFilter = this.ctx.createBiquadFilter();
      rainFilter.type = 'bandpass';
      rainFilter.frequency.value = 1400;
      rainFilter.Q.value = 0.6;
      this.rainGain = this.ctx.createGain();
      this.rainGain.gain.value = 0;
      this.rainNode.connect(rainFilter);
      rainFilter.connect(this.rainGain);
      this.rainGain.connect(this.masterGain);
      this.rainNode.start();

      this.initialized = true;
    } catch {
      // Ignore if audio context cannot start
    }
  }

  public setMuted(mute: boolean) {
    this.muted = mute;
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.setTargetAtTime(mute ? 0 : this.masterVolume * 0.6, this.ctx.currentTime, 0.05);
    }
  }

  public isMuted(): boolean {
    return this.muted;
  }

  public setMasterVolume(vol: number) {
    this.masterVolume = Math.max(0, Math.min(1, vol));
    if (this.masterGain && this.ctx && !this.muted) {
      this.masterGain.gain.setTargetAtTime(this.masterVolume * 0.6, this.ctx.currentTime, 0.05);
    }
  }

  public getMasterVolume(): number {
    return this.masterVolume;
  }

  public setRadioVolume(vol: number) {
    this.radioVolume = Math.max(0, Math.min(1, vol));
    if (this.radioGain && this.ctx) {
      this.radioGain.gain.setTargetAtTime(this.radioVolume, this.ctx.currentTime, 0.05);
    }
  }

  public getRadioVolume(): number {
    return this.radioVolume;
  }

  public update(
    dt: number,
    inVehicle: boolean,
    speed: number,
    isWalking: boolean,
    isRaining: boolean,
    isFlying: boolean,
    sirenActive = false,
    radioStation: RadioStation = 'Kapalı',
    concertActive = false,
    protestActive = false,
    memorialActive = false,
    tornadoSirenActive = false,
    fighterJetsActive = false,
    crashAlarmActive = false,
    vehicleType?: VehicleType,
    mountainWind = 0
  ) {
    if (!this.initialized || !this.ctx) return;
    const now = this.ctx.currentTime;
    this.speechCooldown = Math.max(0, this.speechCooldown - dt);

    if (this.engineGain && this.engineOsc) {
      if ((inVehicle || isFlying) && !memorialActive) {
        const absSpd = Math.abs(speed);
        let baseFreq = 46;
        let spdSlope = 2.4;
        let oscType: OscillatorType = 'sawtooth';
        if (isFlying) {
          baseFreq = 115;
          spdSlope = 1.4;
        } else if (vehicleType === 'motorcycle') {
          baseFreq = 72;
          spdSlope = 3.2;
          oscType = 'sawtooth';
        } else if (
          vehicleType === 'aloto_bus' ||
          vehicleType === 'school_bus' ||
          vehicleType === 'staff_shuttle' ||
          vehicleType === 'cargo_truck' ||
          vehicleType === 'armored_bank_truck' ||
          vehicleType === 'olip_fire'
        ) {
          baseFreq = 32;
          spdSlope = 1.65;
          oscType = 'triangle';
        } else if (
          vehicleType === 'luxury' ||
          vehicleType === 'docman_sarjor_missile' ||
          vehicleType === 'docman_meydan_missile' ||
          vehicleType === 'docman_trx_missile'
        ) {
          baseFreq = 54;
          spdSlope = 2.85;
          oscType = 'sawtooth';
        } else if (vehicleType === 'olip_speedboat' || vehicleType === 'olip_yacht') {
          baseFreq = 38;
          spdSlope = 1.85;
          oscType = 'triangle';
        }
        if (this.engineOsc.type !== oscType) {
          this.engineOsc.type = oscType;
        }
        const targetFreq = baseFreq + absSpd * spdSlope;
        this.engineOsc.frequency.setTargetAtTime(Math.min(310, targetFreq), now, 0.08);
        this.engineGain.gain.setTargetAtTime(isFlying ? 0.14 : 0.07 + Math.min(0.08, absSpd * 0.0018), now, 0.08);
      } else {
        this.engineGain.gain.setTargetAtTime(0, now, 0.1);
      }
    }

    if (this.sirenGain && this.sirenOsc) {
      if ((sirenActive || crashAlarmActive) && !isFlying && !memorialActive) {
        this.sirenPhase += dt * (crashAlarmActive ? 7.2 : 5.2);
        const freq = 670 + Math.sin(this.sirenPhase) * 270;
        this.sirenOsc.frequency.setTargetAtTime(freq, now, 0.04);
        this.sirenGain.gain.setTargetAtTime(crashAlarmActive ? 0.095 : 0.07, now, 0.06);
      } else {
        this.sirenGain.gain.setTargetAtTime(0, now, 0.08);
      }
    }

    if (this.tornadoGain && this.tornadoOsc1 && this.tornadoOsc2) {
      if (tornadoSirenActive && !this.muted && !isFlying && !memorialActive) {
        this.tornadoSirenPhase += dt * 1.45;
        const wail = 390 + (Math.sin(this.tornadoSirenPhase) * 0.5 + 0.5) * 260;
        this.tornadoOsc1.frequency.setTargetAtTime(wail, now, 0.06);
        this.tornadoOsc2.frequency.setTargetAtTime(wail * 1.015, now, 0.06);
        this.tornadoGain.gain.setTargetAtTime(0.11, now, 0.12);
      } else {
        this.tornadoGain.gain.setTargetAtTime(0, now, 0.14);
      }
    }

    if (this.airRaidGain && this.airRaidOsc1 && this.airRaidOsc2) {
      if ((fighterJetsActive || crashAlarmActive) && !this.muted && !memorialActive) {
        this.airRaidPhase += dt * (crashAlarmActive ? 2.8 : 1.9);
        const sweep = 310 + (Math.sin(this.airRaidPhase) * 0.5 + 0.5) * 280;
        this.airRaidOsc1.frequency.setTargetAtTime(sweep, now, 0.07);
        this.airRaidOsc2.frequency.setTargetAtTime(sweep * 1.498, now, 0.07);
        this.airRaidGain.gain.setTargetAtTime(crashAlarmActive ? 0.09 : 0.075, now, 0.14);
      } else {
        this.airRaidGain.gain.setTargetAtTime(0, now, 0.14);
      }
    }

    if (this.rainGain) {
      this.rainGain.gain.setTargetAtTime(isRaining ? (memorialActive ? 0.14 : 0.28) : 0, now, 0.3);
    }

    if (this.cityGain) {
      const baseAmb = memorialActive ? 0.004 : isFlying ? 0.02 : 0.07;
      this.cityGain.gain.setTargetAtTime(baseAmb + Math.min(0.14, mountainWind * 0.14), now, 0.35);
    }

    if (concertActive && !this.muted && !isFlying && !memorialActive) {
      this.concertTimer += dt;
      if (this.concertTimer >= 0.24) {
        this.concertTimer = 0;
        this.playManifestBeat();
      }
    } else if (radioStation !== 'Kapalı' && !this.muted && !isFlying && !memorialActive && this.radioVolume > 0.01) {
      const interval =
        radioStation === 'OLI-Pop'
          ? 0.24
          : radioStation === 'Yerel Türküler'
          ? 0.30
          : radioStation === 'OlipJazz'
          ? 0.38
          : radioStation === 'Haber'
          ? 0.52
          : 0.58;
      this.radioTimer += dt;
      if (this.radioTimer >= interval) {
        this.radioTimer = 0;
        this.playRadioNote(radioStation);
      }
    } else {
      this.radioTimer = 0;
    }

    if (protestActive && !this.muted && !isFlying && !memorialActive) {
      this.protestTimer += dt;
      if (this.protestTimer >= 0.85) {
        this.protestTimer = 0;
        this.playProtestChant();
      }
    } else {
      this.protestTimer = 0.5;
    }

    if (isWalking && !inVehicle && !isFlying) {
      this.stepTimer += dt;
      if (this.stepTimer > 0.38) {
        this.stepTimer = 0;
        this.playFootstep();
      }
    } else {
      this.stepTimer = 0.25;
    }
  }

  private playManifestBeat() {
    if (!this.ctx || !this.masterGain || this.muted) return;
    const now = this.ctx.currentTime;
    const popScale = [440, 523.25, 659.25, 587.33, 523.25, 659.25, 783.99, 659.25];
    const freq = popScale[this.concertStep % popScale.length];
    const isKick = this.concertStep % 2 === 0;
    this.concertStep++;

    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.value = freq;
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.06, now + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.21);
    osc.connect(gain);
    gain.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + 0.22);

    if (isKick) {
      const kick = this.ctx.createOscillator();
      const kGain = this.ctx.createGain();
      kick.type = 'sine';
      kick.frequency.setValueAtTime(125, now);
      kick.frequency.exponentialRampToValueAtTime(42, now + 0.14);
      kGain.gain.setValueAtTime(0.12, now);
      kGain.gain.exponentialRampToValueAtTime(0.001, now + 0.16);
      kick.connect(kGain);
      kGain.connect(this.masterGain);
      kick.start(now);
      kick.stop(now + 0.17);
    }
  }

  private playProtestChant() {
    if (!this.ctx || !this.masterGain || this.muted) return;
    const now = this.ctx.currentTime;
    const freqs = [240, 290, 240, 320];
    const f = freqs[this.protestStep % freqs.length];
    this.protestStep++;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'square';
    osc.frequency.setValueAtTime(f, now);
    osc.frequency.linearRampToValueAtTime(f * 1.12, now + 0.18);
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.045, now + 0.04);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.28);
    osc.connect(gain);
    gain.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + 0.3);
  }

  public playSplash() {
    if (!this.initialized || !this.ctx || !this.masterGain || this.muted) return;
    const now = this.ctx.currentTime;
    [520, 680, 880].forEach((f, idx) => {
      if (!this.ctx || !this.masterGain) return;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(f, now + idx * 0.06);
      osc.frequency.exponentialRampToValueAtTime(f * 0.45, now + idx * 0.06 + 0.18);
      gain.gain.setValueAtTime(0.11, now + idx * 0.06);
      gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.06 + 0.2);
      osc.connect(gain);
      gain.connect(this.masterGain);
      osc.start(now + idx * 0.06);
      osc.stop(now + idx * 0.06 + 0.21);
    });
  }

  private playRadioNote(station: Exclude<RadioStation, 'Kapalı'>) {
    const dest = this.radioGain || this.masterGain;
    if (!this.ctx || !dest || this.muted) return;
    const now = this.ctx.currentTime;

    const scales: Record<Exclude<RadioStation, 'Kapalı'>, number[]> = {
      OlipJazz: [261.63, 311.13, 392.0, 466.16, 440.0, 349.23, 311.13, 392.0],
      'OLI-Pop': [329.63, 440.0, 493.88, 659.25, 587.33, 493.88, 440.0, 523.25],
      Haber: [880.0, 880.0, 659.25, 987.77, 880.0, 783.99, 880.0, 1046.5],
      Klasik: [220.0, 261.63, 329.63, 392.0, 349.23, 329.63, 293.66, 261.63],
      'Yerel Türküler': [293.66, 311.13, 392.0, 440.0, 392.0, 311.13, 293.66, 261.63],
    };

    const notes = scales[station];
    const freq = notes[this.radioStep % notes.length];
    const step = this.radioStep;
    this.radioStep++;

    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type =
      station === 'OLI-Pop'
        ? 'sawtooth'
        : station === 'OlipJazz' || station === 'Yerel Türküler'
        ? 'triangle'
        : 'sine';
    osc.frequency.value = freq;

    const peak =
      station === 'Haber' ? 0.042 : station === 'Klasik' ? 0.05 : 0.06;
    const decay =
      station === 'Haber'
        ? 0.14
        : station === 'OLI-Pop'
        ? 0.2
        : station === 'Klasik'
        ? 0.54
        : 0.34;

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(peak, now + 0.025);
    gain.gain.exponentialRampToValueAtTime(0.001, now + decay);
    osc.connect(gain);
    gain.connect(dest);
    osc.start(now);
    osc.stop(now + decay + 0.03);

    // Subtle pop beat on even steps for OLI-Pop or bağlama drone on Yerel Türküler
    if (station === 'OLI-Pop' && step % 2 === 0) {
      const kick = this.ctx.createOscillator();
      const kGain = this.ctx.createGain();
      kick.type = 'sine';
      kick.frequency.setValueAtTime(118, now);
      kick.frequency.exponentialRampToValueAtTime(44, now + 0.11);
      kGain.gain.setValueAtTime(0.08, now);
      kGain.gain.exponentialRampToValueAtTime(0.001, now + 0.12);
      kick.connect(kGain);
      kGain.connect(dest);
      kick.start(now);
      kick.stop(now + 0.13);
    } else if (station === 'Yerel Türküler' && step % 4 === 0) {
      const drone = this.ctx.createOscillator();
      const dGain = this.ctx.createGain();
      drone.type = 'triangle';
      drone.frequency.value = 146.83; // D3 bağlama karar sesi
      dGain.gain.setValueAtTime(0.001, now);
      dGain.gain.linearRampToValueAtTime(0.04, now + 0.04);
      dGain.gain.exponentialRampToValueAtTime(0.001, now + 0.45);
      drone.connect(dGain);
      dGain.connect(dest);
      drone.start(now);
      drone.stop(now + 0.46);
    }
  }

  public playHorn() {
    if (!this.initialized || !this.ctx || !this.masterGain || this.muted) return;
    const now = this.ctx.currentTime;
    const osc1 = this.ctx.createOscillator();
    const osc2 = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc1.type = 'triangle';
    osc2.type = 'triangle';
    osc1.frequency.value = 370;
    osc2.frequency.value = 466;
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.18, now + 0.02);
    gain.gain.setValueAtTime(0.18, now + 0.22);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.32);
    osc1.connect(gain);
    osc2.connect(gain);
    gain.connect(this.masterGain);
    osc1.start(now);
    osc2.start(now);
    osc1.stop(now + 0.35);
    osc2.stop(now + 0.35);
  }

  public playCrash() {
    if (!this.initialized || !this.ctx || !this.masterGain || this.muted) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(140, now);
    osc.frequency.exponentialRampToValueAtTime(35, now + 0.22);
    gain.gain.setValueAtTime(0.24, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.25);
    osc.connect(gain);
    gain.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + 0.26);
  }

  public setRingtone(id: RingtoneId) {
    this.ringtoneId = id;
  }

  public getRingtone(): RingtoneId {
    return this.ringtoneId;
  }

  public previewRingtone(id: RingtoneId) {
    this.init();
    this.ringtoneId = id;
    this.playRingtone(id);
  }

  public playRingtone(overrideId?: RingtoneId) {
    if (!this.initialized || !this.ctx || !this.masterGain || this.muted) return;
    const now = this.ctx.currentTime;
    const id = overrideId ?? this.ringtoneId;

    const notesByTone: Record<
      RingtoneId,
      { type: OscillatorType; step: number; dur: number; amp: number; freqs: number[] }
    > = {
      classic_olip: {
        type: 'sine',
        step: 0.14,
        dur: 0.13,
        amp: 0.14,
        freqs: [784, 988, 1175, 988],
      },
      midnight_chime: {
        type: 'triangle',
        step: 0.16,
        dur: 0.24,
        amp: 0.13,
        freqs: [523.25, 659.25, 783.99, 1046.5, 783.99],
      },
      retro_gta: {
        type: 'square',
        step: 0.11,
        dur: 0.1,
        amp: 0.08,
        freqs: [440, 587.33, 659.25, 880, 659.25, 880],
      },
      urgent_911: {
        type: 'sawtooth',
        step: 0.12,
        dur: 0.1,
        amp: 0.075,
        freqs: [960, 1280, 960, 1280, 960],
      },
      turkish_melody: {
        type: 'triangle',
        step: 0.14,
        dur: 0.18,
        amp: 0.13,
        freqs: [587.33, 622.25, 740.0, 880.0, 740.0, 587.33],
      },
    };

    const cfg = notesByTone[id] || notesByTone.classic_olip;
    cfg.freqs.forEach((freq, idx) => {
      if (!this.ctx || !this.masterGain) return;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = cfg.type;
      osc.frequency.value = freq;
      const t = now + idx * cfg.step;
      gain.gain.setValueAtTime(0.001, t);
      gain.gain.linearRampToValueAtTime(cfg.amp, t + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.001, t + cfg.dur);
      osc.connect(gain);
      gain.connect(this.masterGain);
      osc.start(t);
      osc.stop(t + cfg.dur + 0.02);
    });
  }

  public playRocketLaunch() {
    if (!this.initialized || !this.ctx || !this.masterGain || this.muted) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(48, now);
    osc.frequency.exponentialRampToValueAtTime(125, now + 2.6);
    g.gain.setValueAtTime(0.001, now);
    g.gain.linearRampToValueAtTime(0.24, now + 0.45);
    g.gain.exponentialRampToValueAtTime(0.001, now + 2.8);
    osc.connect(g);
    g.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + 2.9);

    const bufSize = Math.floor(this.ctx.sampleRate * 2.4);
    const buf = this.ctx.createBuffer(1, bufSize, this.ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < bufSize; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.min(1, i / (this.ctx.sampleRate * 0.25)) * Math.exp(-i / (this.ctx.sampleRate * 1.4));
    }
    const noise = this.ctx.createBufferSource();
    noise.buffer = buf;
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 620;
    const ng = this.ctx.createGain();
    ng.gain.value = 0.22;
    noise.connect(filter);
    filter.connect(ng);
    ng.connect(this.masterGain);
    noise.start(now);
  }

  public playPrisonCellClank() {
    if (!this.initialized || !this.ctx || !this.masterGain || this.muted) return;
    const now = this.ctx.currentTime;
    [160, 92].forEach((freq, idx) => {
      if (!this.ctx || !this.masterGain) return;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'square';
      osc.frequency.setValueAtTime(freq, now + idx * 0.09);
      osc.frequency.exponentialRampToValueAtTime(38, now + idx * 0.09 + 0.16);
      gain.gain.setValueAtTime(0.18, now + idx * 0.09);
      gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.09 + 0.18);
      osc.connect(gain);
      gain.connect(this.masterGain);
      osc.start(now + idx * 0.09);
      osc.stop(now + idx * 0.09 + 0.2);
    });
  }

  public playMessageBeep() {
    if (!this.initialized || !this.ctx || !this.masterGain || this.muted) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(880, now);
    osc.frequency.setValueAtTime(1174, now + 0.08);
    gain.gain.setValueAtTime(0.12, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.22);
    osc.connect(gain);
    gain.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + 0.24);
  }

  public playCash() {
    if (!this.initialized || !this.ctx || !this.masterGain || this.muted) return;
    const now = this.ctx.currentTime;
    [987.77, 1318.51].forEach((freq, idx) => {
      if (!this.ctx || !this.masterGain) return;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.value = freq;
      const start = now + idx * 0.08;
      gain.gain.setValueAtTime(0.15, start);
      gain.gain.exponentialRampToValueAtTime(0.001, start + 0.22);
      osc.connect(gain);
      gain.connect(this.masterGain);
      osc.start(start);
      osc.stop(start + 0.24);
    });
  }

  public playDoor() {
    if (!this.initialized || !this.ctx || !this.masterGain || this.muted) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(220, now);
    osc.frequency.exponentialRampToValueAtTime(440, now + 0.12);
    gain.gain.setValueAtTime(0.12, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.15);
    osc.connect(gain);
    gain.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + 0.16);
  }

  public playMetroBeep() {
    if (!this.initialized || !this.ctx || !this.masterGain || this.muted) return;
    const now = this.ctx.currentTime;
    [1180, 1580].forEach((freq, idx) => {
      if (!this.ctx || !this.masterGain) return;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.value = freq;
      const t = now + idx * 0.085;
      gain.gain.setValueAtTime(0.16, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.09);
      osc.connect(gain);
      gain.connect(this.masterGain);
      osc.start(t);
      osc.stop(t + 0.1);
    });
  }

  public playMetroTrain() {
    if (!this.initialized || !this.ctx || !this.masterGain || this.muted) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(95, now);
    osc.frequency.exponentialRampToValueAtTime(280, now + 0.35);
    osc.frequency.exponentialRampToValueAtTime(110, now + 0.72);
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.14, now + 0.18);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.75);
    osc.connect(gain);
    gain.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + 0.78);
  }

  public playWheelWin() {
    if (!this.initialized || !this.ctx || !this.masterGain || this.muted) return;
    const now = this.ctx.currentTime;
    [523.25, 659.25, 783.99, 1046.5].forEach((freq, idx) => {
      if (!this.ctx || !this.masterGain) return;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.value = freq;
      const t = now + idx * 0.08;
      gain.gain.setValueAtTime(0.14, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.16);
      osc.connect(gain);
      gain.connect(this.masterGain);
      osc.start(t);
      osc.stop(t + 0.18);
    });
  }

  public playMemorialAlarm() {
    if (!this.initialized || !this.ctx || !this.masterGain || this.muted) return;
    const now = this.ctx.currentTime;
    // Solemn citywide March 7 21:15 memorial siren alarm (2 long harmonic dual-voice swells)
    for (let cycle = 0; cycle < 2; cycle++) {
      const start = now + cycle * 2.85;
      for (const ratio of [1, 1.5]) {
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(290 * ratio, start);
        osc.frequency.linearRampToValueAtTime(440 * ratio, start + 1.15);
        osc.frequency.linearRampToValueAtTime(310 * ratio, start + 2.55);
        const peak = ratio === 1 ? 0.16 : 0.06;
        gain.gain.setValueAtTime(0.001, start);
        gain.gain.linearRampToValueAtTime(peak, start + 0.42);
        gain.gain.setValueAtTime(peak, start + 1.7);
        gain.gain.exponentialRampToValueAtTime(0.001, start + 2.65);
        osc.connect(gain);
        gain.connect(this.masterGain);
        osc.start(start);
        osc.stop(start + 2.7);
      }
    }
  }

  public playMemorialEndChime() {
    if (!this.initialized || !this.ctx || !this.masterGain || this.muted) return;
    const now = this.ctx.currentTime;
    [392, 523.25].forEach((freq, idx) => {
      const osc = this.ctx!.createOscillator();
      const gain = this.ctx!.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, now + idx * 0.22);
      gain.gain.setValueAtTime(0.001, now + idx * 0.22);
      gain.gain.linearRampToValueAtTime(0.09, now + idx * 0.22 + 0.04);
      gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.22 + 0.9);
      osc.connect(gain);
      gain.connect(this.masterGain!);
      osc.start(now + idx * 0.22);
      osc.stop(now + idx * 0.22 + 0.95);
    });
  }

  private playFootstep() {
    if (!this.ctx || !this.masterGain || this.muted) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(110 + Math.random() * 25, now);
    osc.frequency.exponentialRampToValueAtTime(45, now + 0.06);
    gain.gain.setValueAtTime(0.05, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.07);
    osc.connect(gain);
    gain.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + 0.08);
  }

  public playWeaponSwitch() {
    if (!this.initialized || !this.ctx || !this.masterGain || this.muted) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(520, now);
    osc.frequency.exponentialRampToValueAtTime(840, now + 0.055);
    gain.gain.setValueAtTime(0.08, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.07);
    osc.connect(gain);
    gain.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + 0.08);
  }

  public playWeaponFire(category: 'melee' | 'pistol' | 'smg' | 'shotgun' | 'rifle') {
    if (!this.initialized || !this.ctx || !this.masterGain || this.muted) return;
    const now = this.ctx.currentTime;

    if (category === 'melee') {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(320, now);
      osc.frequency.exponentialRampToValueAtTime(110, now + 0.14);
      gain.gain.setValueAtTime(0.14, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.15);
      osc.connect(gain);
      gain.connect(this.masterGain);
      osc.start(now);
      osc.stop(now + 0.16);
      return;
    }

    const startFreq =
      category === 'shotgun' ? 240 : category === 'rifle' ? 420 : category === 'smg' ? 540 : 480;
    const endFreq = category === 'shotgun' ? 52 : category === 'rifle' ? 88 : 115;
    const dur = category === 'shotgun' ? 0.24 : category === 'smg' ? 0.09 : 0.14;
    const amp = category === 'shotgun' ? 0.26 : category === 'smg' ? 0.14 : 0.19;

    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = category === 'shotgun' || category === 'rifle' ? 'sawtooth' : 'square';
    osc.frequency.setValueAtTime(startFreq, now);
    osc.frequency.exponentialRampToValueAtTime(endFreq, now + dur);
    gain.gain.setValueAtTime(amp, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + dur);
    osc.connect(gain);
    gain.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + dur + 0.02);
  }

  public playTrafficHorn() {
    if (!this.initialized || !this.ctx || !this.masterGain || this.muted) return;
    const now = this.ctx.currentTime;
    const base = 310 + Math.random() * 90;
    for (const ratio of [1, 1.25]) {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.value = base * ratio;
      gain.gain.setValueAtTime(0.001, now);
      gain.gain.linearRampToValueAtTime(0.09, now + 0.02);
      gain.gain.setValueAtTime(0.085, now + 0.15);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.24);
      osc.connect(gain);
      gain.connect(this.masterGain);
      osc.start(now);
      osc.stop(now + 0.26);
    }
  }

  public playHitImpact() {
    if (!this.initialized || !this.ctx || !this.masterGain || this.muted) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(160, now);
    osc.frequency.exponentialRampToValueAtTime(42, now + 0.12);
    gain.gain.setValueAtTime(0.18, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.14);
    osc.connect(gain);
    gain.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + 0.15);
  }

  public playSleepChime() {
    if (!this.initialized || !this.ctx || !this.masterGain || this.muted) return;
    const now = this.ctx.currentTime;
    [392, 493.88, 587.33].forEach((freq, idx) => {
      if (!this.ctx || !this.masterGain) return;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.value = freq;
      const t = now + idx * 0.18;
      gain.gain.setValueAtTime(0.001, t);
      gain.gain.linearRampToValueAtTime(0.09, t + 0.05);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.6);
      osc.connect(gain);
      gain.connect(this.masterGain);
      osc.start(t);
      osc.stop(t + 0.65);
    });
  }

  public playJetFlyby() {
    if (!this.initialized || !this.ctx || !this.masterGain || this.muted) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const filter = this.ctx.createBiquadFilter();
    const gain = this.ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(220, now);
    osc.frequency.exponentialRampToValueAtTime(68, now + 1.35);
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(950, now);
    filter.frequency.exponentialRampToValueAtTime(240, now + 1.35);
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.11, now + 0.35);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 1.35);
    osc.connect(filter);
    filter.connect(gain);
    gain.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + 1.4);
  }

  public playCrashExplosion() {
    if (!this.initialized || !this.ctx || !this.masterGain || this.muted) return;
    const now = this.ctx.currentTime;
    // Sub-bass explosion boom
    const boom = this.ctx.createOscillator();
    const boomGain = this.ctx.createGain();
    boom.type = 'sawtooth';
    boom.frequency.setValueAtTime(115, now);
    boom.frequency.exponentialRampToValueAtTime(26, now + 0.95);
    boomGain.gain.setValueAtTime(0.45, now);
    boomGain.gain.exponentialRampToValueAtTime(0.001, now + 1.05);
    boom.connect(boomGain);
    boomGain.connect(this.masterGain);
    boom.start(now);
    boom.stop(now + 1.1);

    // Filtered noise roar
    const bufSize = Math.floor(this.ctx.sampleRate * 1.1);
    const buf = this.ctx.createBuffer(1, bufSize, this.ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < bufSize; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (this.ctx.sampleRate * 0.38));
    }
    const noise = this.ctx.createBufferSource();
    noise.buffer = buf;
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(1200, now);
    filter.frequency.exponentialRampToValueAtTime(160, now + 1.0);
    const nGain = this.ctx.createGain();
    nGain.gain.setValueAtTime(0.38, now);
    nGain.gain.exponentialRampToValueAtTime(0.001, now + 1.08);
    noise.connect(filter);
    filter.connect(nGain);
    nGain.connect(this.masterGain);
    noise.start(now);
  }

  public playMissileLaunch() {
    if (!this.initialized || !this.ctx || !this.masterGain || this.muted) return;
    const now = this.ctx.currentTime;

    // Ignition whistle + bass thrust sweep
    const osc = this.ctx.createOscillator();
    const oscGain = this.ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(160, now);
    osc.frequency.exponentialRampToValueAtTime(520, now + 0.14);
    osc.frequency.exponentialRampToValueAtTime(140, now + 0.55);
    oscGain.gain.setValueAtTime(0.24, now);
    oscGain.gain.exponentialRampToValueAtTime(0.001, now + 0.58);
    osc.connect(oscGain);
    oscGain.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + 0.6);

    // Rocket thruster hiss
    const bufSize = Math.floor(this.ctx.sampleRate * 0.52);
    const buf = this.ctx.createBuffer(1, bufSize, this.ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < bufSize; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (this.ctx.sampleRate * 0.18));
    }
    const noise = this.ctx.createBufferSource();
    noise.buffer = buf;
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(1400, now);
    filter.frequency.exponentialRampToValueAtTime(480, now + 0.5);
    filter.Q.value = 1.4;
    const nGain = this.ctx.createGain();
    nGain.gain.setValueAtTime(0.32, now);
    nGain.gain.exponentialRampToValueAtTime(0.001, now + 0.52);
    noise.connect(filter);
    filter.connect(nGain);
    nGain.connect(this.masterGain);
    noise.start(now);
  }

  public playEmergencyCrashAlarm() {
    if (!this.initialized || !this.ctx || !this.masterGain || this.muted) return;
    const now = this.ctx.currentTime;
    // Authentic 911 / Emergency Alert System triple klaxon + broadcast chime
    [853, 960].forEach((freq) => {
      if (!this.ctx || !this.masterGain) return;
      for (let b = 0; b < 3; b++) {
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = 'square';
        osc.frequency.value = freq;
        const start = now + b * 0.28;
        gain.gain.setValueAtTime(0.001, start);
        gain.gain.linearRampToValueAtTime(0.09, start + 0.02);
        gain.gain.setValueAtTime(0.085, start + 0.16);
        gain.gain.exponentialRampToValueAtTime(0.001, start + 0.21);
        osc.connect(gain);
        gain.connect(this.masterGain);
        osc.start(start);
        osc.stop(start + 0.22);
      }
    });
  }

  public playTerrainWarningBeep() {
    if (!this.initialized || !this.ctx || !this.masterGain || this.muted) return;
    const now = this.ctx.currentTime;
    [980, 1240].forEach((freq, idx) => {
      if (!this.ctx || !this.masterGain) return;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'square';
      osc.frequency.value = freq;
      const t = now + idx * 0.12;
      gain.gain.setValueAtTime(0.09, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.095);
      osc.connect(gain);
      gain.connect(this.masterGain);
      osc.start(t);
      osc.stop(t + 0.1);
    });
  }

  public playCameraShutter() {
    if (!this.initialized || !this.ctx || !this.masterGain || this.muted) return;
    const now = this.ctx.currentTime;
    [0, 0.055].forEach((offset, stage) => {
      if (!this.ctx || !this.masterGain) return;
      const dur = stage === 0 ? 0.032 : 0.042;
      const bufSize = Math.floor(this.ctx.sampleRate * dur);
      const buf = this.ctx.createBuffer(1, bufSize, this.ctx.sampleRate);
      const data = buf.getChannelData(0);
      for (let i = 0; i < bufSize; i++) {
        data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (this.ctx.sampleRate * (stage === 0 ? 0.008 : 0.011)));
      }
      const src = this.ctx.createBufferSource();
      src.buffer = buf;
      const filter = this.ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.value = stage === 0 ? 3200 : 2100;
      filter.Q.value = 1.6;
      const gain = this.ctx.createGain();
      gain.gain.setValueAtTime(stage === 0 ? 0.34 : 0.24, now + offset);
      gain.gain.exponentialRampToValueAtTime(0.001, now + offset + dur);
      src.connect(filter);
      filter.connect(gain);
      gain.connect(this.masterGain);
      src.start(now + offset);
    });
  }

  public playStudioIntroStinger(part: 'games' | 'north' | 'title') {
    if (!this.initialized || !this.ctx || !this.masterGain || this.muted) return;
    const now = this.ctx.currentTime;
    const notes =
      part === 'games'
        ? [110, 164.81, 220]
        : part === 'north'
        ? [130.81, 196.0, 261.63]
        : [146.83, 220.0, 293.66, 440.0];
    notes.forEach((freq, idx) => {
      if (!this.ctx || !this.masterGain) return;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = part === 'title' ? 'sawtooth' : 'triangle';
      osc.frequency.value = freq;
      const start = now + idx * 0.14;
      gain.gain.setValueAtTime(0.001, start);
      gain.gain.linearRampToValueAtTime(part === 'title' ? 0.065 : 0.08, start + 0.18);
      gain.gain.exponentialRampToValueAtTime(0.001, start + 1.1);
      osc.connect(gain);
      gain.connect(this.masterGain);
      osc.start(start);
      osc.stop(start + 1.15);
    });
  }

  public speakNpcVoice(text: string, role = 'citizen', force = false) {
    if (this.muted || !text.trim()) return;
    if (!force && this.speechCooldown > 0) return;
    this.speechCooldown = force ? 0.5 : 3.2;

    // Gentle vocal cadence chime fallback so voice feedback works even without OS TTS voices
    if (this.initialized && this.ctx && this.masterGain) {
      const now = this.ctx.currentTime;
      const isKeko = /keko/i.test(role);
      const isDiva = /diva|leyla|spiker|news/i.test(role);
      const isChild = /çocuk|öğrenci|okul/i.test(role);
      const base = isChild ? 460 : isDiva ? 340 : isKeko ? 185 : 240;
      [1, 1.18, 0.94].forEach((m, idx) => {
        if (!this.ctx || !this.masterGain) return;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.value = base * m;
        const t = now + idx * 0.085;
        gain.gain.setValueAtTime(0.001, t);
        gain.gain.linearRampToValueAtTime(0.045, t + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.001, t + 0.08);
        osc.connect(gain);
        gain.connect(this.masterGain);
        osc.start(t);
        osc.stop(t + 0.09);
      });
    }

    try {
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        const synth = window.speechSynthesis;
        if (force) synth.cancel();
        if (synth.speaking && !force) return;
        const utter = new SpeechSynthesisUtterance(text.slice(0, 320));
        const voices = synth.getVoices();
        const trVoice = voices.find((v) => v.lang.toLowerCase().startsWith('tr'));
        if (trVoice) utter.voice = trVoice;
        utter.lang = trVoice?.lang || 'tr-TR';
        utter.volume = Math.min(1, this.masterVolume * 0.9);
        utter.pitch =
          role === 'president'
            ? 0.88
            : /çocuk|öğrenci/i.test(role)
            ? 1.35
            : /diva|leyla|spiker/i.test(role)
            ? 1.16
            : /keko/i.test(role)
            ? 0.85
            : 1.0;
        utter.rate = role === 'president' ? 0.94 : /keko/i.test(role) ? 1.08 : 1.02;
        synth.speak(utter);
      }
    } catch {
      // SpeechSynthesis unavailable in headless/sandbox environments; Web Audio cadence already played
    }
  }

  public playBlinkerTick(high = true) {
    if (!this.initialized || !this.ctx || !this.masterGain || this.muted) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'square';
    osc.frequency.value = high ? 1120 : 860;
    gain.gain.setValueAtTime(0.055, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.028);
    osc.connect(gain);
    gain.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + 0.032);
  }

  public playCrosswalkBeep() {
    if (!this.initialized || !this.ctx || !this.masterGain || this.muted) return;
    const now = this.ctx.currentTime;
    [0, 0.14].forEach((offset) => {
      if (!this.ctx || !this.masterGain) return;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.value = 1480;
      gain.gain.setValueAtTime(0.09, now + offset);
      gain.gain.exponentialRampToValueAtTime(0.001, now + offset + 0.085);
      osc.connect(gain);
      gain.connect(this.masterGain);
      osc.start(now + offset);
      osc.stop(now + offset + 0.09);
    });
  }

  public playSpeedCameraFlash() {
    if (!this.initialized || !this.ctx || !this.masterGain || this.muted) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(1650, now);
    osc.frequency.exponentialRampToValueAtTime(720, now + 0.12);
    gain.gain.setValueAtTime(0.14, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.14);
    osc.connect(gain);
    gain.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + 0.15);
  }

  public playRibbonChime() {
    if (!this.initialized || !this.ctx || !this.masterGain || this.muted) return;
    const now = this.ctx.currentTime;
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((freq, idx) => {
      if (!this.ctx || !this.masterGain) return;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.value = freq;
      const t = now + idx * 0.09;
      gain.gain.setValueAtTime(0.001, t);
      gain.gain.linearRampToValueAtTime(0.13, t + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.45);
      osc.connect(gain);
      gain.connect(this.masterGain);
      osc.start(t);
      osc.stop(t + 0.48);
    });
  }
}

export const soundEngine = new SoundEngine();
