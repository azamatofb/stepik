import { useEffect, useMemo, useState } from 'react';
import useFullscreen from '../../hooks/useFullscreen';
import useOnlineStatus from '../../hooks/useOnlineStatus';

function Toolbar() {
  const [now, setNow] = useState(() => new Date());
  const { isFullscreen, toggleFullscreen } = useFullscreen();
  const isOnline = useOnlineStatus();

  useEffect(() => {
    const interval = window.setInterval(() => setNow(new Date()), 1000);
    return () => window.clearInterval(interval);
  }, []);

  const timeLabel = useMemo(
    () =>
      now.toLocaleTimeString('ru-RU', {
        hour: '2-digit',
        minute: '2-digit'
      }),
    [now]
  );

  return (
    <header className="absolute left-0 top-0 z-40 flex w-full items-center justify-between border-b border-slate-800 bg-slate-950/80 px-6 py-3 backdrop-blur">
      <div>
        <p className="text-xs uppercase tracking-[0.2em] text-slate-500">Auto Media</p>
        <p className="text-lg font-semibold text-slate-100">Главный экран</p>
      </div>
      <div className="flex items-center gap-4">
        <div className="text-right">
          <p className="text-sm text-slate-300">{timeLabel}</p>
          <p className={`text-xs ${isOnline ? 'text-emerald-400' : 'text-rose-400'}`}>
            {isOnline ? 'Online' : 'Offline'}
          </p>
        </div>
        <button className="control-button" onClick={toggleFullscreen} type="button">
          {isFullscreen ? 'Выйти из полного экрана' : 'Полный экран'}
        </button>
      </div>
    </header>
  );
}

export default Toolbar;
