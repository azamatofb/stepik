interface Window {
  ymaps: typeof ymaps;
}

declare namespace ymaps {
  function ready(callback: () => void): void;
  class Map {
    constructor(element: HTMLElement, options: { center: number[]; zoom: number; controls: string[] });
    setCenter(center: number[], zoom?: number): void;
    getCenter(): number[];
    getZoom(): number;
    events: {
      add: (event: string, handler: () => void) => void;
    };
    geoObjects: {
      add: (object: any) => void;
      removeAll: () => void;
    };
  }
  function route(points: string[] | number[][], options?: Record<string, unknown>): Promise<any>;
}
