import React, { useMemo, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Droplets,
  Flame,
  ArrowRight,
  Ruler,
  ShieldCheck,
  Check,
  Wrench,
  ChevronRight,
} from 'lucide-react';
import {
  FLOOR_PLANS,
  FloorStation,
  localize,
  StationSymbol,
  ZONE_META,
  ZoneCategory,
} from '../lib/floorPlanData';
import type { SolutionTier } from '../lib/validation';
import { useLanguage } from '../context/LanguageContext';
import { useFirebase } from '../context/FirebaseContext';

type LayerKey = 'water' | 'gas' | 'flow' | 'dims';

const ZONE_ORDER: ZoneCategory[] = [
  'cooking',
  'cold_prep',
  'sanitation',
  'dispatch',
  'safety_utility',
];

function StationGraphic({ symbol, w, h, color }: { symbol: StationSymbol; w: number; h: number; color: string }) {
  const cx = w / 2;
  const cy = h / 2;

  switch (symbol) {
    case 'range': {
      const cols = [w * 0.24, w * 0.5, w * 0.76];
      const rows = [h * 0.34, h * 0.68];
      return (
        <g stroke={color} strokeWidth={1.25} fill="none" opacity={0.85}>
          {rows.map((ry, rIdx) =>
            cols.map((rx, cIdx) => (
              <circle key={`${rIdx}-${cIdx}`} cx={rx} cy={ry} r={Math.min(w, h) * 0.12} />
            ))
          )}
        </g>
      );
    }
    case 'griddle':
      return (
        <g stroke={color} strokeWidth={1.2} opacity={0.75}>
          <rect x={8} y={8} width={w - 16} height={h - 20} rx={2} fill="none" />
          <line x1={12} y1={16} x2={w - 12} y2={16} />
          <line x1={12} y1={24} x2={w - 12} y2={24} />
          <line x1={12} y1={32} x2={w - 12} y2={32} />
          <line x1={8} y1={h - 8} x2={w - 8} y2={h - 8} strokeDasharray="3 2" />
        </g>
      );
    case 'fryer':
      return (
        <g stroke={color} strokeWidth={1.2} fill="none" opacity={0.85}>
          <rect x={10} y={10} width={w / 2 - 14} height={h - 24} rx={2} />
          <rect x={w / 2 + 4} y={10} width={w / 2 - 14} height={h - 24} rx={2} />
          <line x1={w * 0.25} y1={h - 14} x2={w * 0.25} y2={h - 5} strokeWidth={2} />
          <line x1={w * 0.75} y1={h - 14} x2={w * 0.75} y2={h - 5} strokeWidth={2} />
        </g>
      );
    case 'oven':
      return (
        <g stroke={color} strokeWidth={1.2} fill="none" opacity={0.85}>
          <rect x={8} y={8} width={w - 16} height={h - 16} rx={3} />
          <line x1={w * 0.72} y1={8} x2={w * 0.72} y2={h - 8} />
          <circle cx={w * 0.84} cy={h * 0.34} r={3.5} />
          <circle cx={w * 0.84} cy={h * 0.62} r={3.5} />
        </g>
      );
    case 'hood':
      return null;
    case 'sink3': {
      const gap = 6;
      const bw = (w - gap * 4) / 3;
      const bh = h - 22;
      return (
        <g stroke={color} strokeWidth={1.25} fill="#ffffff" opacity={0.95}>
          {[0, 1, 2].map((idx) => {
            const bx = gap + idx * (bw + gap);
            return (
              <g key={idx}>
                <rect x={bx} y={10} width={bw} height={bh} rx={4} />
                <circle cx={bx + bw / 2} cy={10 + bh / 2} r={3} fill={color} stroke="none" />
              </g>
            );
          })}
          <circle cx={cx} cy={h - 6} r={2.5} fill={color} stroke="none" />
        </g>
      );
    }
    case 'handwash':
      return (
        <g stroke={color} strokeWidth={1.3} fill="#ffffff">
          <ellipse cx={cx} cy={cy + 2} rx={Math.min(w, h) * 0.32} ry={Math.min(w, h) * 0.28} />
          <circle cx={cx} cy={cy + 4} r={2.6} fill={color} stroke="none" />
          <line x1={cx} y1={6} x2={cx} y2={cy - 4} strokeWidth={2} />
        </g>
      );
    case 'grease':
      return (
        <g stroke={color} strokeWidth={1.2} fill="none" opacity={0.9}>
          <rect x={8} y={8} width={w - 16} height={h - 16} rx={3} />
          <line x1={w * 0.38} y1={8} x2={w * 0.38} y2={h - 14} />
          <line x1={w * 0.64} y1={14} x2={w * 0.64} y2={h - 8} />
        </g>
      );
    case 'dishwasher':
      return (
        <g stroke={color} strokeWidth={1.25} fill="#ffffff">
          <rect x={7} y={9} width={w - 14} height={h - 18} rx={4} />
          <circle cx={cx} cy={cy} r={Math.min(w, h) * 0.22} fill="none" />
          <line x1={cx - 8} y1={cy} x2={cx + 8} y2={cy} />
          <line x1={cx} y1={cy - 8} x2={cx} y2={cy + 8} />
        </g>
      );
    case 'drain':
      return (
        <g stroke={color} strokeWidth={1.2} fill="#ffffff">
          <rect x={3} y={3} width={w - 6} height={h - 6} rx={3} />
          <line x1={6} y1={cy - 4} x2={w - 6} y2={cy - 4} />
          <line x1={6} y1={cy} x2={w - 6} y2={cy} />
          <line x1={6} y1={cy + 4} x2={w - 6} y2={cy + 4} />
        </g>
      );
    case 'waste':
      return (
        <g stroke={color} strokeWidth={1.2} fill="#ffffff">
          <rect x={6} y={7} width={w - 12} height={h / 2 - 10} rx={3} />
          <rect x={6} y={h / 2 + 3} width={w - 12} height={h / 2 - 10} rx={3} />
        </g>
      );
    case 'chemical':
      return (
        <g stroke={color} strokeWidth={1.25} fill="none">
          <rect x={8} y={8} width={w - 16} height={h - 16} rx={3} />
          <line x1={cx - 7} y1={cy} x2={cx + 7} y2={cy} />
          <line x1={cx} y1={cy - 7} x2={cx} y2={cy + 7} />
        </g>
      );
    case 'fire':
      return (
        <g>
          <circle cx={cx} cy={cy} r={Math.min(w, h) * 0.34} fill="#e23b4a" opacity={0.14} />
          <circle cx={cx} cy={cy} r={Math.min(w, h) * 0.24} fill="none" stroke="#e23b4a" strokeWidth={1.6} />
          <line x1={cx} y1={cy - 4} x2={cx} y2={cy + 4} stroke="#e23b4a" strokeWidth={2} />
        </g>
      );
    case 'walkin':
      return (
        <g stroke={color} strokeWidth={1.2} fill="none" opacity={0.75}>
          <rect x={8} y={8} width={w - 16} height={h - 16} rx={3} strokeWidth={2} />
          <line x1={16} y1={22} x2={w - 16} y2={22} strokeDasharray="4 3" />
          <line x1={16} y1={h - 22} x2={w - 16} y2={h - 22} strokeDasharray="4 3" />
          <line x1={cx} y1={14} x2={cx} y2={h - 14} opacity={0.25} />
        </g>
      );
    case 'fridge':
      return (
        <g stroke={color} strokeWidth={1.2} fill="none" opacity={0.8}>
          <rect x={8} y={8} width={w - 16} height={h - 16} rx={3} />
          <line x1={12} y1={h - 12} x2={w - 12} y2={h - 12} strokeWidth={2.5} />
        </g>
      );
    case 'prep':
      return (
        <g stroke={color} strokeWidth={1} fill="none" opacity={0.45}>
          <line x1={8} y1={8} x2={w - 8} y2={8} strokeWidth={2} />
          <line x1={8} y1={cy} x2={w - 8} y2={cy} strokeDasharray="5 4" />
        </g>
      );
    case 'dispatch':
      return (
        <g stroke={color} strokeWidth={1.25} fill="none" opacity={0.8}>
          <line x1={w - 8} y1={12} x2={w - 8} y2={h - 12} strokeWidth={2.5} />
          <line x1={12} y1={h * 0.35} x2={w - 12} y2={h * 0.35} strokeDasharray="3 3" />
          <line x1={12} y1={h * 0.65} x2={w - 12} y2={h * 0.65} strokeDasharray="3 3" />
        </g>
      );
    case 'shelves':
    case 'dry_storage':
      return (
        <g stroke={color} strokeWidth={1.1} fill="none" opacity={0.65}>
          <line x1={8} y1={h * 0.28} x2={w - 8} y2={h * 0.28} />
          <line x1={8} y1={h * 0.5} x2={w - 8} y2={h * 0.5} />
          <line x1={8} y1={h * 0.72} x2={w - 8} y2={h * 0.72} />
        </g>
      );
    default:
      return null;
  }
}

