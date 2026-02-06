import ScreenLayout from './components/layout/ScreenLayout';
import OfflineOverlay from './components/common/OfflineOverlay';
import Toolbar from './components/controls/Toolbar';
import YouTubePanel from './components/video/YouTubePanel';
import MapPanel from './components/map/MapPanel';
import useOnlineStatus from './hooks/useOnlineStatus';

function App() {
  const isOnline = useOnlineStatus();

  return (
    <div className="relative h-screen w-screen overflow-hidden bg-slate-950 text-slate-100">
      <Toolbar />
      <ScreenLayout left={<MapPanel />} right={<YouTubePanel />} />
      {!isOnline && <OfflineOverlay />}
    </div>
  );
}

export default App;
