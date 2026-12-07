const silenceUrl = `${import.meta.env.BASE_URL}silence.wav`;

type AudioSessionNavigator = Navigator & { audioSession?: { type: string } };

// iOS Safari only keeps Web Audio alive in the background when the page counts as media playback.
// Both mechanisms are optional, so unsupported browsers keep their normal behaviour.
export default class BackgroundAudio {
  private element?: HTMLAudioElement;

  start(): void {
    const session = (navigator as AudioSessionNavigator).audioSession;
    if (session) {
      session.type = "playback";
    }

    this.element ??= this.createElement();
    // play() returns undefined in some environments, and rejects when blocked by autoplay policy
    Promise.resolve(this.element?.play()).catch(() => {});
  }

  stop(): void {
    this.element?.pause();
  }

  private createElement(): HTMLAudioElement | undefined {
    if (typeof Audio === "undefined") {
      return undefined;
    }

    const element = new Audio(silenceUrl);
    element.loop = true;
    return element;
  }
}
