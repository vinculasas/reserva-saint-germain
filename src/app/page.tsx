
"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { gsap } from "gsap";
import { Canvas } from "@react-three/fiber";
import {
  lotPolygons,
  roadPolygon,
  projectBoundary,
} from "@/data/lot-polygons";

type LotStatus = "Disponible" | "Separado" | "Vendido" | "Por confirmar";
type MapView = "plano1" | "plano2" | "plano3" | "3d";

type Lot = {
  id: number;
  points: string;
  area: number;
  percentage: number;
  net: number;
  status: LotStatus;
  price: number;
  permuta: string;
  observations: string;
  x: number;
  y: number;
};

const fallbackLots: Lot[] = [
  { id: 1, points: "", area: 1615.00, percentage: 4.74, net: 0, status: "Por confirmar", price: 0,permuta: "Por confirmar", observations: "", x: 0, y: 0 },
  { id: 2, points: "", area: 1266.30, percentage: 3.72, net: 0, status: "Por confirmar", price: 0,permuta: "Por confirmar", observations: "", x: 0, y: 0 },
  { id: 3, points: "", area: 1288.72, percentage: 3.78, net: 0, status: "Por confirmar", price: 0,permuta: "Por confirmar", observations: "", x: 0, y: 0 },
  { id: 4, points: "", area: 1289.41, percentage: 3.79, net: 0, status: "Por confirmar", price: 0,permuta: "Por confirmar", observations: "", x: 0, y: 0 },
  { id: 5, points: "", area: 1289.44, percentage: 3.79, net: 0, status: "Por confirmar", price: 0,permuta: "Por confirmar", observations: "", x: 0, y: 0 },
  { id: 6, points: "", area: 9681.87, percentage: 28.42, net: 0, status: "Por confirmar", price: 0,permuta: "Por confirmar", observations: "", x: 0, y: 0 },
  { id: 7, points: "", area: 2444.87, percentage: 7.18, net: 0, status: "Por confirmar", price: 0,permuta: "Por confirmar", observations: "", x: 0, y: 0 },
  { id: 8, points: "", area: 1292.37, percentage: 3.79, net: 0, status: "Por confirmar", price: 0,permuta: "Por confirmar", observations: "", x: 0, y: 0 },
  { id: 9, points: "", area: 1277.69, percentage: 3.75, net: 0, status: "Por confirmar", price: 0,permuta: "Por confirmar", observations: "", x: 0, y: 0 },
  { id: 10, points: "", area: 1329.52, percentage: 3.90, net: 0, status: "Por confirmar", price: 0,permuta: "Por confirmar", observations: "", x: 0, y: 0 },
  { id: 11, points: "", area: 1353.50, percentage: 3.97, net: 0, status: "Por confirmar", price: 0,permuta: "Por confirmar", observations: "", x: 0, y: 0 },
  { id: 12, points: "", area: 1332.48, percentage: 3.91, net: 0, status: "Por confirmar", price: 0,permuta: "Por confirmar", observations: "", x: 0, y: 0 },
  { id: 13, points: "", area: 1251.21, percentage: 3.67, net: 0, status: "Por confirmar", price: 0,permuta: "Por confirmar", observations: "", x: 0, y: 0 },
  { id: 14, points: "", area: 1000.39, percentage: 2.94, net: 0, status: "Por confirmar", price: 0,permuta: "Por confirmar", observations: "", x: 0, y: 0 },
  { id: 15, points: "", area: 1030.02, percentage: 3.02, net: 0, status: "Por confirmar", price: 0,permuta: "Por confirmar", observations: "", x: 0, y: 0 },
  { id: 16, points: "", area: 1494.40, percentage: 4.39, net: 0, status: "Por confirmar", price: 0,permuta: "Por confirmar", observations: "", x: 0, y: 0 },
  { id: 17, points: "", area: 1211.99, percentage: 3.56, net: 0, status: "Por confirmar", price: 0,permuta: "Por confirmar", observations: "", x: 0, y: 0 },
  { id: 18, points: "", area: 1239.14, percentage: 3.64, net: 0, status: "Por confirmar", price: 0,permuta: "Por confirmar", observations: "", x: 0, y: 0 },
];

