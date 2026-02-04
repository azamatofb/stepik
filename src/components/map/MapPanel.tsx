import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import Loader from '../common/Loader';
import useLocalStorage from '../../hooks/useLocalStorage';
import logger from '../../utils/logger';

const DEFAULT_CENTER: number[] = [55.751244, 37.618423];
const DEFAULT_ZOOM = 12;
const STORAGE_CENTER_KEY = 'auto:mapCenter';
const STORAGE_ZOOM_KEY = 'auto:mapZoom';

function MapPanel() {
  const mapRef = useRef<ymaps.Map | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [ready, setReady] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [from, setFrom] = useState('');
  const [to, setTo] = useState('');
  const [center, setCenter] = useLocalStorage<number[]>(STORAGE_CENTER_KEY, DEFAULT_CENTER);
  const [zoom, setZoom] = useLocalStorage<number>(STORAGE_ZOOM_KEY, DEFAULT_ZOOM);

  const isApiKeyMissing = useMemo(() => !import.meta.env.VITE_YMAPS_API_KEY, []);

  const loadMapsApi = useCallback(() => {
    return new Promise<void>((resolve, reject) => {
      if (window.ymaps) {
        resolve();
        return;
      }
      if (isApiKeyMissing) {
        reject(new Error('Yandex Maps API key missing'));
        return;
      }
      const existingScript = document.querySelector<HTMLScriptElement>(
        'script[src^="https://api-maps.yandex.ru/2.1/"]'
      );
      if (existingScript) {
        existingScript.addEventListener('load', () => resolve());
        return;
      }
      const script = document.createElement('script');
      script.src = `https://api-maps.yandex.ru/2.1/?apikey=${import.meta.env.VITE_YMAPS_API_KEY}&lang=ru_RU`;
      script.async = true;
      script.onload = () => resolve();
      script.onerror = () => reject(new Error('Failed to load Yandex Maps'));
      document.body.appendChild(script);
    });
  }, [isApiKeyMissing]);

  const initializeMap = useCallback(async () => {
    if (!containerRef.current) {
      return;
    }
    try {
      await loadMapsApi();
      window.ymaps.ready(() => {
        const map = new window.ymaps.Map(containerRef.current!, {
          center,
          zoom,
          controls: ['zoomControl', 'geolocationControl', 'routeButtonControl']
        });
        map.events.add('boundschange', () => {
          setCenter(map.getCenter());
          setZoom(map.getZoom());
        });
        mapRef.current = map;
        setReady(true);
      });
    } catch (error) {
      logger.error('Yandex map init failed', error);
      setError('Не удалось загрузить Яндекс Карты.');
    }
  }, [center, loadMapsApi, setCenter, setZoom, zoom]);

  useEffect(() => {
    initializeMap();
  }, [initializeMap]);

  useEffect(() => {
    if (!mapRef.current || !navigator.geolocation) {
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (position) => {
        const coords = [position.coords.latitude, position.coords.longitude];
        mapRef.current?.setCenter(coords, 14);
        setCenter(coords);
      },
      () => {
        setError('Геолокация недоступна. Используем сохранённую позицию.');
      },
      { enableHighAccuracy: true, timeout: 5000 }
    );
  }, [setCenter]);

  const buildRoute = async () => {
    if (!mapRef.current) {
      return;
    }
    if (!from.trim() || !to.trim()) {
      setError('Укажите точки маршрута.');
      return;
    }
    try {
      setError(null);
      const route = await window.ymaps.route([from, to], {
        mapStateAutoApply: true
      });
      mapRef.current.geoObjects.removeAll();
      mapRef.current.geoObjects.add(route);
    } catch (error) {
      logger.error('Route building failed', error);
      setError('Не удалось построить маршрут.');
    }
  };

  return (
    <div className="flex h-full flex-col gap-4 p-6 pt-24">
      <div className="flex items-center justify-between">
        <h2 className="panel-title">Яндекс Карты</h2>
      </div>
      <div className="grid grid-cols-1 gap-4 xl:grid-cols-[2fr_1fr]">
        <div className="relative h-[420px] w-full overflow-hidden rounded-2xl border border-slate-800 bg-slate-900">
          {!ready && !error && <Loader label="Загрузка карты..." />}
          {error && (
            <div className="flex h-full items-center justify-center px-6 text-center text-sm text-rose-200">
              {error}
            </div>
          )}
          <div ref={containerRef} className="h-full w-full" />
        </div>
        <div className="flex flex-col gap-4 rounded-2xl border border-slate-800 bg-slate-900/40 p-4">
          <label className="text-xs font-semibold uppercase tracking-wide text-slate-400">
            Построение маршрута
          </label>
          <input
            className="input-field"
            placeholder="Откуда"
            value={from}
            onChange={(event) => setFrom(event.target.value)}
          />
          <input
            className="input-field"
            placeholder="Куда"
            value={to}
            onChange={(event) => setTo(event.target.value)}
          />
          <button className="control-button" disabled={isApiKeyMissing} onClick={buildRoute}>
            Построить маршрут
          </button>
          {isApiKeyMissing && (
            <p className="text-xs text-rose-200">Добавьте VITE_YMAPS_API_KEY для работы карты.</p>
          )}
        </div>
      </div>
    </div>
  );
}

export default MapPanel;
