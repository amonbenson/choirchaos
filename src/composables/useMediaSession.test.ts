import { afterEach, describe, expect, it, vi } from "vitest";
import { effectScope, ref, shallowRef } from "vue";

import type Show from "@/core/models/show";
import type Song from "@/core/models/song";

import { useMediaSession } from "./useMediaSession";

const handlers = { play: vi.fn(), pause: vi.fn(), previous: vi.fn(), next: vi.fn(), isPlaying: () => false };

describe("useMediaSession", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
    Reflect.deleteProperty(navigator, "mediaSession");
    vi.clearAllMocks();
  });

  it("does nothing when the Media Session API is missing", () => {
    expect(() => effectScope().run(() => useMediaSession(ref(), ref(), handlers))).not.toThrow();
  });

  it("registers handlers, tolerating unsupported actions, and sets metadata", () => {
    const setActionHandler = vi.fn((action: string) => {
      if (action === "nexttrack") {
        throw new TypeError("unsupported");
      }
    });
    const session = { setActionHandler, metadata: null as unknown, playbackState: "none" };
    Object.defineProperty(navigator, "mediaSession", { value: session, configurable: true });
    vi.stubGlobal("MediaMetadata", class {
      constructor(public init: unknown) {}
    });

    const song = shallowRef({ number: "2", title: "Alleluia" } as Song);
    const show = shallowRef({ title: "Concert" } as Show);
    effectScope().run(() => useMediaSession(show, song, handlers));

    expect(setActionHandler).toHaveBeenCalledWith("play", handlers.play);
    expect((session.metadata as { init: { title: string } }).init.title).toBe("#2 Alleluia");
    expect(session.playbackState).toBe("paused");
  });
});