const GOOGLE_SHEETS_CSV =
  "https://docs.google.com/spreadsheets/d/e/2PACX-1vREBae_zdYEUFOZyOMHV4sfS1UiPMAzUXG4Ke2BtpvGYNNSXmU3-19FOUSfLrnUrw/pub?gid=2136068088&single=true&output=csv";

function parseCSV(text: string): string[][] {
  const rows: string[][] = [];
  let row: string[] = [];
  let value = "";
  let insideQuotes = false;

  for (let i = 0; i < text.length; i++) {
    const char = text[i];
    const next = text[i + 1];

    if (char === '"' && insideQuotes && next === '"') {
      value += '"';
      i++;
    } else if (char === '"') {
      insideQuotes = !insideQuotes;
    } else if (char === "," && !insideQuotes) {
      row.push(value);
      value = "";
    } else if ((char === "\n" || char === "\r") && !insideQuotes) {
      if (char === "\r" && next === "\n") i++;
      row.push(value);
      if (row.some((cell) => cell.trim() !== "")) rows.push(row);
      row = [];
      value = "";
    } else {
      value += char;
    }
  }

  row.push(value);
  if (row.some((cell) => cell.trim() !== "")) rows.push(row);

  return rows;
}

function parseSheetNumber(value: string): number {
  const normalized = value.replace(/,/g, "").replace(/%/g, "").trim();
  const number = Number(normalized);
  return Number.isFinite(number) ? number : 0;
}

function HouseModel() {
  return (
    <Canvas camera={{ position: [4, 3, 5], fov: 38 }}>
      <ambientLight intensity={1.8} />
      <directionalLight position={[4, 6, 4]} intensity={3} />
      <group position={[0, -0.5, 0]}>
        <mesh position={[0, 0.65, 0]}>
          <boxGeometry args={[2, 1.3, 1.7]} />
          <meshStandardMaterial color="#f1e8d6" roughness={0.8} />
        </mesh>
        <mesh position={[0, 1.48, 0]} rotation={[0, Math.PI / 4, 0]}>
          <coneGeometry args={[1.55, 0.9, 4]} />
          <meshStandardMaterial color="#49394f" roughness={0.7} />
        </mesh>
        <mesh position={[0.2, 0.55, 0.87]}>
          <boxGeometry args={[0.42, 0.75, 0.04]} />
          <meshStandardMaterial color="#755c42" />
        </mesh>
        <mesh position={[-0.55, 0.8, 0.88]}>
          <boxGeometry args={[0.42, 0.42, 0.04]} />
          <meshStandardMaterial color="#8fb5ad" metalness={0.2} />
        </mesh>
        <mesh position={[0.85, 0.8, 0.88]}>
          <boxGeometry args={[0.42, 0.42, 0.04]} />
          <meshStandardMaterial color="#8fb5ad" metalness={0.2} />
        </mesh>
        <mesh position={[0, -0.12, 0]}>
          <boxGeometry args={[3.4, 0.18, 2.8]} />
          <meshStandardMaterial color="#9b916f" />
        </mesh>
      </group>
    </Canvas>
  );
}

function money(value: number) {
  return value.toLocaleString("es-CO", {
    style: "currency",
    currency: "COP",
    maximumFractionDigits: 0,
  });
}

