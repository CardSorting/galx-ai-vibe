export class AgencyVoiceAssistant {
  private static enabled = true;
  private static isSpeakingState = false;
  private static speakingListeners: Set<(speaking: boolean) => void> = new Set();
  private static audioCtx: AudioContext | null = null;
  private static currentSource: AudioBufferSourceNode | null = null;
  private static activeAudio: HTMLAudioElement | null = null;

  public static setEnabled(state: boolean): void {
    this.enabled = state;
  }

  /**
   * Unlocks Web Audio Context & Audio elements on first user gesture.
   */
  public static unlockAudio(): void {
    if (typeof window === 'undefined') return;

    if (!this.audioCtx) {
      const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
      if (AudioContextClass) {
        this.audioCtx = new AudioContextClass();
      }
    }

    if (this.audioCtx && this.audioCtx.state === 'suspended') {
      this.audioCtx.resume().catch(() => {});
    }
  }

  public static isEnabled(): boolean {
    return this.enabled;
  }

  public static isSpeaking(): boolean {
    return this.isSpeakingState;
  }

  public static subscribeSpeaking(listener: (speaking: boolean) => void): () => void {
    this.speakingListeners.add(listener);
    return () => this.speakingListeners.delete(listener);
  }

  private static notifySpeaking(speaking: boolean): void {
    this.isSpeakingState = speaking;
    this.speakingListeners.forEach((fn) => fn(speaking));
  }

  public static stop(): void {
    if (this.activeAudio) {
      try {
        this.activeAudio.pause();
        this.activeAudio.currentTime = 0;
      } catch {}
      this.activeAudio = null;
    }

    if (this.currentSource) {
      try {
        this.currentSource.stop();
        this.currentSource.disconnect();
      } catch {}
      this.currentSource = null;
    }

    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      try {
        window.speechSynthesis.cancel();
      } catch {}
    }

    this.notifySpeaking(false);
  }

  /**
   * Speaks agent text using Web Audio API / Google TTS MP3 audio stream,
   * falling back to Web SpeechSynthesis if needed.
   */
  public static async speak(text: string): Promise<void> {
    if (!this.enabled || !text || !text.trim() || typeof window === 'undefined') {
      return;
    }

    this.stop(); // Stop active playback

    const cleanText = text
      .replace(/<think>[\s\S]*?<\/think>/gi, '')
      .replace(/<reasoning>[\s\S]*?<\/reasoning>/gi, '')
      .replace(/<scratchpad>[\s\S]*?<\/scratchpad>/gi, '')
      .replace(/===================================================[\s\S]*?===================================================/g, '')
      .replace(/LIVING AGENCY BUILD BRIEF:[\s\S]*?(?=\n\n|\n[A-Z]|$)/gi, '')
      .replace(/BUILD MANDATE[\s\S]*?(?=\n\n|\n[A-Z]|$)/gi, '')
      .replace(/```[\s\S]*?```/gi, '')
      .trim();

    if (!cleanText) return;

    const ttsUrl = `/api/tts?text=${encodeURIComponent(cleanText)}`;

    // Try HTML5 Web Audio Element streaming first (great browser support & autoplay permission compatibility)
    try {
      const audio = new Audio(ttsUrl);
      audio.playbackRate = 1.0; // 1.0x normal speed
      this.activeAudio = audio;

      audio.onplay = () => this.notifySpeaking(true);
      audio.onended = () => {
        this.activeAudio = null;
        this.notifySpeaking(false);
      };
      audio.onerror = () => {
        this.activeAudio = null;
        this.fallbackWebAudioContext(cleanText);
      };

      await audio.play();
      return;
    } catch {
      // If HTMLAudioElement play is blocked or fails, try WebAudioContext
      this.fallbackWebAudioContext(cleanText);
    }
  }

  private static async fallbackWebAudioContext(text: string): Promise<void> {
    try {
      if (!this.audioCtx) {
        const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
        if (AudioContextClass) {
          this.audioCtx = new AudioContextClass();
        }
      }

      if (this.audioCtx) {
        if (this.audioCtx.state === 'suspended') {
          await this.audioCtx.resume();
        }

        const ttsUrl = `/api/tts?text=${encodeURIComponent(text)}`;
        const response = await fetch(ttsUrl);

        if (response.ok) {
          const arrayBuffer = await response.arrayBuffer();
          const audioBuffer = await this.audioCtx.decodeAudioData(arrayBuffer);

          const source = this.audioCtx.createBufferSource();
          source.buffer = audioBuffer;
          source.playbackRate.value = 1.0; // 1.0x normal speed
          source.connect(this.audioCtx.destination);

          this.currentSource = source;
          this.notifySpeaking(true);

          source.onended = () => {
            this.currentSource = null;
            this.notifySpeaking(false);
          };

          source.start(0);
          return;
        }
      }
    } catch (err) {
      console.warn('Web Audio API fallback error:', err);
    }

    this.fallbackSpeechSynthesis(text);
  }

  private static fallbackSpeechSynthesis(text: string): void {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
      this.notifySpeaking(false);
      return;
    }

    try {
      window.speechSynthesis.cancel();

      const utterance = new SpeechSynthesisUtterance(text);
      utterance.rate = 1.0; // 1.0x normal speed
      utterance.pitch = 1.0;
      utterance.volume = 0.95;

      const voices = window.speechSynthesis.getVoices();
      const naturalVoice = voices.find(
        (v) =>
          v.lang.startsWith('en') &&
          (v.name.includes('Natural') || v.name.includes('Google') || v.name.includes('Samantha') || v.name.includes('Daniel') || v.name.includes('Karen'))
      ) || voices.find((v) => v.lang.startsWith('en'));

      if (naturalVoice) {
        utterance.voice = naturalVoice;
      }

      utterance.onstart = () => this.notifySpeaking(true);
      utterance.onend = () => this.notifySpeaking(false);
      utterance.onerror = () => this.notifySpeaking(false);

      window.speechSynthesis.speak(utterance);
    } catch {
      this.notifySpeaking(false);
    }
  }
}
