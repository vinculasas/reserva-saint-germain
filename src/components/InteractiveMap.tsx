
"use client";

import { useRef, useState } from "react";
import type { Lot } from "@/types/lot";

interface InteractiveMapProps {
  lots: Lot[];
  selectedLotId?: string | null;
  onSelectLot?: (lot: Lot) => void;
}

const MIN_ZOOM = 1;
const MAX_ZOOM = 1.2;
const ZOOM_STEP = 0.1;

export default function InteractiveMap({
  lots,
  selectedLotId,
  onSelectLot,
}: InteractiveMapProps) {
  const [zoom, setZoom] = useState(1);
  const [offset, setOffset] = useState({ x: 0, y: 0 });

  const dragging = useRef(false);
  const lastPosition = useRef({ x: 0, y: 0 });

  function limitOffset(
    x: number,
    y: number,
    currentZoom: number
  ) {
    const maxX = (1000 * (currentZoom - 1)) / 2;
    const maxY = (700 * (currentZoom - 1)) / 2;

    return {
      x: Math.min(maxX, Math.max(-maxX, x)),
      y: Math.min(maxY, Math.max(-maxY, y)),
    };
  }

  function changeZoom(direction: number) {
    setZoom((previous) => {
      const next = Math.min(
        MAX_ZOOM,
        Math.max(MIN_ZOOM, previous + direction * ZOOM_STEP)
      );

      setOffset((current) =>
        limitOffset(current.x, current.y, next)
      );

      return Number(next.toFixed(1));
    });
  }

  function handlePointerDown(
    event: React.PointerEvent<HTMLDivElement>
  ) {
    dragging.current = true;
    lastPosition.current = {
      x: event.clientX,
      y: event.clientY,
    };

    event.currentTarget.setPointerCapture(event.pointerId);
  }

  function handlePointerMove(
    event: React.PointerEvent<HTMLDivElement>
  ) {
    if (!dragging.current || zoom === MIN_ZOOM) return;

    const rect = event.currentTarget.getBoundingClientRect();

    const scaleX = 1000 / rect.width;
    const scaleY = 700 / rect.height;

    const deltaX =
      (event.clientX - lastPosition.current.x) * scaleX;

    const deltaY =
      (event.clientY - lastPosition.current.y) * scaleY;

    lastPosition.current = {
      x: event.clientX,
      y: event.clientY,
    };

    setOffset((previous) =>
      limitOffset(
        previous.x + deltaX,
        previous.y + deltaY,
        zoom
      )
    );
  }

  function handlePointerUp() {
    dragging.current = false;
  }

  function handleWheel(event: React.WheelEvent<HTMLDivElement>) {
    event.preventDefault();

    if (event.deltaY < 0) {
      changeZoom(1);
    } else if (event.deltaY > 0) {
      changeZoom(-1);
    }
  }

  function resetView() {
    setZoom(1);
    setOffset({ x: 0, y: 0 });
  }

  function getLotColor(status: Lot["status"]) {
    switch (status) {
      case "available":
        return "#26834b";
      case "reserved":
        return "#d6a23c";
      case "sold":
        return "#a64d55";
      default:
        return "#999999";
    }
  }

  return (
    <div className="relative h-full min-h-0 w-full overflow-hidden bg-[#eee9df]">
      <div
        className="absolute inset-0 cursor-grab touch-none select-none active:cursor-grabbing"
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
        onWheel={handleWheel}
      >
        <svg
          viewBox="0 0 1000 700"
          preserveAspectRatio="xMidYMid slice"
          className="h-full w-full"
          role="img"
          aria-label="Vista de referencia de Reserva de Saint-Germain"
        >
          <rect
            width="1000"
            height="700"
            fill="#eee9df"
          />

          <g
            transform={`translate(${offset.x} ${offset.y}) translate(500 350) scale(${zoom}) translate(-500 -350)`}
          >
            <image
              href="/images/masterplan-referencia.png"
              x="0"
              y="0"
              width="1000"
              height="700"
              preserveAspectRatio="xMidYMid slice"
            />

            {lots.map((lot) => (
              <g key={lot.id}>
                <polygon
                  points={lot.polygon}
                  fill={getLotColor(lot.status)}
                  fillOpacity={
                    selectedLotId === lot.id ? 0.75 : 0.4
                  }
                  stroke={
                    selectedLotId === lot.id ? "#30243d" : "#ffffff"
                  }
                  strokeWidth={selectedLotId === lot.id ? 5 : 2}
                  className="cursor-pointer transition-all duration-200"
                  onPointerDown={(event) => event.stopPropagation()}
                  onClick={(event) => {
                    event.stopPropagation();
                    onSelectLot?.(lot);
                  }}
                />
              </g>
            ))}
          </g>
        </svg>
      </div>

      <div className="pointer-events-none absolute left-3 top-3 rounded-xl border border-[#e8dfd1] bg-white/90 px-3 py-2 shadow-lg backdrop-blur-md sm:left-4 sm:top-4">
        <p className="text-[9px] font-semibold tracking-[0.12em] text-[#98783f] sm:text-[10px] sm:tracking-[0.15em]">
          RESERVA DE SAINT-GERMAIN
        </p>
        <p className="mt-1 text-[9px] text-[#716879] sm:text-[10px]">
          Imagen de referencia · Sin georreferenciar
        </p>
      </div>

      <div className="absolute bottom-24 left-3 z-10 flex flex-row gap-2 rounded-2xl border border-white/80 bg-white/90 p-2 shadow-xl backdrop-blur-xl sm:bottom-28 sm:left-7 sm:flex-col">
        <button
          type="button"
          onPointerDown={(event) => event.stopPropagation()}
          onClick={() => changeZoom(1)}
          disabled={zoom >= MAX_ZOOM}
          className="h-10 w-10 rounded-lg border border-[#e8dfd1] bg-white text-xl text-[#30243d] shadow-sm transition hover:border-[#c5a96f] hover:bg-[#f5f1e9] disabled:cursor-not-allowed disabled:opacity-35"
          aria-label="Aumentar zoom"
        >
          +
        </button>

        <button
          type="button"
          onPointerDown={(event) => event.stopPropagation()}
          onClick={() => changeZoom(-1)}
          disabled={zoom <= MIN_ZOOM}
          className="h-10 w-10 rounded-lg border border-[#e8dfd1] bg-white text-xl text-[#30243d] shadow-sm transition hover:border-[#c5a96f] hover:bg-[#f5f1e9] disabled:cursor-not-allowed disabled:opacity-35"
          aria-label="Reducir zoom"
        >
          −
        </button>

        <button
          type="button"
          onPointerDown={(event) => event.stopPropagation()}
          onClick={resetView}
          className="h-10 w-10 rounded-lg border border-[#e8dfd1] bg-white text-sm text-[#30243d] shadow-sm transition hover:border-[#c5a96f] hover:bg-[#f5f1e9]"
          aria-label="Restablecer mapa"
          title="Restablecer vista"
        >
          ↺
        </button>
      </div>

      <div className="pointer-events-none absolute bottom-5 right-3 rounded-lg border border-[#e8dfd1] bg-white/90 px-3 py-2 text-xs font-medium text-[#716879] shadow-sm sm:right-5">
        Zoom: {Math.round(zoom * 100)}%
      </div>
    </div>
  );
}