export default function Home() {
  const [intro, setIntro] = useState(true);
  const [viewMode, setViewMode] = useState<MapView>("plano1");
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const viewConfig: Record<MapView, { background: string; plan: string; label: string }> = {
    plano1: {
      background: "/images/fondo1.png",
      plan: "/images/Plano1 Lineas de Curvas.png",
      label: "PLANO 1 - Lineas de Curvas",
    },
    plano2: {
      background: "/images/fondo2.png",
      plan: "/images/Plano2 topográfico.png",
      label: "PLANO 2 - Topográfico",
    },
    plano3: {
      background: "/images/fondo3.png",
      plan: "/images/Plano3 Boceto conceptual.png",
      label: "PLANO 3 - Boceto Conceptual",
    },
    "3d": {
      background: "/images/fondo4.png",
      plan: "/images/Plano4 Representacion arquitectonica.png",
      label: "VISTA 3D",
    },
  };
  const [lots, setLots] = useState<Lot[]>(fallbackLots);
  const [logoLoaded, setLogoLoaded] = useState(false);
  const [mapLoaded, setMapLoaded] = useState(false);
  const [progress, setProgress] = useState(8);
  const displayedProgress = logoLoaded && mapLoaded ? 100 : progress;
  useEffect(() => {
  const logo = new window.Image();
  const map = new window.Image();

    logo.onload = () => setLogoLoaded(true);
    logo.onerror = () => setLogoLoaded(true);

    map.onload = () => setMapLoaded(true);
    map.onerror = () => setMapLoaded(true);

    logo.src = "/images/logo.png";
    map.src = "/images/masterplan-referencia.png";

    return () => {
      logo.onload = null;
      logo.onerror = null;
      map.onload = null;
      map.onerror = null;
    };
  }, []);
    useEffect(() => {
    const controller = new AbortController();

    async function loadLots() {
      try {
        const response = await fetch(GOOGLE_SHEETS_CSV, {
          cache: "no-store",
          signal: controller.signal,
        });

        if (!response.ok) {
          throw new Error("No se pudo consultar Google Sheets");
        }

        const csvText = await response.text();
        const rows = parseCSV(csvText);

        if (rows.length < 2) {
          throw new Error("La hoja no contiene registros");
        }

        const headers = rows[0].map((header) =>
          header.replace(/^\uFEFF/, "").trim().toUpperCase()
        );

        const requiredHeaders = [
          "LOTE",
          "AREA_M2",
          "PORCENTAJE",
          "AREA_NETA_M2",
          "ESTADO",
          "PRECIO_COP",
        ];

        for (const header of requiredHeaders) {
          if (!headers.includes(header)) {
            throw new Error(`Falta la columna ${header}`);
          }
        }

        const column = (name: string) => headers.indexOf(name);

        const sheetLots = rows.slice(1).map((row) => {
          const get = (name: string) => row[column(name)]?.trim() ?? "";

          const id = Number(get("LOTE"));

          const statusValue = get("ESTADO");
          const validStatuses: LotStatus[] = [
            "Disponible",
            "Separado",
            "Vendido",
            "Por confirmar",
          ];

          const status: LotStatus = validStatuses.includes(
            statusValue as LotStatus
          )
            ? (statusValue as LotStatus)
            : "Por confirmar";

          return {
            id,
            status,
            area: parseSheetNumber(get("AREA_M2")),
            percentage: parseSheetNumber(get("PORCENTAJE")),
            net: parseSheetNumber(get("AREA_NETA_M2")),
            price: parseSheetNumber(get("PRECIO_COP")),
            permuta: get("PERMUTA") || "Por confirmar",
            observations: get("OBSERVACIONES"),
          };
        });

        if (
          sheetLots.length !== fallbackLots.length ||
          sheetLots.some(
            (lot) =>
              !Number.isInteger(lot.id) ||
              !fallbackLots.some((fallback) => fallback.id === lot.id)
          ) ||
          new Set(sheetLots.map((lot) => lot.id)).size !== sheetLots.length
        ) {
          throw new Error("Los registros de lotes no coinciden");
        }

        const updatedLots = fallbackLots.map((fallback) => {
          const sheetLot = sheetLots.find(
            (lot) => lot.id === fallback.id
          );

          return sheetLot
            ? { ...fallback, ...sheetLot }
            : fallback;
        });

        setLots(updatedLots);
        console.log("Datos de lotes actualizados desde Google Sheets");
      } catch (error) {
        if (!controller.signal.aborted) {
          console.error(
            "No se pudieron actualizar los lotes. Se mantienen los datos de respaldo.",
            error
          );
        }
      }
    }

    loadLots();

    return () => controller.abort();
  }, []);
  const [selected, setSelected] = useState<Lot | null>(null);
  const [hovered, setHovered] = useState<number | null>(null);
  const [lotFilter, setLotFilter] = useState<"Todos" | LotStatus>("Todos");

  const filterOptions: ("Todos" | LotStatus)[] = [
    "Todos",
    "Disponible",
    "Separado",
    "Vendido",
    "Por confirmar",
  ];

  const lotCounts = {
    Todos: lotPolygons.length,
    Disponible: lotPolygons.filter(
      (lot) => lots.find((item) => item.id === lot.id)?.status === "Disponible"
    ).length,
    Separado: lotPolygons.filter(
      (lot) => lots.find((item) => item.id === lot.id)?.status === "Separado"
    ).length,
    Vendido: lotPolygons.filter(
      (lot) => lots.find((item) => item.id === lot.id)?.status === "Vendido"
    ).length,
    "Por confirmar": lots.filter(
      (lot) => lot.status === "Por confirmar"
    ).length,
  };
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [zoom, setZoom] = useState(1);
  const [isDragging, setIsDragging] = useState(false);
  const viewportRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<SVGSVGElement>(null);

  const dragRef = useRef<{
    startX: number;
    startY: number;
    originX: number;
    originY: number;
    moved: boolean;
  } | null>(null);

  const suppressClickRef = useRef(false);
  const introRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (logoLoaded && mapLoaded) return;

    const timer = window.setInterval(() => {
      setProgress((current) => Math.min(current + 1, 90));
    }, 100);

    return () => window.clearInterval(timer);
  }, [logoLoaded, mapLoaded]);

  useEffect(() => {
    if (!logoLoaded || !mapLoaded || !introRef.current) return;

    const timer = window.setTimeout(() => {
      if (!introRef.current) return;

      gsap.to(introRef.current, {
        opacity: 0,
        scale: 1.08,
        duration: 1.15,
        ease: "power3.inOut",
        onComplete: () => setIntro(false),
      });
    }, 1300);

    return () => window.clearTimeout(timer);
  }, [logoLoaded, mapLoaded]);

  function handlePointerDown(event: React.PointerEvent<HTMLDivElement>) {
  if (event.button !== 0) return;

  dragRef.current = {
    startX: event.clientX,
    startY: event.clientY,
    originX: pan.x,
    originY: pan.y,
    moved: false,
  };
}

