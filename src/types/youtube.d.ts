interface Window {
  YT: typeof YT;
  onYouTubeIframeAPIReady?: () => void;
}

declare namespace YT {
  interface PlayerOptions {
    height?: string;
    width?: string;
    videoId?: string;
    playerVars?: Record<string, string | number>;
    events?: {
      onReady?: (event: PlayerEvent) => void;
      onStateChange?: (event: OnStateChangeEvent) => void;
      onError?: (event: OnErrorEvent) => void;
    };
  }

  interface PlayerEvent {
    target: Player;
  }

  interface OnStateChangeEvent {
    data: number;
  }

  interface OnErrorEvent {
    data: number;
  }

  class Player {
    constructor(elementId: string | HTMLElement, options: PlayerOptions);
    playVideo(): void;
    pauseVideo(): void;
    setVolume(volume: number): void;
    getVolume(): number;
    getIframe(): HTMLIFrameElement;
    loadVideoById(videoId: string): void;
    cueVideoById(videoId: string): void;
  }
}
