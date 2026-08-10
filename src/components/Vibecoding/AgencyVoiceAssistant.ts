export class AgencyVoiceAssistant {
  private static enabled = false;

  public static setEnabled(state: boolean): void {
    this.enabled = state;
  }

  public static isEnabled(): boolean {
    return this.enabled;
  }

  public static speak(text: string): void {
    if (!this.enabled || typeof window === 'undefined' || !('speechSynthesis' in window)) {
      return;
    }
    try {
      window.speechSynthesis.cancel(); // Stop any active speech
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.rate = 1.05;
      utterance.pitch = 1.0;
      utterance.volume = 0.9;
      window.speechSynthesis.speak(utterance);
    } catch {}
  }
}
