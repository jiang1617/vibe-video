import {
  geoDistance,
  geoGraticule10,
  geoInterpolate,
  geoOrthographic,
  geoPath,
} from 'd3-geo';
import { feature, mesh } from 'topojson-client';
import worldAtlas from 'world-atlas/countries-110m.json';
import { clamp01 } from './motionEngine';
import { PF_COLORS } from './palette';

// Parse Natural Earth TopoJSON once at module load for crisp 60fps Canvas rendering
const TOPO_OBJ = (worldAtlas as unknown as { objects: { countries: unknown } })
  .objects.countries;
const WORLD_GEO = feature(
  worldAtlas as unknown as Parameters<typeof feature>[0],
  TOPO_OBJ as Parameters<typeof feature>[1]
) as unknown as GeoJSON.FeatureCollection<GeoJSON.Geometry>;

const BORDER_MESH = mesh(
  worldAtlas as unknown as Parameters<typeof mesh>[0],
  TOPO_OBJ as Parameters<typeof mesh>[1],
  (a, b) => a !== b
);

const GRATICULE = geoGraticule10();

export interface GlobePinMarker {
  name: string;
  lon: number;
  lat: number;
  color: string;
  dx?: number;
  dy?: number;
  align?: 'left' | 'right' | 'center';
  pulse?: boolean;
}

export interface GlobeShippingArc {
  from: [number, number];
  to: [number, number];
  color: string;
  progress: number; // 0..1 dashed reveal & moving ship packet
  alertAtTip?: boolean;
}

export interface PacificVectorGlobeOpts {
  cx: number;
  cy: number;
  radius: number;
  centerLon: number;
  centerLat: number;
  sec: number;
  countryHighlights?: Record<string, string>;
  defaultLandFill?: string;
  pins?: GlobePinMarker[];
  arcs?: GlobeShippingArc[];
  rimColor?: string;
}

/**
 * True 3D Orthographic Vector Globe driven by open-source d3-geo + topojson-client + Natural Earth.
 */