export default function FloorPlanPreview() {
  const { language, t } = useLanguage();
  const { openInquiryModal } = useFirebase();

  const [activeTier, setActiveTier] = useState<SolutionTier>('startup');
  const [zoneFilter, setZoneFilter] = useState<'all' | ZoneCategory>('all');
  const [selectedStationId, setSelectedStationId] = useState<string>('st-sink3');
  const [layers, setLayers] = useState<Record<LayerKey, boolean>>({
    water: true,
    gas: true,
    flow: false,
    dims: true,
  });

  const plan = useMemo(
    () => FLOOR_PLANS.find((p) => p.tier === activeTier) ?? FLOOR_PLANS[0],
    [activeTier]
  );

  // Order stations so canopy hoods sit behind individual cooking equipment
  const orderedStations = useMemo(() => {
    const hoods = plan.stations.filter((s) => s.symbol === 'hood');
    const rest = plan.stations.filter((s) => s.symbol !== 'hood');
    return [...hoods, ...rest];
  }, [plan]);

  const selectedStation: FloorStation = useMemo(() => {
    const match = plan.stations.find((s) => s.id === selectedStationId);
    if (match) return match;
    return (
      plan.stations.find((s) => s.category === 'sanitation') ?? plan.stations[0]
    );
  }, [plan, selectedStationId]);

  const sanitationStations = useMemo(
    () => plan.stations.filter((s) => s.category === 'sanitation'),
    [plan]
  );

  const handleSelectTier = (tier: SolutionTier) => {
    setActiveTier(tier);
    setZoneFilter('all');
    const nextPlan = FLOOR_PLANS.find((p) => p.tier === tier);
    const defaultSanitation =
      nextPlan?.stations.find((s) => s.symbol === 'sink3') ?? nextPlan?.stations[0];
    if (defaultSanitation) {
      setSelectedStationId(defaultSanitation.id);
    }
  };

  const toggleLayer = (key: LayerKey) => {
    setLayers((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const zoneMeta = ZONE_META[selectedStation.category];

  return (
    <section id="floor-plan" className="py-[120px] bg-white border-t border-rui-grey-20">
      <div className="max-w-7xl mx-auto px-6 lg:px-8">
        {/* Header Row */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-10 mb-14">
          <div className="max-w-2xl">
            <h2 className="section-heading text-revolut-dark mb-5">
              {t.floorPlan.headingLine1} <br /> {t.floorPlan.headingLine2}
            </h2>
            <p className="text-[1.06rem] text-[#505a63] leading-relaxed">
              {t.floorPlan.subtitle}
            </p>
          </div>

          {/* Tier Switcher */}
          <div className="flex flex-wrap gap-2">
            {FLOOR_PLANS.map((item) => {
              const active = item.tier === activeTier;
              return (
                <button
                  key={item.tier}
                  type="button"
                  onClick={() => handleSelectTier(item.tier)}
                  className={`inline-flex items-center justify-center rounded-full px-5 py-2.5 text-sm font-medium whitespace-nowrap transition-all duration-150 ${
                    active
                      ? 'bg-revolut-dark text-white'
                      : 'bg-surface-light text-revolut-dark hover:opacity-80'
                  }`}
                >
                  {localize(item.label, language)} · {item.areaSqm} m²
                </button>
              );
            })}
          </div>
        </div>

        {/* Summary Metrics Strip */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-10 pb-8 border-b border-rui-grey-20">
          <div>
            <p className="text-xs text-[#8d969e] mb-1">{t.floorPlan.areaLabel}</p>
            <p className="text-2xl font-medium tracking-tight text-revolut-dark tabular-nums">
              {plan.areaSqm} m²
            </p>
          </div>
          <div>
            <p className="text-xs text-[#8d969e] mb-1">{t.floorPlan.dimensionsLabel}</p>
            <p className="text-2xl font-medium tracking-tight text-revolut-dark tabular-nums">
              {plan.widthMeters} × {plan.depthMeters}
            </p>
          </div>
          <div>
            <p className="text-xs text-[#8d969e] mb-1">{t.floorPlan.staffLabel}</p>
            <p className="text-2xl font-medium tracking-tight text-revolut-dark tabular-nums">
              {plan.recommendedStaff}
            </p>
          </div>
          <div>
            <p className="text-xs text-[#8d969e] mb-1">{t.floorPlan.capacityLabel}</p>
            <p className="text-2xl font-medium tracking-tight text-revolut-dark tabular-nums">
              {plan.dailyCapacity}{' '}
              <span className="text-xs font-normal text-[#8d969e]">
                {t.floorPlan.ordersPerDay}
              </span>
            </p>
          </div>
        </div>

        {/* Zone Filter + Layer Toggles */}
        <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-4 mb-8">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setZoneFilter('all')}
              className={`rounded-full px-4 py-2 text-xs font-medium whitespace-nowrap transition-colors ${
                zoneFilter === 'all'
                  ? 'bg-revolut-dark text-white'
                  : 'bg-surface-light text-revolut-dark hover:opacity-80'
              }`}
            >
              {t.floorPlan.allZones}
            </button>
            {ZONE_ORDER.map((zone) => {
              const meta = ZONE_META[zone];
              const active = zoneFilter === zone;
              return (
                <button
                  key={zone}
                  type="button"
                  onClick={() => setZoneFilter(zone)}
                  className={`inline-flex items-center gap-2 rounded-full px-4 py-2 text-xs font-medium whitespace-nowrap transition-colors ${
                    active
                      ? 'bg-revolut-dark text-white'
                      : 'bg-surface-light text-revolut-dark hover:opacity-80'
                  }`}
                >
                  <span
                    className="w-2.5 h-2.5 rounded-full shrink-0"
                    style={{ backgroundColor: meta.color }}
                  />
                  {localize(meta.label, language)}
                </button>
              );
            })}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs text-[#8d969e] mr-1">{t.floorPlan.layersLabel}:</span>
            {(
              [
                { key: 'water', label: t.floorPlan.layerWater, icon: Droplets, activeColor: '#00a87e' },
                { key: 'gas', label: t.floorPlan.layerGas, icon: Flame, activeColor: '#494fdf' },
                { key: 'flow', label: t.floorPlan.layerFlow, icon: ArrowRight, activeColor: '#ec7e00' },
                { key: 'dims', label: t.floorPlan.layerDims, icon: Ruler, activeColor: '#191c1f' },
              ] as const
            ).map(({ key, label, icon: Icon, activeColor }) => {
              const enabled = layers[key];
              return (
                <button
                  key={key}
                  type="button"
                  onClick={() => toggleLayer(key)}
                  className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-2 text-xs font-medium whitespace-nowrap border transition-colors ${
                    enabled
                      ? 'border-revolut-dark bg-white text-revolut-dark'
                      : 'border-rui-grey-20 bg-white text-[#8d969e] hover:text-revolut-dark'
                  }`}
                >
                  <Icon
                    size={13}
                    style={{ color: enabled ? activeColor : '#8d969e' }}
                  />
                  {label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Interactive Blueprint + Inspector */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
          {/* Blueprint Canvas */}
          <div className="lg:col-span-8 bg-surface-light rounded-[24px] border border-rui-grey-20 p-4 sm:p-6 flex flex-col justify-between">
            <div className="flex items-center justify-between gap-2 text-xs text-[#505a63] mb-3 px-1">
              <span>{localize(plan.summary, language)}</span>
              <span className="shrink-0 font-medium text-revolut-dark tabular-nums">
                {localize(plan.label, language)} · {plan.stations.length}
              </span>
            </div>

            <div className="w-full overflow-x-auto">
              <svg
                viewBox={`0 0 ${plan.viewBoxW} ${plan.viewBoxH}`}
                className="w-full h-auto min-w-[520px] select-none"
                role="img"
                aria-label={`${localize(plan.label, language)} floor plan`}
              >
                <defs>
                  <pattern
                    id={`grid-${plan.tier}`}
                    width="24"
                    height="24"
                    patternUnits="userSpaceOnUse"
                  >
                    <path
                      d="M 24 0 L 0 0 0 24"
                      fill="none"
                      stroke="#e5e7eb"
                      strokeWidth="0.7"
                    />
                  </pattern>
                  <marker
                    id={`arrow-flow-${plan.tier}`}
                    viewBox="0 0 10 10"
                    refX="7"
                    refY="5"
                    markerWidth="6"
                    markerHeight="6"
                    orient="auto-start-reverse"
                  >
                    <path d="M 0 1 L 8 5 L 0 9 z" fill="#ec7e00" />
                  </marker>
                </defs>

                {/* Floor slab */}
                <rect
                  x={plan.room.x}
                  y={plan.room.y}
                  width={plan.room.w}
                  height={plan.room.h}
                  fill="#ffffff"
                />
                <rect
                  x={plan.room.x}
                  y={plan.room.y}
                  width={plan.room.w}
                  height={plan.room.h}
                  fill={`url(#grid-${plan.tier})`}
                />

                {/* Exterior Architectural Walls */}
                <rect
                  x={plan.room.x}
                  y={plan.room.y}
                  width={plan.room.w}
                  height={plan.room.h}
                  fill="none"
                  stroke="#191c1f"
                  strokeWidth={6}
                />

                {/* Internal Partition Walls */}
                {plan.partitionLines?.map((line, idx) => (
                  <line
                    key={idx}
                    x1={line.x1}
                    y1={line.y1}
                    x2={line.x2}
                    y2={line.y2}
                    stroke="#191c1f"
                    strokeWidth={3.5}
                    strokeLinecap="round"
                  />
                ))}

                {/* Staff Entry Door Swing */}
                <g>
                  <line
                    x1={plan.entryDoor.x}
                    y1={plan.entryDoor.y}
                    x2={plan.entryDoor.x}
                    y2={plan.entryDoor.y + plan.entryDoor.size}
                    stroke="#ffffff"
                    strokeWidth={7}
                  />
                  <line
                    x1={plan.entryDoor.x}
                    y1={plan.entryDoor.y}
                    x2={plan.entryDoor.x + plan.entryDoor.size * 0.72}
                    y2={plan.entryDoor.y + plan.entryDoor.size * 0.42}
                    stroke="#191c1f"
                    strokeWidth={2}
                  />
                  <path
                    d={`M ${plan.entryDoor.x + plan.entryDoor.size * 0.72} ${plan.entryDoor.y + plan.entryDoor.size * 0.42} A ${plan.entryDoor.size * 0.85} ${plan.entryDoor.size * 0.85} 0 0 1 ${plan.entryDoor.x} ${plan.entryDoor.y + plan.entryDoor.size}`}
                    fill="none"
                    stroke="#8d969e"
                    strokeWidth={1.2}
                    strokeDasharray="3 3"
                  />
                  <text
                    x={plan.entryDoor.x - 10}
                    y={plan.entryDoor.y + plan.entryDoor.size / 2}
                    textAnchor="end"
                    fontSize="10"
                    fill="#505a63"
                    transform={`rotate(-90 ${plan.entryDoor.x - 12} ${plan.entryDoor.y + plan.entryDoor.size / 2})`}
                  >
                    {t.floorPlan.entryLabel}
                  </text>
                </g>

                {/* Courier Dispatch Pass-Through Window */}
                <g>
                  <line
                    x1={plan.dispatchOpening.x}
                    y1={plan.dispatchOpening.y}
                    x2={plan.dispatchOpening.x}
                    y2={plan.dispatchOpening.y + plan.dispatchOpening.length}
                    stroke="#ec7e00"
                    strokeWidth={6}
                  />
                  <text
                    x={plan.dispatchOpening.x + 18}
                    y={plan.dispatchOpening.y + plan.dispatchOpening.length / 2}
                    textAnchor="middle"
                    fontSize="10"
                    fontWeight={600}
                    fill="#ec7e00"
                    transform={`rotate(90 ${plan.dispatchOpening.x + 18} ${plan.dispatchOpening.y + plan.dispatchOpening.length / 2})`}
                  >
                    {t.floorPlan.dispatchLabel}
                  </text>
                </g>

                {/* Utility Layers */}
                {layers.water &&
                  plan.utilities
                    .filter((u) => u.kind === 'water')
                    .map((path) => (
                      <path
                        key={path.id}
                        d={path.d}
                        fill="none"
                        stroke="#00a87e"
                        strokeWidth={2.2}
                        strokeDasharray="6 4"
                        opacity={0.75}
                      />
                    ))}

                {layers.gas &&
                  plan.utilities
                    .filter((u) => u.kind === 'gas')
                    .map((path) => (
                      <path
                        key={path.id}
                        d={path.d}
                        fill="none"
                        stroke="#494fdf"
                        strokeWidth={2.2}
                        strokeDasharray="4 3"
                        opacity={0.75}
                      />
                    ))}

                {/* Stations */}
                {orderedStations.map((station) => {
                  const meta = ZONE_META[station.category];
                  const isSelected = station.id === selectedStation.id;
                  const dimmed =
                    zoneFilter !== 'all' && station.category !== zoneFilter;
                  const isHood = station.symbol === 'hood';

                  return (
                    <g
                      key={station.id}
                      role="button"
                      tabIndex={0}
                      aria-label={`${station.code}: ${localize(station.name, language)}`}
                      onClick={() => setSelectedStationId(station.id)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault();
                          setSelectedStationId(station.id);
                        }
                      }}
                      className="cursor-pointer focus:outline-none"
                      style={{
                        opacity: dimmed ? 0.22 : 1,
                        transition: 'opacity 180ms ease',
                      }}
                    >
                      <rect
                        x={station.x}
                        y={station.y}
                        width={station.w}
                        height={station.h}
                        rx={isHood ? 6 : 5}
                        fill={isHood ? 'rgba(73, 79, 223, 0.05)' : meta.fill}
                        stroke={isSelected ? '#191c1f' : meta.stroke}
                        strokeWidth={isSelected ? 2.5 : isHood ? 1.5 : 1.3}
                        strokeDasharray={isHood ? '6 4' : undefined}
                      />

                      <g transform={`translate(${station.x}, ${station.y})`}>
                        <StationGraphic
                          symbol={station.symbol}
                          w={station.w}
                          h={station.h}
                          color={meta.color}
                        />
                      </g>

                      {/* Code label */}
                      <text
                        x={isHood ? station.x + station.w - 14 : station.x + station.w / 2}
                        y={
                          isHood
                            ? station.y + station.h - 5
                            : station.y + (station.h < 42 ? station.h - 3 : station.h - 6)
                        }
                        textAnchor={isHood ? 'end' : 'middle'}
                        fontSize={station.h < 34 ? '8' : '9.5'}
                        fontWeight={600}
                        fill={isSelected ? '#191c1f' : meta.color}
                      >
                        {station.code}
                      </text>
                    </g>
                  );
                })}

                {/* Order Flow Overlay (on top for clarity) */}
                {layers.flow &&
                  plan.utilities
                    .filter((u) => u.kind === 'flow')
                    .map((path) => (
                      <path
                        key={path.id}
                        d={path.d}
                        fill="none"
                        stroke="#ec7e00"
                        strokeWidth={2.5}
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        markerEnd={`url(#arrow-flow-${plan.tier})`}
                        opacity={0.9}
                      />
                    ))}

                {/* Architectural Dimension Lines */}
                {layers.dims && (
                  <g stroke="#8d969e" strokeWidth={1} fill="#505a63">
                    {/* Top width */}
                    <line
                      x1={plan.room.x}
                      y1={28}
                      x2={plan.room.x + plan.room.w}
                      y2={28}
                    />
                    <line x1={plan.room.x} y1={22} x2={plan.room.x} y2={34} />
                    <line
                      x1={plan.room.x + plan.room.w}
                      y1={22}
                      x2={plan.room.x + plan.room.w}
                      y2={34}
                    />
                    <text
                      x={plan.room.x + plan.room.w / 2}
                      y={21}
                      textAnchor="middle"
                      fontSize="11"
                      fontWeight={500}
                      stroke="none"
                    >
                      {plan.widthMeters}
                    </text>

                    {/* Right depth or bottom */}
                    <line
                      x1={plan.room.x}
                      y1={plan.room.y + plan.room.h + 26}
                      x2={plan.room.x + plan.room.w}
                      y2={plan.room.y + plan.room.h + 26}
                    />
                    <text
                      x={plan.room.x + plan.room.w / 2}
                      y={plan.room.y + plan.room.h + 44}
                      textAnchor="middle"
                      fontSize="10"
                      stroke="none"
                      fill="#8d969e"
                    >
                      {t.floorPlan.inspectorHint}
                    </text>

                    {/* Left depth */}
                    <line
                      x1={24}
                      y1={plan.room.y}
                      x2={24}
                      y2={plan.room.y + plan.room.h}
                    />
                    <line x1={18} y1={plan.room.y} x2={30} y2={plan.room.y} />
                    <line
                      x1={18}
                      y1={plan.room.y + plan.room.h}
                      x2={30}
                      y2={plan.room.y + plan.room.h}
                    />
                    <text
                      x={16}
                      y={plan.room.y + plan.room.h / 2}
                      textAnchor="middle"
                      fontSize="11"
                      fontWeight={500}
                      stroke="none"
                      transform={`rotate(-90 16 ${plan.room.y + plan.room.h / 2})`}
                    >
                      {plan.depthMeters}
                    </text>
                  </g>
                )}
              </svg>
            </div>

            {/* Quiet inline legend */}
            <div className="flex flex-wrap items-center gap-x-5 gap-y-2 pt-4 mt-2 border-t border-rui-grey-20 text-xs text-[#505a63]">
              {layers.water && (
                <span className="inline-flex items-center gap-2">
                  <span className="w-5 border-t-2 border-dashed border-rui-teal" />
                  {t.floorPlan.layerWater}
                </span>
              )}
              {layers.gas && (
                <span className="inline-flex items-center gap-2">
                  <span className="w-5 border-t-2 border-dashed border-revolut-blue" />
                  {t.floorPlan.layerGas}
                </span>
              )}
              {layers.flow && (
                <span className="inline-flex items-center gap-2">
                  <span className="w-5 border-t-2 border-[#ec7e00]" />
                  {t.floorPlan.layerFlow}
                </span>
              )}
              <span className="ml-auto text-[#8d969e]">
                {plan.areaSqm} m² · {plan.widthMeters} × {plan.depthMeters}
              </span>
            </div>
          </div>

          {/* Right Station Inspector */}
          <div className="lg:col-span-4 flex flex-col gap-5">
            <AnimatePresence mode="wait">
              <motion.div
                key={selectedStation.id}
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -4 }}
                transition={{ duration: 0.16 }}
                className="bg-surface-light rounded-[24px] border border-rui-grey-20 p-6 flex-1 flex flex-col justify-between"
              >
                <div className="space-y-5">
                  <div className="flex items-center justify-between gap-2 text-xs text-[#505a63]">
                    <span className="font-semibold" style={{ color: zoneMeta.color }}>
                      {localize(zoneMeta.label, language)}
                    </span>
                    <span className="font-mono text-[#8d969e]">
                      {selectedStation.code}
                    </span>
                  </div>

                  <div>
                    <h3 className="text-2xl font-medium tracking-tight text-revolut-dark mb-3 leading-snug">
                      {localize(selectedStation.name, language)}
                    </h3>
                    <p className="text-sm text-[#505a63] leading-relaxed">
                      {localize(selectedStation.description, language)}
                    </p>
                  </div>

                  <div className="space-y-3 pt-4 border-t border-rui-grey-20 text-sm">
                    <div className="flex items-center justify-between gap-3">
                      <span className="text-[#8d969e]">{t.floorPlan.dimensionsLabel}</span>
                      <span className="font-medium text-revolut-dark tabular-nums">
                        {selectedStation.dimensions}
                      </span>
                    </div>
                    <div className="flex items-start justify-between gap-3">
                      <span className="text-[#8d969e] shrink-0">{t.floorPlan.utilitiesLabel}</span>
                      <span className="font-medium text-revolut-dark text-right">
                        {selectedStation.utilities}
                      </span>
                    </div>
                    <div className="flex items-center justify-between gap-3 pt-1">
                      <span className="inline-flex items-center gap-1.5 font-medium text-revolut-dark">
                        {selectedStation.included ? (
                          <>
                            <Check size={14} className="text-rui-teal shrink-0" />
                            <span>{t.floorPlan.includedLabel}</span>
                          </>
                        ) : (
                          <>
                            <Wrench size={14} className="text-[#505a63] shrink-0" />
                            <span>{t.floorPlan.bringOwnLabel}</span>
                          </>
                        )}
                      </span>
                    </div>
                  </div>

                  <div className="pt-4 border-t border-rui-grey-20 space-y-1.5">
                    <p className="text-xs font-semibold text-revolut-dark">
                      {t.floorPlan.complianceLabel}
                    </p>
                    <div className="flex items-start gap-2.5 text-xs text-[#505a63] leading-relaxed">
                      <ShieldCheck size={15} className="text-rui-teal shrink-0 mt-0.5" />
                      <span>{localize(selectedStation.compliance, language)}</span>
                    </div>
                  </div>
                </div>

                <div className="pt-6 mt-6 border-t border-rui-grey-20">
                  <button
                    type="button"
                    onClick={() => openInquiryModal({ solutionTier: activeTier })}
                    className="btn-pill-dark w-full text-sm gap-2"
                  >
                    <span>{t.floorPlan.reserveCta}</span>
                    <ChevronRight size={16} />
                  </button>
                </div>
              </motion.div>
            </AnimatePresence>

            {/* Quick Sanitation Station List */}
            <div className="bg-white rounded-[20px] border border-rui-grey-20 p-5">
              <p className="text-xs font-semibold text-rui-teal mb-3">
                {t.floorPlan.sanitationStationsTitle} ({sanitationStations.length})
              </p>
              <div className="divide-y divide-rui-grey-20">
                {sanitationStations.map((st) => {
                  const active = st.id === selectedStation.id;
                  return (
                    <button
                      key={st.id}
                      type="button"
                      onClick={() => {
                        setZoneFilter('all');
                        setSelectedStationId(st.id);
                      }}
                      className={`w-full py-2.5 flex items-center justify-between gap-2 text-left text-xs transition-colors ${
                        active
                          ? 'text-revolut-dark font-semibold'
                          : 'text-[#505a63] hover:text-revolut-dark'
                      }`}
                    >
                      <span className="truncate">
                        {st.code} · {localize(st.name, language)}
                      </span>
                      <span className="text-[#8d969e] tabular-nums shrink-0">
                        {st.dimensions}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
