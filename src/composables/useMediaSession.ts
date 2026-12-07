import { onScopeDispose, type Ref, watchEffect } from "vue";

import type Show from "@/core/models/show";
import type Song from "@/core/models/song";

type Handlers = {
  play: () => void;
  pause: () => void;
  previous: () => void;
  next: () => void;
  isPlaying: () => boolean;
};

type MediaAction = "play" | "pause" | "previoustrack" | "nexttrack";

// Lets the OS show lock screen and headset controls. Every call is guarded, since support differs per browser.
export function useMediaSession(show: Ref<Show | undefined>, song: Ref<Song | undefined>, handlers: Handlers): void {
  if (!("mediaSession" in navigator)) {
    return;
  }

  const session = navigator.mediaSession;

  const actions: [MediaAction, () => void][] = [
    ["play", handlers.play],
    ["pause", handlers.pause],
    ["previoustrack", handlers.previous],
    ["nexttrack", handlers.next],
  ];
  for (const [action, handler] of actions) {
    setActionHandler(session, action, handler);
  }

  watchEffect(() => {
    const current = song.value;
    if (!current) {
      session.metadata = null;
      return;
    }

    const cover = show.value?.thumbnail;
    session.metadata = new MediaMetadata({
      title: `#${current.number} ${current.title}`,
      artist: show.value?.title ?? "",
      album: show.value?.title ?? "",
      artwork: typeof cover === "string" ? [{ src: cover }] : [],
    });
  });

  watchEffect(() => {
    session.playbackState = handlers.isPlaying() ? "playing" : "paused";
  });

  onScopeDispose(() => {
    for (const [action] of actions) {
      setActionHandler(session, action, null);
    }

    session.metadata = null;
    session.playbackState = "none";
  });
}

function setActionHandler(session: MediaSession, action: MediaAction, handler: (() => void) | null): void {
  try {
    session.setActionHandler(action, handler);
  } catch {
    // Browsers throw for actions they do not support
  }
}
