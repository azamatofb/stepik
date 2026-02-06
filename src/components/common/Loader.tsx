interface LoaderProps {
  label?: string;
}

function Loader({ label = 'Загрузка...' }: LoaderProps) {
  return (
    <div className="flex h-full w-full items-center justify-center">
      <div className="flex flex-col items-center gap-3">
        <div className="h-12 w-12 animate-spin rounded-full border-4 border-slate-700 border-t-sky-400" />
        <p className="text-sm text-slate-300">{label}</p>
      </div>
    </div>
  );
}

export default Loader;
