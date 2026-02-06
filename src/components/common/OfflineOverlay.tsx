function OfflineOverlay() {
  return (
    <div className="absolute inset-0 z-50 flex items-center justify-center bg-slate-950/90 backdrop-blur-sm">
      <div className="rounded-2xl border border-slate-800 bg-slate-900/90 px-10 py-8 text-center shadow-xl">
        <p className="text-2xl font-semibold text-slate-100">Нет подключения к интернету</p>
        <p className="mt-2 text-sm text-slate-400">
          Проверьте сеть, чтобы продолжить воспроизведение и навигацию.
        </p>
      </div>
    </div>
  );
}

export default OfflineOverlay;
