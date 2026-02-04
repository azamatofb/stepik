import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import Loader from '../common/Loader';
import useLocalStorage from '../../hooks/useLocalStorage';
import logger from '../../utils/logger';

const DEFAULT_VIDEO_ID = 'M7lc1UVf-VE';
const STORAGE_VIDEO_KEY = 'auto:lastVideoId';
const STORAGE_VOLUME_KEY = 'auto:volume';

interface YouTubeSearchItem {
  id: string;
  title: string;
  channel: string;
  thumbnail: string;
}

function YouTubePanel() {
  const playerRef = useRef<YT.Player | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [isReady, setIsReady] = useState(false);
  const [query, setQuery] = useState('');
  const [searchResults, setSearchResults] = useState<YouTubeSearchItem[]>([]);
  const [searching, setSearching] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isMuted, setIsMuted] = useState(false);
  const [lastVideoId, setLastVideoId] = useLocalStorage<string>(
    STORAGE_VIDEO_KEY,
    DEFAULT_VIDEO_ID
  );
  const [volume, setVolume] = useLocalStorage<number>(STORAGE_VOLUME_KEY, 60);
  const previousVolumeRef = useRef(volume);

  const isApiKeyMissing = useMemo(() => !import.meta.env.VITE_YT_API_KEY, []);

  const loadYouTubeApi = useCallback(() => {
    return new Promise<void>((resolve) => {
      if (window.YT && window.YT.Player) {
        resolve();
        return;
      }
      const existingScript = document.querySelector<HTMLScriptElement>(
        'script[src="https://www.youtube.com/iframe_api"]'
      );
      if (existingScript) {
        existingScript.addEventListener('load', () => resolve());
        return;
      }
      const script = document.createElement('script');
      script.src = 'https://www.youtube.com/iframe_api';
      script.async = true;
      window.onYouTubeIframeAPIReady = () => resolve();
      document.body.appendChild(script);
    });
  }, []);

  const initializePlayer = useCallback(async () => {
    if (!containerRef.current) {
      return;
    }
    await loadYouTubeApi();
    const player = new window.YT.Player(containerRef.current, {
      videoId: lastVideoId,
      playerVars: {
        autoplay: 1,
        controls: 1,
        rel: 0,
        modestbranding: 1
      },
      events: {
        onReady: (event) => {
          const iframe = event.target.getIframe();
          iframe.setAttribute(
            'sandbox',
            'allow-scripts allow-same-origin allow-presentation allow-popups'
          );
          iframe.setAttribute('allow', 'autoplay; encrypted-media; fullscreen; picture-in-picture');
          event.target.setVolume(volume);
          event.target.playVideo();
          setIsReady(true);
        },
        onStateChange: () => setIsReady(true),
        onError: (event) => {
          logger.error('YouTube player error', event);
          setErrorMessage('Ошибка воспроизведения YouTube. Проверьте соединение.');
        }
      }
    });
    playerRef.current = player;
  }, [lastVideoId, loadYouTubeApi, volume]);

  useEffect(() => {
    initializePlayer();
    return () => {
      playerRef.current = null;
    };
  }, [initializePlayer]);

  useEffect(() => {
    if (playerRef.current) {
      playerRef.current.setVolume(volume);
    }
    if (!isMuted) {
      previousVolumeRef.current = volume;
    }
  }, [volume]);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (!playerRef.current) {
        return;
      }
      if (event.code === 'Space') {
        event.preventDefault();
        playerRef.current.playVideo();
      }
      if (event.key.toLowerCase() === 'p') {
        event.preventDefault();
        playerRef.current.pauseVideo();
      }
      if (event.key.toLowerCase() === 'f') {
        event.preventDefault();
        if (document.fullscreenElement) {
          document.exitFullscreen();
        } else {
          document.documentElement.requestFullscreen();
        }
      }
      if (event.key.toLowerCase() === 'm') {
        event.preventDefault();
        if (isMuted) {
          setVolume(previousVolumeRef.current || 60);
          setIsMuted(false);
        } else {
          previousVolumeRef.current = volume;
          setVolume(0);
          setIsMuted(true);
        }
      }
      if (event.key === 'ArrowUp') {
        event.preventDefault();
        setVolume(Math.min(100, volume + 5));
      }
      if (event.key === 'ArrowDown') {
        event.preventDefault();
        setVolume(Math.max(0, volume - 5));
      }
    };
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [isMuted, setVolume, volume]);

  const handleSearch = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!query.trim()) {
      return;
    }
    if (isApiKeyMissing) {
      setErrorMessage('Добавьте VITE_YT_API_KEY для поиска видео.');
      return;
    }
    setErrorMessage(null);
    setSearching(true);
    try {
      const response = await fetch(
        `https://www.googleapis.com/youtube/v3/search?part=snippet&type=video&maxResults=5&q=${encodeURIComponent(
          query
        )}&key=${import.meta.env.VITE_YT_API_KEY}`
      );
      if (!response.ok) {
        throw new Error('Failed to fetch YouTube results');
      }
      const data = await response.json();
      const items: YouTubeSearchItem[] = data.items.map((item: any) => ({
        id: item.id.videoId,
        title: item.snippet.title,
        channel: item.snippet.channelTitle,
        thumbnail: item.snippet.thumbnails?.medium?.url
      }));
      setSearchResults(items);
    } catch (error) {
      logger.error('YouTube search failed', error);
      setErrorMessage('Не удалось выполнить поиск.');
    } finally {
      setSearching(false);
    }
  };

  const handleSelectVideo = (videoId: string) => {
    if (!playerRef.current) {
      return;
    }
    playerRef.current.loadVideoById(videoId);
    setLastVideoId(videoId);
  };

  const handlePlay = () => playerRef.current?.playVideo();
  const handlePause = () => playerRef.current?.pauseVideo();

  return (
    <div className="flex h-full flex-col gap-4 p-6 pt-24">
      <div className="flex items-center justify-between">
        <h2 className="panel-title">YouTube</h2>
        <div className="flex items-center gap-2">
          <button className="control-button" onClick={handlePlay} type="button">
            Play
          </button>
          <button className="control-button" onClick={handlePause} type="button">
            Pause
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 xl:grid-cols-[2fr_1fr]">
        <div className="relative aspect-video w-full overflow-hidden rounded-2xl border border-slate-800 bg-black">
          {!isReady && <Loader label="Подключаем YouTube..." />}
          <div ref={containerRef} className="h-full w-full" />
        </div>
        <div className="flex flex-col gap-4 rounded-2xl border border-slate-800 bg-slate-900/40 p-4">
          <form className="flex flex-col gap-3" onSubmit={handleSearch}>
            <label className="text-xs font-semibold uppercase tracking-wide text-slate-400">
              Поиск видео
            </label>
            <input
              className="input-field"
              placeholder="Введите название..."
              value={query}
              onChange={(event) => setQuery(event.target.value)}
            />
            <button className="control-button" disabled={searching} type="submit">
              {searching ? 'Поиск...' : 'Найти'}
            </button>
          </form>
          <div className="flex flex-col gap-3">
            <label className="text-xs font-semibold uppercase tracking-wide text-slate-400">
              Громкость
            </label>
            <input
              className="w-full accent-sky-400"
              max={100}
              min={0}
              onChange={(event) => setVolume(Number(event.target.value))}
              type="range"
              value={volume}
            />
          </div>
        </div>
      </div>

      {errorMessage && (
        <div className="rounded-xl border border-rose-500/40 bg-rose-500/10 px-4 py-3 text-sm text-rose-200">
          {errorMessage}
        </div>
      )}

      <div className="grid grid-cols-1 gap-3 lg:grid-cols-2">
        {searchResults.map((item) => (
          <button
            className="flex items-center gap-3 rounded-xl border border-slate-800 bg-slate-900/60 p-3 text-left transition hover:border-sky-400"
            key={item.id}
            onClick={() => handleSelectVideo(item.id)}
            type="button"
          >
            <img alt={item.title} className="h-16 w-28 rounded-lg object-cover" src={item.thumbnail} />
            <div>
              <p className="text-sm font-semibold text-slate-100">{item.title}</p>
              <p className="text-xs text-slate-400">{item.channel}</p>
            </div>
          </button>
        ))}
        {searchResults.length === 0 && (
          <div className="rounded-xl border border-dashed border-slate-800 bg-slate-900/30 p-4 text-sm text-slate-400">
            Используйте поиск для выбора нового видео. Последний ролик загружается
            автоматически.
          </div>
        )}
      </div>
    </div>
  );
}

export default YouTubePanel;
