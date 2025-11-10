
class AudioService {
  private static audioContext: AudioContext | null = null;
  private static isInitialized = false;

  public static init() {
    if (this.isInitialized || typeof window === 'undefined') {
      return;
    }
    this.isInitialized = true; // Attempt initialization only once.
    
    const AudioContext = window.AudioContext || (window as any).webkitAudioContext;
    if (!AudioContext) {
      console.warn('Web Audio API is not supported in this browser.');
      return;
    }
    
    try {
      const ctx = new AudioContext();
      // If the context is suspended, it will be resumed automatically by the browser
      // on the user gesture that triggered this `init` function.
      if (ctx.state === 'suspended') {
        ctx.resume();
      }
      this.audioContext = ctx;
    } catch (e) {
      console.error('Failed to initialize AudioContext:', e);
      this.audioContext = null;
    }
  }

  private static play(type: 'click' | 'slideOpen' | 'slideClose' | 'viewEnter' | 'modalOpen' | 'modalClose' | 'notification') {
    if (!this.audioContext || this.audioContext.state !== 'running') {
      return; // Do nothing if audio is not ready.
    }
    
    const ctx = this.audioContext;
    const now = ctx.currentTime;

    switch (type) {
      case 'click': {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(880, now);
        gain.gain.setValueAtTime(0.1, now);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.1);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now);
        osc.stop(now + 0.1);
        break;
      }
      
      case 'slideOpen':
      case 'slideClose': {
        const bufferSize = ctx.sampleRate * 0.3; // 0.3 seconds
        const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
        const data = buffer.getChannelData(0);
        for (let i = 0; i < bufferSize; i++) {
          data[i] = Math.random() * 2 - 1;
        }
        
        const noise = ctx.createBufferSource();
        noise.buffer = buffer;
        
        const filter = ctx.createBiquadFilter();
        filter.type = 'lowpass';
        filter.frequency.setValueAtTime(type === 'slideOpen' ? 400 : 800, now);
        filter.frequency.linearRampToValueAtTime(type === 'slideOpen' ? 800 : 400, now + 0.3);
        
        const gain = ctx.createGain();
        gain.gain.setValueAtTime(0.05, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.3);
        
        noise.connect(filter);
        filter.connect(gain);
        gain.connect(ctx.destination);
        noise.start(now);
        noise.stop(now + 0.3);
        break;
      }

      case 'viewEnter':
      case 'modalOpen': {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(220, now);
        osc.frequency.exponentialRampToValueAtTime(440, now + 0.2);
        gain.gain.setValueAtTime(0.1, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.3);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now);
        osc.stop(now + 0.3);
        break;
      }
      
      case 'modalClose': {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(440, now);
        osc.frequency.exponentialRampToValueAtTime(220, now + 0.2);
        gain.gain.setValueAtTime(0.1, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.3);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now);
        osc.stop(now + 0.3);
        break;
      }
      
      case 'notification': {
         const osc = ctx.createOscillator();
         const gain = ctx.createGain();
         osc.type = 'triangle';
         osc.frequency.setValueAtTime(660, now);
         gain.gain.setValueAtTime(0.15, now);
         gain.gain.exponentialRampToValueAtTime(0.001, now + 0.2);
         osc.connect(gain);
         gain.connect(ctx.destination);
         osc.start(now);
         osc.stop(now + 0.2);
         break;
      }
    }
  }

  public static playClick() { this.play('click'); }
  public static playSlideOpen() { this.play('slideOpen'); }
  public static playSlideClose() { this.play('slideClose'); }
  public static playViewEnter() { this.play('viewEnter'); }
  public static playModalOpen() { this.play('modalOpen'); }
  public static playModalClose() { this.play('modalClose'); }
  public static playNotification() { this.play('notification'); }
}

export default AudioService;