function handlePointerMove(event: React.PointerEvent<HTMLDivElement>) {
  if (!dragRef.current) return;

  const deltaX = event.clientX - dragRef.current.startX;
  const deltaY = event.clientY - dragRef.current.startY;

  if (Math.abs(deltaX) > 4 || Math.abs(deltaY) > 4) {
    dragRef.current.moved = true;
    setIsDragging(true);
  }

  if (!dragRef.current.moved) return;

  const viewport = viewportRef.current;
  const map = mapRef.current;

  if (!viewport || !map) return;

  const mapBounds = map.getBoundingClientRect();

  const maxX = Math.max(
    0,
    (mapBounds.width - viewport.clientWidth) / 2
  );

  const maxY = Math.max(
    0,
    (mapBounds.height - viewport.clientHeight) / 2
  );

  const nextX = dragRef.current.originX + deltaX;
  const nextY = dragRef.current.originY + deltaY;

  setPan({
    x: Math.max(-maxX, Math.min(maxX, nextX)),
    y: Math.max(-maxY, Math.min(maxY, nextY)),
  });
}

function handlePointerUp() {
  if (!dragRef.current) return;

  const moved = dragRef.current.moved;

  if (moved) {
    suppressClickRef.current = true;

    window.setTimeout(() => {
      suppressClickRef.current = false;
    }, 250);
  }

  dragRef.current = null;
  setIsDragging(false);
}

  function changeView(view: MapView) {
    setViewMode(view);
    setSelected(null);
    setHovered(null);
    setPan({ x: 0, y: 0 });
    setZoom(1);
    setLotFilter("Todos");
  }
  function resetMap() {
    setSelected(null);
    setHovered(null);
    setPan({ x: 0, y: 0 });
    setZoom(1);
    setLotFilter("Todos");
  }

  function whatsappMessage(action: "comprar" | "permuta") {
    if (!selected) return "#";
    const message = `Hola, deseo solicitar información sobre el lote ${selected.id} de Reserva de Saint-Germain. Me interesa ${action === "comprar" ? "comprarlo" : "conocer opciones de permuta"}. ¿Podrían asesorarme?`;
    return `https://wa.me/573132054175?text=${encodeURIComponent(message)}`;
  }

  const contactUrl =
    "https://wa.me/573132054175?text=" +
    encodeURIComponent("Hola, deseo recibir información sobre Reserva de Saint-Germain.");

  return (
    <main className="relative h-dvh w-screen overflow-hidden text-[#302b27]">
      <div className="absolute inset-0">
        {(["plano1", "plano2", "plano3", "3d"] as MapView[]).map((view) => (
          <div
            key={view}
            className="absolute inset-0 bg-cover bg-center transition-opacity duration-700 ease-in-out"
            style={{
              backgroundImage: `url("${viewConfig[view].background}")`,
              opacity: viewMode === view ? 1 : 0,
            }}
          />
        ))}
        <div className="absolute inset-0 bg-black/10" />
      </div>
      <div
        ref={viewportRef}
        className={`absolute inset-0 overflow-hidden flex items-center justify-center ${
          isDragging ? "cursor-grabbing" : "cursor-grab"
        }`}
        style={{ touchAction: "none" }}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
      >
      <svg
        ref={mapRef}
        className="h-[52dvh] w-auto max-h-none max-w-none shrink-0 select-none sm:h-dvh sm:w-auto"
        viewBox="0 0 2047 1151"
        preserveAspectRatio="xMidYMid meet"
        role="img"
        aria-label="Plano interactivo de Reserva de Saint-Germain"
        style={{
          transform: `translate(${pan.x}px, ${pan.y}px) scale(${zoom})`,
          transformOrigin: "center center",
          transition: isDragging ? "none" : "transform 180ms ease-out",
        }}
      >
        <g>
          <motion.image
            key={viewMode}
            href={viewConfig[viewMode].plan}
            x="0"
            y="0"
            width="2047"
            height="1151"
            preserveAspectRatio="none"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.7, ease: "easeInOut" }}
            onLoad={() => setMapLoaded(true)}
            onError={() => setMapLoaded(true)}
          />

          {viewMode !== "3d" && (
            <>
              <polygon
                points={projectBoundary}
                fill="none"
                stroke="#f4d58b"
                strokeWidth="4"
                strokeDasharray="12 8"
                pointerEvents="none"
              />

              <polygon
                points={roadPolygon}
                fill="#d9b66d"
                fillOpacity="0.12"
                stroke="#f4d58b"
                strokeWidth="3"
                pointerEvents="none"
              />

              {lotPolygons.map((polygon) => {
                const isSelected = selected?.id === polygon.id;
                const isHovered = hovered === polygon.id;

                const lotStatus =
                  lots.find((item) => item.id === polygon.id)?.status ??
                  "Por confirmar";

                const isVisible =
                  lotFilter === "Todos" || lotFilter === lotStatus;

                const statusColor = {
                  Disponible: "#8fbf83",
                  Separado: "#d6b66f",
                  Vendido: "#a4a4a4",
                  "Por confirmar": "#b7a6c9",
                }[lotStatus];

                return (
                  <g key={polygon.id}>
                    <polygon
                      points={polygon.points}
                      fill={isSelected ? "#d6b66f" : statusColor}
                      fillOpacity={
                        !isVisible
                          ? 0.015
                          : isSelected
                            ? 0.55
                            : isHovered
                              ? 0.42
                              : 0.22
                      }
                      stroke={
                        isVisible
                          ? isSelected || isHovered
                            ? "#ffe5a0"
                            : "#f5e5bd"
                          : "transparent"
                      }
                      strokeWidth={isSelected ? 6 : isHovered ? 5 : 2}
                      pointerEvents={isVisible ? "auto" : "none"}
                      filter={
                        isSelected || isHovered ? "url(#glow)" : undefined
                      }
                      className="lot-polygon"
                      onMouseEnter={() => setHovered(polygon.id)}
                      onMouseLeave={() => setHovered(null)}
                      onClick={() => {
                        if (suppressClickRef.current) return;

                        const lot = lots.find(
                          (item) => item.id === polygon.id
                        );

                        setSelected(
                          lot ?? {
                            id: polygon.id,
                            points: polygon.points,
                            area: 0,
                            percentage: 0,
                            net: 0,
                            status: "Por confirmar",
                            price: 0,
                            permuta: "Por confirmar",
                            observations: "",
                            x: polygon.labelX,
                            y: polygon.labelY,
                          }
                        );
                      }}
                    />

                    <text
                      opacity={isVisible ? 1 : 0.12}
                      x={polygon.labelX}
                      y={polygon.labelY}
                      textAnchor="middle"
                      dominantBaseline="middle"
                      fill="#fffdf4"
                      stroke="#344331"
                      strokeWidth="5"
                      paintOrder="stroke"
                      fontSize="30"
                      fontWeight="700"
                      pointerEvents="none"
                    >
                      {polygon.id}
                    </text>
                  </g>
                );
              })}
            </>
          )}
        </g>
      </svg>
      </div>


      <div className="pointer-events-none absolute inset-x-0 top-5 z-20 flex justify-center px-4">
        <div className="location-pill">
          <span className="location-dot" />
          TIBACUY, CUNDINAMARCA, COLOMBIA
        </div>
      </div>
      {viewMode !== "3d" && (
  <div className="absolute left-1/2 top-16 z-20 flex max-w-[95vw] -translate-x-1/2 flex-wrap justify-center gap-1.5 rounded-2xl border border-white/20 bg-white/15 p-2 shadow-xl backdrop-blur-xl">
    {filterOptions.map((option) => (
      <button
        key={option}
        onClick={() => {
          setLotFilter(option);
          setSelected(null);
        }}
        className={`rounded-xl px-3 py-2 text-[10px] font-semibold transition ${
          lotFilter === option
            ? "bg-[#d6b66f] text-[#302b27]"
            : "text-white hover:bg-white/15"
        }`}
      >
        {option} ({lotCounts[option]})
      </button>
    ))}
  </div>
)}

      <div className="absolute left-5 top-5 z-20 hidden items-center gap-2 rounded-full border border-white/20 bg-white/15 px-4 py-2 text-xs tracking-[0.18em] text-[#26332e] backdrop-blur-lg sm:flex">
        <span className="h-2 w-2 rounded-full bg-[#d6b46b]" />
        RESERVA DE SAINT-GERMAIN
      </div>

      <div className="compass absolute left-5 top-5 z-20">
        <span className="compass-north">N</span>
        <span className="compass-arrow">✦</span>
        <span className="compass-south">S</span>
      </div>

      <div className="absolute bottom-5 left-5 z-30 flex items-center gap-2 rounded-2xl border border-white/40 bg-white/25 p-2 shadow-xl backdrop-blur-2xl sm:bottom-6 sm:left-1/2 sm:-translate-x-1/2">
  <button
    onClick={() => setZoom((current) => Math.max(0.8, current - 0.2))}
    className="map-control"
    aria-label="Alejar plano"
    title="Alejar"
  >
    −
  </button>

  <span className="min-w-12 text-center text-xs font-semibold text-[#26332e]">
    {Math.round(zoom * 100)}%
  </span>

  <button
    onClick={() => setZoom((current) => Math.min(2.2, current + 0.2))}
    className="map-control"
    aria-label="Acercar plano"
    title="Acercar"
  >
    +
  </button>

  <button
    onClick={() => {
      setPan({ x: 0, y: 0 });
      setZoom(1);
      setSelected(null);
      setHovered(null);
    }}
    className="map-control"
    aria-label="Restablecer plano"
    title="Restablecer"
  >
    ↻
  </button>
