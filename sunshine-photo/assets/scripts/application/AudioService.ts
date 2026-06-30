import { AudioClip, AudioSource, resources } from 'cc';

export class AudioService {
  private source: AudioSource | null = null;
  private readonly bgmPath = 'audio/bg_sound';
  private playing = false;

  bindSource(source: AudioSource): void {
    this.source = source;
    this.source.loop = true;
    this.source.volume = 0.5;
  }

  preloadAndPlay(): void {
    if (!this.source || this.playing) return;
    resources.load(this.bgmPath, AudioClip, (err, clip) => {
      if (err || !this.source) return;
      this.source.clip = clip;
      this.source.play();
      this.playing = true;
    });
  }

  toggleMusic(): boolean {
    if (!this.source) return false;
    if (this.playing) {
      this.source.stop();
      this.playing = false;
      return false;
    }
    this.preloadAndPlay();
    return true;
  }

  pause(): void {
    this.source?.pause();
  }

  resume(): void {
    if (this.playing) this.source?.play();
  }

  isPlaying(): boolean {
    return this.playing;
  }
}
