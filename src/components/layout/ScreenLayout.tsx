import type { ReactNode } from 'react';

interface ScreenLayoutProps {
  left: ReactNode;
  right: ReactNode;
}

function ScreenLayout({ left, right }: ScreenLayoutProps) {
  return (
    <div className="flex h-full w-full flex-row">
      <section className="h-full w-2/5 border-r border-slate-800 bg-panel">
        {left}
      </section>
      <section className="h-full w-3/5 bg-slate-950">{right}</section>
    </div>
  );
}

export default ScreenLayout;