</div>

      <div className="absolute right-5 top-1/2 z-30 -translate-y-1/2">
        <a href="tel:+573132054175" className="contact-button mobile-contact">
          <span>☎</span>
          CONTACTAR
        </a>
        <a
          href={contactUrl}
          target="_blank"
          rel="noreferrer"
          className="contact-button desktop-contact"
        >
          <span>✆</span>
          CONTACTAR
        </a>
      </div>

      <AnimatePresence>
        {selected && (
          <motion.aside
            initial={{ opacity: 0, x: 70, scale: 0.96 }}
            animate={{ opacity: 1, x: 0, scale: 1 }}
            exit={{ opacity: 0, x: 70, scale: 0.96 }}
            transition={{ duration: 0.45, ease: "easeOut" }}
            className="lot-panel absolute !bottom-3 !left-3 !right-3 !top-auto z-30 max-h-[78dvh] w-auto overflow-y-auto overscroll-contain rounded-[26px] border border-white/50 shadow-2xl md:!bottom-auto md:!left-auto md:!right-7 md:!top-24 md:max-h-[calc(100dvh-7rem)] md:w-[min(390px,calc(100vw-32px))]"
          >
            <div className="flex items-start justify-between px-5 pt-5">
              <div>
                <p className="text-[10px] font-semibold tracking-[0.22em] text-[#9c7b43]">
                  RESERVA DE SAINT-GERMAIN
                </p>
                <h2 className="mt-1 text-2xl font-semibold text-[#302b27]">
                  Lote #{selected.id}
                </h2>
                <p className="mt-1 text-xs text-[#716c60]">Información demostrativa</p>
              </div>
              <button onClick={resetMap} className="close-button" aria-label="Cerrar lote">
                ×
              </button>
            </div>

            <div className="house-preview mx-5 mt-4 h-32 overflow-hidden rounded-2xl sm:h-40">
              <HouseModel />
              <span className="preview-label">VIVIENDA CONCEPTUAL 3D</span>
            </div>

            <div className="grid grid-cols-2 gap-2 px-5 pt-4">
              <div className="lot-metric">
                <span>ÁREA TOTAL</span>
                <strong>
                  {selected.area > 0
                    ? `${selected.area.toLocaleString("es-CO")} m²`
                    : "Por confirmar"}
                </strong>
              </div>
              <div className="lot-metric">
                <span>ÁREA NETA</span>
                <strong>
                  {selected.net > 0
                    ? `${selected.net.toLocaleString("es-CO")} m²`
                    : "Por confirmar"}
                </strong>
              </div>
              <div className="lot-metric">
                <span>PARTICIPACIÓN</span>
                <strong>{selected.percentage.toFixed(2)}%</strong>
              </div>
            </div>

            <div className="flex items-center justify-between px-5 pt-4">
              <span className="text-xs text-[#777064]">Estado del lote</span>
              <span className={`status-chip status-${selected.status.toLowerCase()}`}>
                {selected.status}
              </span>
            </div>

            <div className="px-5 pt-3">
              <p className="text-[10px] tracking-widest text-[#8b806e]">
                VALOR DE REFERENCIA
              </p>
              <p className="mt-1 text-xl font-semibold text-[#4a4034]">
                {selected.price > 0 ? money(selected.price) : "Consultar"}
              </p>
            </div>

            <div className="grid grid-cols-2 gap-3 px-5 pt-4">
              <div className="lot-metric">
                <span>PERMUTA</span>
                <strong>{selected.permuta || "Por confirmar"}</strong>
              </div>
            </div>

            {selected.observations.trim() !== "" && (
              <div className="px-5 pt-4">
                <p className="text-[10px] tracking-widest text-[#8b806e]">
                  OBSERVACIONES
                </p>
                <p className="mt-2 text-sm leading-relaxed text-[#4a4034]">
                  {selected.observations}
                </p>
              </div>
            )}
                        <div className="grid grid-cols-2 gap-2 p-5">
              <a
                href={whatsappMessage("comprar")}
                target="_blank"
                rel="noreferrer"
                className="action-primary"
              >
                Comprar
              </a>

              <a
                href={whatsappMessage("permuta")}
                target="_blank"
                rel="noreferrer"
                className="action-secondary"
              >
                Permutar
              </a>
            </div>
          </motion.aside>
        )}
      </AnimatePresence>

      <div className="absolute bottom-5 right-5 z-30 flex flex-col items-end gap-2">
        {/* MENÚ DE ESCRITORIO */}
        <div className="hidden sm:flex flex-col items-stretch gap-1.5 rounded-2xl border border-white/50 bg-white/20 p-2 shadow-xl backdrop-blur-2xl">
          {(["plano1", "plano2", "plano3", "3d"] as MapView[]).map((view) => (
            <button
              key={view}
              onClick={() => changeView(view)}
              className={`min-w-[125px] rounded-xl border px-4 py-2.5 text-left text-[10px] font-semibold tracking-wider transition-all duration-300 ${
                viewMode === view
                  ? "border-white/70 bg-white/85 text-[#263b35] shadow-md"
                  : "border-black/10 bg-white/20 text-[#26332e] hover:bg-white/50"
              }`}
            >
              {viewConfig[view].label}
            </button>
          ))}
        </div>

        {/* MENÚ MÓVIL */}
        <div className="flex sm:hidden flex-col items-end gap-2">

          {mobileMenuOpen && (
            <div className="flex flex-col items-stretch gap-1.5 rounded-2xl border border-white/60 bg-white/85 p-2 shadow-2xl backdrop-blur-2xl">
              {(["plano1", "plano2", "plano3", "3d"] as MapView[]).map((view) => (
                <button
                  key={view}
                  onClick={() => {
                    changeView(view);
                    setMobileMenuOpen(false);
                  }}
                  className={`min-w-[145px] rounded-xl border px-4 py-3 text-left text-[10px] font-semibold tracking-wider transition-all ${
                    viewMode === view
                      ? "border-white bg-white text-[#263b35] shadow-md"
                      : "border-black/10 bg-white/40 text-[#26332e]"
                  }`}
                >
                  {viewConfig[view].label}
                </button>
              ))}
            </div>
          )}

          <button
            onClick={() => setMobileMenuOpen((open) => !open)}
            className="flex items-center gap-3 rounded-xl border border-white/60 bg-white/80 px-4 py-3 text-[10px] font-bold tracking-wider text-[#26332e] shadow-xl backdrop-blur-2xl"
            aria-expanded={mobileMenuOpen}
            aria-label="Ampliar o reducir menú de vistas"
          >
            {viewConfig[viewMode].label}
            <span>{mobileMenuOpen ? "▼" : "▲"}</span>
          </button>

        </div>

        <div className="rounded-lg border border-white/30 bg-white/15 px-3 py-1.5 text-[9px] tracking-[0.18em] text-[#26332e] backdrop-blur-xl">
          DATOS DE DEMOSTRACIÓN
        </div>

      </div>

      {intro && (
        <div ref={introRef} className="intro-screen fixed inset-0 z-[100] flex items-center justify-center">
          <div className="intro-glow" />
          <div className="relative flex flex-col items-center">
            <motion.img
              src="/images/logo.png"
              alt="Reserva de Saint-Germain"
              onLoad={() => setLogoLoaded(true)}
              onError={() => setLogoLoaded(true)}
              initial={{ opacity: 0, scale: 0.82, y: 18 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              transition={{ duration: 1.1, ease: [0.2, 0.8, 0.2, 1] }}
              className="h-44 w-44 rounded-full object-contain sm:h-56 sm:w-56"
            />
            <p className="mt-7 text-[10px] font-semibold tracking-[0.35em] text-[#6b5633]">
              RESERVA DE SAINT-GERMAIN
            </p>
            <div className="mt-5 w-56 sm:w-72">
              <div className="h-[3px] w-full overflow-hidden rounded-full bg-[#b99a5b]/25">
                <motion.div
                  className="h-full rounded-full bg-gradient-to-r from-[#9c793e] via-[#d6b66f] to-[#8b6c36]"
                  initial={{ width: "8%" }}
                  animate={{ width: `${displayedProgress}%` }}
                  transition={{ duration: 0.25, ease: "easeOut" }}
                />
              </div>

              <div className="mt-2 flex items-center justify-between">
                <span className="text-[9px] tracking-[0.16em] text-[#806b49]">
                  {displayedProgress === 100 ? "EXPERIENCIA LISTA" : "CARGANDO EXPERIENCIA"}
                </span>
                <span className="text-[10px] font-semibold tabular-nums text-[#6b5633]">
                  {displayedProgress}%
                </span>
              </div>
            </div>
            <p className="mt-3 text-[8px] font-medium tracking-[0.24em] text-[#806b49]/35">
              CARGANDO EXPERIENCIA...
            </p>
          </div>
        </div>
      )}
    </main>
  );
}