export function drawPacificVectorGlobe(
  ctx: CanvasRenderingContext2D,
  opts: PacificVectorGlobeOpts
): void {
  const {
    cx,
    cy,
    radius,
    centerLon,
    centerLat,
    sec,
    countryHighlights = {},
    defaultLandFill = '#182C3D',
    pins = [],
    arcs = [],
    rimColor = PF_COLORS.oceanCyan,
  } = opts;

  const proj = geoOrthographic()
    .scale(radius)
    .translate([cx, cy])
    .rotate([-centerLon, -centerLat, 0])
    .clipAngle(90);

  const path = geoPath(proj, ctx);

  ctx.save();

  // Outer Rayleigh atmospheric halo
  const halo = ctx.createRadialGradient(cx, cy, radius * 0.88, cx, cy, radius * 1.24);
  halo.addColorStop(0, rimColor + '44');
  halo.addColorStop(0.55, 'rgba(14, 165, 233, 0.14)');
  halo.addColorStop(1, 'rgba(3, 9, 22, 0)');
  ctx.fillStyle = halo;
  ctx.beginPath();
  ctx.arc(cx, cy, radius * 1.24, 0, Math.PI * 2);
  ctx.fill();

  // Ocean sphere backdrop
  const seaGrad = ctx.createRadialGradient(
    cx - radius * 0.3,
    cy - radius * 0.35,
    radius * 0.1,
    cx,
    cy,
    radius
  );
  seaGrad.addColorStop(0, '#0C3154');
  seaGrad.addColorStop(0.65, '#051A33');
  seaGrad.addColorStop(1, '#020B1A');
  ctx.fillStyle = seaGrad;
  ctx.beginPath();
  ctx.arc(cx, cy, radius, 0, Math.PI * 2);
  ctx.fill();

  // Graticule lines
  ctx.beginPath();
  path(GRATICULE);
  ctx.strokeStyle = 'rgba(56, 189, 248, 0.14)';
  ctx.lineWidth = 1;
  ctx.stroke();

  // Draw real vector landmass polygons with optional threat color coding
  for (const feat of WORLD_GEO.features) {
    const id = String(feat.id ?? '');
    const customCol = countryHighlights[id];
    ctx.beginPath();
    path(feat);
    ctx.fillStyle = customCol ? customCol : defaultLandFill;
    ctx.fill();
    ctx.strokeStyle = customCol ? 'rgba(248, 250, 252, 0.45)' : 'rgba(148, 163, 184, 0.25)';
    ctx.lineWidth = customCol ? 1.4 : 0.7;
    ctx.stroke();
  }

  // Country border mesh
  ctx.beginPath();
  path(BORDER_MESH as GeoJSON.MultiLineString);
  ctx.strokeStyle = 'rgba(226, 232, 240, 0.18)';
  ctx.lineWidth = 0.75;
  ctx.stroke();

  // Spherical shading + Fresnel limb rim
  const shade = ctx.createRadialGradient(
    cx - radius * 0.38,
    cy - radius * 0.38,
    radius * 0.2,
    cx + radius * 0.22,
    cy + radius * 0.22,
    radius * 1.15
  );
  shade.addColorStop(0, 'rgba(255, 255, 255, 0.06)');
  shade.addColorStop(0.62, 'rgba(3, 9, 22, 0.16)');
  shade.addColorStop(1, 'rgba(2, 6, 16, 0.68)');
  ctx.fillStyle = shade;
  ctx.beginPath();
  ctx.arc(cx, cy, radius, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = rimColor + 'B0';
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.arc(cx, cy, radius, 0, Math.PI * 2);
  ctx.stroke();

  // Great-Circle shipping / cable arcs
  for (const arc of arcs) {
    const p = clamp01(arc.progress);
    if (p <= 0.02) continue;
    const interp = geoInterpolate(arc.from, arc.to);
    const steps = 28;
    const pts: [number, number][] = [];
    for (let i = 0; i <= steps; i++) {
      const frac = (i / steps) * p;
      const geoPt = interp(frac);
      if (geoDistance(geoPt, [centerLon, centerLat]) > Math.PI * 0.48) continue;
      const sc = proj(geoPt);
      if (sc) pts.push(sc);
    }
    if (pts.length >= 2) {
      ctx.strokeStyle = arc.color;
      ctx.lineWidth = 2.8;
      ctx.setLineDash([7, 6]);
      ctx.beginPath();
      ctx.moveTo(pts[0][0], pts[0][1]);
      for (let i = 1; i < pts.length; i++) {
        ctx.lineTo(pts[i][0], pts[i][1]);
      }
      ctx.stroke();
      ctx.setLineDash([]);

      // Moving pulse packet traveling along great-circle arc
      const headPt = pts[pts.length - 1];
      ctx.fillStyle = '#FFFFFF';
      ctx.shadowColor = arc.color;
      ctx.shadowBlur = 12;
      ctx.beginPath();
      ctx.arc(headPt[0], headPt[1], 4.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.shadowBlur = 0;
    }
  }

  // Front-hemisphere projected city / region callout badges
  for (const pin of pins) {
    const angDist = geoDistance([pin.lon, pin.lat], [centerLon, centerLat]);
    if (angDist > Math.PI * 0.45) continue;
    const pt = proj([pin.lon, pin.lat]);
    if (!pt) continue;
    const [px, py] = pt;
    const visAlpha = clamp01((Math.PI * 0.45 - angDist) / 0.14);

    ctx.save();
    ctx.globalAlpha *= visAlpha;

    const pulseR = pin.pulse ? 11 + 4 * Math.sin(sec * 5.2 + pin.lon) : 10;
    ctx.strokeStyle = pin.color;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(px, py, pulseR, 0, Math.PI * 2);
    ctx.stroke();

    ctx.fillStyle = pin.color;
    ctx.shadowColor = pin.color;
    ctx.shadowBlur = 10;
    ctx.beginPath();
    ctx.arc(px, py, 5.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.shadowBlur = 0;

    const lx = px + (pin.dx ?? 0);
    const ly = py + (pin.dy ?? -28);

    if (Math.hypot(lx - px, ly - py) > 12) {
      ctx.strokeStyle = pin.color;
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(px, py);
      ctx.lineTo(lx, ly);
      ctx.stroke();
    }

    ctx.font = '800 22px "Noto Sans SC", sans-serif';
    const tw = ctx.measureText(pin.name).width + 24;
    const pillH = 34;
    const bx =
      pin.align === 'left'
        ? lx
        : pin.align === 'right'
          ? lx - tw
          : lx - tw * 0.5;

    ctx.fillStyle = 'rgba(3, 9, 22, 0.92)';
    ctx.strokeStyle = pin.color;
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.roundRect(bx, ly - pillH * 0.5, tw, pillH, 999);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = pin.color;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(pin.name, bx + tw * 0.5, ly + 1);
    ctx.restore();
  }

  ctx.restore();
}

export function projectOnGlobe(
  lon: number,
  lat: number,
  cx: number,
  cy: number,
  radius: number,
  centerLon: number,
  centerLat: number
): [number, number] | null {
  const angDist = geoDistance([lon, lat], [centerLon, centerLat]);
  if (angDist > Math.PI * 0.46) return null;
  const proj = geoOrthographic()
    .scale(radius)
    .translate([cx, cy])
    .rotate([-centerLon, -centerLat, 0]);
  return proj([lon, lat]);
}
