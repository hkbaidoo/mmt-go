"use client";

import { useEffect, useMemo, useRef } from "react";
import { networks, type NetworkId } from "@/data/networks";
import { pointAlong } from "@/lib/geometry";
import { routeById, routesInNetwork } from "@/lib/routes";
import { arrivalAt, tracking, useVehicle } from "@/services/tracking";
import { roadsSvg } from "./roads";

const VW = 400;
const VH = 820;

/** Lightweight SVG map for the phone mockup. The view follows the tracked bus. */
export function PhoneMap({ network = "adenta", routeId = "M1", stop = "Adenta Barrier" }: { network?: NetworkId; routeId?: string; stop?: string }) {
  const svg = useRef<SVGSVGElement>(null);
  const bus = useRef<SVGGElement>(null);
  const roads = useRef<SVGGElement>(null);
  const route = routeById(routeId)!;
  const vehicle = useVehicle(routeId, 1000);
  const arrival = vehicle ? arrivalAt(route, vehicle, stop) : null;
  const net = networks[network];
  const lines = useMemo(() => routesInNetwork(network), [network]);
  const stopAt = net.stops.find((s) => s.name === stop)?.at ?? [0, 0];

  // Roads are generated with floating-point maths, so render them on the client only.
  useEffect(() => {
    if (roads.current) roads.current.innerHTML = roadsSvg(network);
  }, [network]);

  useEffect(() => {
    let cx = 0;
    let cy = 0;
    let first = true;
    return tracking.subscribe(routeId, (v) => {
      const { point } = pointAlong(route.line, v.distance);
      const tx = point[0];
      const ty = point[1] + 90;
      cx = first ? tx : cx + (tx - cx) * 0.08;
      cy = first ? ty : cy + (ty - cy) * 0.08;
      first = false;
      svg.current?.setAttribute("viewBox", `${(cx - VW / 2).toFixed(1)} ${(cy - VH / 2).toFixed(1)} ${VW} ${VH}`);
      bus.current?.setAttribute("transform", `translate(${point[0].toFixed(1)} ${point[1].toFixed(1)})`);
    });
  }, [routeId, route]);

  return (
    <div className="relative h-full w-full overflow-hidden bg-map">
      <svg ref={svg} viewBox={`0 0 ${VW} ${VH}`} className="absolute inset-0 h-full w-full" preserveAspectRatio="xMidYMid slice" aria-hidden>
        <g ref={roads} />
        {lines.map((r) => (
          <g key={r.id} fill="none" strokeLinejoin="round" strokeLinecap="round">
            <polyline points={r.line.points.map((p) => p.join(",")).join(" ")} stroke="#fff" strokeWidth={20} />
            <polyline points={r.line.points.map((p) => p.join(",")).join(" ")} stroke={r.color} strokeWidth={11} />
          </g>
        ))}
        {net.stops.map((s) => (
          <g key={s.name} transform={`translate(${s.at[0]} ${s.at[1]})`}>
            <circle r={9} fill="#fff" stroke={net.color} strokeWidth={4} />
            <text
              y={s.label === "top" ? -22 : s.label === "bottom" ? 36 : 7}
              x={s.label === "left" ? -20 : s.label === "right" ? 20 : 0}
              textAnchor={s.label === "left" ? "end" : s.label === "right" ? "start" : "middle"}
              fontSize={24}
              fontWeight={650}
              fill="#15182f"
              stroke="#eef1f3"
              strokeWidth={6}
              paintOrder="stroke"
            >
              {s.name}
            </text>
          </g>
        ))}
        <g transform={`translate(${stopAt[0]} ${stopAt[1]})`}>
          <circle r={22} fill="#1E234C" opacity={0.14} />
          <circle r={14} fill="#fff" />
          <circle r={8} fill="#1E234C" />
        </g>
        <g ref={bus}>
          <circle r={30} fill="#F15A24" opacity={0.18}>
            <animate attributeName="r" values="20;36;20" dur="2s" repeatCount="indefinite" />
          </circle>
          <circle r={19} fill="#F15A24" stroke="#fff" strokeWidth={5} />
          <rect x={-8} y={-9} width={16} height={17} rx={4} fill="#fff" />
          <rect x={-5.5} y={-5.5} width={11} height={5.5} rx={1} fill="#F15A24" />
        </g>
      </svg>
      <div className="absolute inset-x-3 bottom-4 rounded-2xl bg-white px-4 py-3 text-left shadow-[0_8px_20px_-6px_rgb(18_21_49/0.35)]">
        <p className="text-[11px] font-medium text-metro">MMT {route.id} · {stop}</p>
        <p className="text-[17px] leading-tight font-bold tracking-[-0.03em] text-navy">
          {arrival ? (arrival.arriving ? "Arriving now" : `${arrival.minutes} min away`) : "Locating bus…"}
        </p>
        <p className="mt-0.5 text-[11px] font-semibold text-orange">Open full map ↗</p>
      </div>
    </div>
  );
}
