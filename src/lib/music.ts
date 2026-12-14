import songUrl from "../assets/dekha-ek-khwab.mp3";

/**
 * Background music controller playing the bundled MP3 track in a seamless loop
 * with smooth fade-in/fade-out transitions.
 */
const TARGET_VOLUME = 0.75;
const FADE_STEP_MS = 30;

class MusicPlayer {
  private audio: HTMLAudioElement | null = null;
  private fadeTimer: number | null = null;
  private pendingStart: Promise<boolean> | null = null;
  playing = false;

  private ensure() {
    if (this.audio || typeof Audio === "undefined") return this.audio;
    const audio = new Audio(songUrl);
    audio.loop = true;
    audio.preload = "auto";
    audio.volume = 0;
    this.audio = audio;
    return audio;
  }

  private clearFade() {
    if (this.fadeTimer !== null) {
      window.clearInterval(this.fadeTimer);
      this.fadeTimer = null;
    }
  }

  private fadeTo(target: number, durationMs: number, onDone?: () => void) {
    const audio = this.audio;
    if (!audio) return;
    this.clearFade();
    const startVol = audio.volume;
    const steps = Math.max(1, Math.round(durationMs / FADE_STEP_MS));
    let step = 0;

    this.fadeTimer = window.setInterval(() => {
      step += 1;
      const t = Math.min(1, step / steps);
      try {
        audio.volume = Math.min(1, Math.max(0, startVol + (target - startVol) * t));
      } catch {
        /* ignore on platforms with read-only audio volume */
      }
      if (t >= 1) {
        this.clearFade();
        onDone?.();
      }
    }, FADE_STEP_MS);
  }

  async start(): Promise<boolean> {
    if (this.pendingStart) return this.pendingStart;
    const audio = this.ensure();
    if (!audio) return false;
    if (this.playing && !audio.paused) return true;

    this.clearFade();
    this.playing = true;
    const job = (async () => {
      try {
        if (audio.paused) {
          try {
            audio.volume = 0;
          } catch {
            /* ignore */
          }
          await audio.play();
        }
        if (!this.playing) {
          audio.pause();
          return false;
        }
        this.fadeTo(TARGET_VOLUME, 1200);
        return true;
      } catch {
        this.playing = false;
        return false;
      } finally {
        this.pendingStart = null;
      }
    })();
    this.pendingStart = job;
    return job;
  }

  stop() {
    const audio = this.audio;
    if (!audio || !this.playing) return;
    this.playing = false;
    this.fadeTo(0, 450, () => {
      if (!this.playing) audio.pause();
    });
  }
}

export const music = new MusicPlayer();
