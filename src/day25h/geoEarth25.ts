import {
  geoCircle,
  geoDistance,
  geoGraticule10,
  geoOrthographic,
  geoPath,
} from 'd3-geo';
import { feature, mesh } from 'topojson-client';
import worldAtlas from 'world-atlas/countries-110m.json';
import {
  clamp01,
  drawAnamorphicFlare,
  drawCinematicSparks,
  lerp,
  mulberry32,
} from './motionEngine';
import { D25_COLORS } from './palette';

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
const NEUTRAL_LAT = 35.264;

function makeLatBandFeature(latMin: number, latMax: number): GeoJSON.Feature<GeoJSON.Polygon> {
  const ring: [number, number][] = [];
  for (let lon = -180; lon <= 180; lon += 6) ring.push([lon, latMin]);
  for (let lon = 180; lon >= -180; lon -= 6) ring.push([lon, latMax]);
  ring.push([-180, latMin]);
  return {
    type: 'Feature',
    properties: {},
    geometry: { type: 'Polygon', coordinates: [ring] },
  };
}

function makeParallelLine(lat: number): GeoJSON.Feature<GeoJSON.LineString> {
  const coords: [number, number][] = [];
  for (let lon = -180; lon <= 180; lon += 5) coords.push([lon, lat]);
  return {
    type: 'Feature',
    properties: {},
    geometry: { type: 'LineString', coordinates: coords },
  };
}

const EQ_DROP_BAND = makeLatBandFeature(-NEUTRAL_LAT, NEUTRAL_LAT);
const NORTH_FLOOD_BAND = makeLatBandFeature(NEUTRAL_LAT, 89.5);
const SOUTH_FLOOD_BAND = makeLatBandFeature(-89.5, -NEUTRAL_LAT);
const PARALLEL_N35 = makeParallelLine(NEUTRAL_LAT);
const PARALLEL_S35 = makeParallelLine(-NEUTRAL_LAT);
const PARALLEL_EQ = makeParallelLine(0);

// Deterministic 120 poleward-migrating ocean particles (equator -> high latitudes!)
const WATER_DROPLETS = (() => {
  const rng = mulberry32(25035);
  return Array.from({ length: 120 }, () => ({
    lon: (rng() - 0.5) * 360,
    hemisphere: rng() < 0.5 ? 1 : -1,
    phase: rng(),
    speed: 0.24 + rng() * 0.22,
    size: 2.2 + rng() * 2.5,
  }));
})();

export interface Day25GlobePin {
  label: string;
  lon: number;
  lat: number;
  color: string;
  dx?: number;
  dy?: number;
  align?: 'left' | 'right' | 'center';
  pulse?: boolean;
}

export interface Day25GlobeOpts {
  cx: number;
  cy: number;
  radius: number;
  centerLon: number;
  centerLat: number;
  sec: number;
  rimColor?: string;
  oceanShiftProgress?: number; // 0..1 equatorial drop vs polar flood + 120 flowing water droplets
  geoOrbitProgress?: number; // 0..1 satellite drift + laser beam snap sparks!
  terminatorLon?: number;
  centrifugalPull?: number; // 0..1 equatorial spin-dryer rings
  pins?: Day25GlobePin[];
}

export function drawDay25Globe(
  ctx: CanvasRenderingContext2D,
  opts: Day25GlobeOpts
): void {
  const {
    cx,
    cy,
    radius,
    centerLon,
    centerLat,
    sec,
    rimColor = D25_COLORS.chronoCyan,
    oceanShiftProgress = 0,
    geoOrbitProgress = 0,
    terminatorLon,
    centrifugalPull = 0,
    pins = [],
  } = opts;

  const baseAlpha = ctx.globalAlpha;

  const proj = geoOrthographic()
    .scale(radius)
    .translate([cx, cy])
    .rotate([-centerLon, -centerLat, 0])
    .clipAngle(90);

  const path = geoPath(proj, ctx);

  ctx.save();

  // Outer atmospheric Rayleigh glow
  const halo = ctx.createRadialGradient(
    cx,
    cy,
    radius * 0.86,
    cx,
    cy,
    radius * 1.28
  );
  halo.addColorStop(0, `${rimColor}52`);
  halo.addColorStop(0.55, 'rgba(14, 165, 233, 0.14)');
  halo.addColorStop(1, 'rgba(3, 8, 22, 0)');
  ctx.fillStyle = halo;
  ctx.beginPath();
  ctx.arc(cx, cy, radius * 1.28, 0, Math.PI * 2);
  ctx.fill();

  // Ocean sphere base
  const seaGrad = ctx.createRadialGradient(
    cx - radius * 0.3,
    cy - radius * 0.35,
    radius * 0.1,
    cx,
    cy,
    radius
  );
  seaGrad.addColorStop(0, '#0E3A63');
  seaGrad.addColorStop(0.65, '#061B36');
  seaGrad.addColorStop(1, '#020B18');
  ctx.fillStyle = seaGrad;
  ctx.beginPath();
  ctx.arc(cx, cy, radius, 0, Math.PI * 2);
  ctx.fill();

  ctx.beginPath();
  path(GRATICULE);
  ctx.strokeStyle = 'rgba(56, 189, 248, 0.14)';
  ctx.lineWidth = 1.0;
  ctx.stroke();

  // Equatorial drop vs polar surge color wash
  const os = clamp01(oceanShiftProgress);
  if (os > 0.02) {
    ctx.save();
    ctx.globalAlpha = baseAlpha * os * 0.44;
    ctx.beginPath();
    path(EQ_DROP_BAND);
    ctx.fillStyle = '#B45309';
    ctx.fill();

    ctx.globalAlpha = baseAlpha * os * 0.48;
    ctx.beginPath();
    path(NORTH_FLOOD_BAND);
    ctx.fillStyle = '#0284C7';
    ctx.fill();

    ctx.beginPath();
    path(SOUTH_FLOOD_BAND);
    ctx.fillStyle = '#0284C7';
    ctx.fill();
    ctx.restore();
  }

  for (const feat of WORLD_GEO.features) {
    ctx.beginPath();
    path(feat);
    ctx.fillStyle = '#182D3F';
    ctx.fill();
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.34)';
    ctx.lineWidth = 0.85;
    ctx.stroke();
  }

  ctx.beginPath();
  path(BORDER_MESH as GeoJSON.MultiLineString);
  ctx.strokeStyle = 'rgba(226, 232, 240, 0.22)';
  ctx.lineWidth = 0.75;
  ctx.stroke();

  // 120 luminous migrating ocean water droplets rushing equator -> poles!
  if (os > 0.04) {
    ctx.save();
    ctx.globalAlpha = baseAlpha * os;
    ctx.setLineDash([8, 6]);
    ctx.strokeStyle = 'rgba(248, 250, 252, 0.82)';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    path(PARALLEL_N35);
    ctx.stroke();
    ctx.beginPath();
    path(PARALLEL_S35);
    ctx.stroke();
    ctx.setLineDash([]);

    ctx.strokeStyle = 'rgba(251, 191, 36, 0.75)';
    ctx.lineWidth = 2.0;
    ctx.beginPath();
    path(PARALLEL_EQ);
    ctx.stroke();

    for (const d of WATER_DROPLETS) {
      const prog = (d.phase + sec * d.speed) % 1;
      const lat = d.hemisphere * lerp(3, 74, prog);
      if (geoDistance([d.lon, lat], [centerLon, centerLat]) > Math.PI * 0.46) continue;
      const pCur = proj([d.lon, lat]);
      const pPrev = proj([d.lon, d.hemisphere * Math.max(2, lerp(3, 74, prog) - 7)]);
      if (pCur && pPrev) {
        const env = Math.sin(prog * Math.PI);
        ctx.globalAlpha = baseAlpha * os * env * 0.92;
        ctx.strokeStyle = lat > 35 || lat < -35 ? '#E0F2FE' : '#FDE68A';
        ctx.lineWidth = d.size;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(pPrev[0], pPrev[1]);
        ctx.lineTo(pCur[0], pCur[1]);
        ctx.stroke();
      }
    }
    ctx.restore();
  }

  if (terminatorLon !== undefined) {
    const nightCap = geoCircle().center([terminatorLon + 180, 0]).radius(90)();
    ctx.save();
    ctx.globalAlpha = baseAlpha * 0.56;
    ctx.beginPath();
    path(nightCap);
    ctx.fillStyle = '#020612';
    ctx.fill();
    ctx.restore();
  }

  // Centrifugal spin-dryer visual arrows pulling outward at equator
  if (centrifugalPull > 0.02) {
    ctx.save();
    ctx.globalAlpha = baseAlpha * clamp01(centrifugalPull);
    ctx.strokeStyle = D25_COLORS.solarAmber;
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    path(PARALLEL_EQ);
    ctx.stroke();

    for (const side of [-1, 1]) {
      const pulse = 0.5 + 0.5 * Math.sin(sec * 5.0);
      const ax0 = cx + side * (radius + 14);
      const ax1 = cx + side * (radius + 46 + pulse * 14);
      ctx.strokeStyle = D25_COLORS.solarAmber;
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(ax0, cy);
      ctx.lineTo(ax1, cy);
      ctx.moveTo(ax1 - side * 12, cy - 10);
      ctx.lineTo(ax1, cy);
      ctx.lineTo(ax1 - side * 12, cy + 10);
      ctx.stroke();
    }
    ctx.restore();
  }

  // Spherical shading + Fresnel rim
  const shade = ctx.createRadialGradient(
    cx - radius * 0.36,
    cy - radius * 0.36,
    radius * 0.2,
    cx + radius * 0.22,
    cy + radius * 0.22,
    radius * 1.15
  );
  shade.addColorStop(0, 'rgba(255, 255, 255, 0.06)');
  shade.addColorStop(0.62, 'rgba(3, 8, 22, 0.16)');
  shade.addColorStop(1, 'rgba(2, 6, 16, 0.68)');
  ctx.fillStyle = shade;
  ctx.beginPath();
  ctx.arc(cx, cy, radius, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = `${rimColor}C0`;
  ctx.lineWidth = 2.8;
  ctx.beginPath();
  ctx.arc(cx, cy, radius, 0, Math.PI * 2);
  ctx.stroke();

  // Act 3 Geostationary Satellite Orbit Drift + Laser Signal Snap Sparks!
  const gp = clamp01(geoOrbitProgress);
  if (gp > 0.02) {
    const rOld = radius * 1.24;
    const rNew = radius * lerp(1.24, 1.48, gp);

    const stAngle = 0.06;
    const bx = cx + Math.cos(stAngle) * radius * 0.96;
    const by = cy + Math.sin(stAngle) * radius * 0.96;

    const driftAng = stAngle - lerp(0, 1.18, gp);
    const cosR = Math.cos(-0.14);
    const sinR = Math.sin(-0.14);
    const ex = Math.cos(driftAng) * rOld;
    const ey = Math.sin(driftAng) * rOld * 0.38;
    const sx = cx + ex * cosR - ey * sinR;
    const sy = cy + ex * sinR + ey * cosR;

    const signalBroken = gp > 0.42;

    // Ground station beam cone
    const coneHalf = 0.14;
    ctx.save();
    ctx.globalAlpha = baseAlpha * (signalBroken ? 0.22 : 0.35) * gp;
    ctx.fillStyle = signalBroken ? D25_COLORS.dangerRed : D25_COLORS.chronoCyan;
    ctx.beginPath();
    ctx.moveTo(bx, by);
    ctx.lineTo(
      cx + Math.cos(stAngle - coneHalf) * rOld * 1.06,
      cy + Math.sin(stAngle - coneHalf) * rOld * 1.06
    );
    ctx.lineTo(
      cx + Math.cos(stAngle + coneHalf) * rOld * 1.06,
      cy + Math.sin(stAngle + coneHalf) * rOld * 1.06
    );
    ctx.closePath();
    ctx.fill();
    ctx.restore();

    // Direct signal link / snapped red laser + sparks!
    ctx.save();
    ctx.globalAlpha = baseAlpha * gp;
    if (!signalBroken) {
      ctx.strokeStyle = D25_COLORS.bioTeal;
      ctx.lineWidth = 3.2;
      ctx.beginPath();
      ctx.moveTo(bx, by);
      ctx.lineTo(sx, sy);
      ctx.stroke();
    } else {
      ctx.strokeStyle = D25_COLORS.dangerRed;
      ctx.lineWidth = 3;
      ctx.setLineDash([7, 9]);
      ctx.beginPath();
      ctx.moveTo(bx, by);
      ctx.lineTo(lerp(bx, sx, 0.52), lerp(by, sy, 0.52));
      ctx.stroke();
      ctx.setLineDash([]);
      drawAnamorphicFlare(
        ctx,
        lerp(bx, sx, 0.52),
        lerp(by, sy, 0.52),
        0.75 * (1 - clamp01((gp - 0.42) * 1.6)),
        '#FFFFFF',
        D25_COLORS.dangerRed,
        240
      );
      drawCinematicSparks(
        ctx,
        lerp(bx, sx, 0.52),
        lerp(by, sy, 0.52),
        (gp - 0.42) * 1.9,
        3041,
        20,
        D25_COLORS.alertCoral,
        Math.PI * 1.8
      );
    }

    // Old vs New rings
    ctx.strokeStyle = D25_COLORS.alertCoral;
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.ellipse(cx, cy, rOld, rOld * 0.38, -0.14, 0, Math.PI * 2);
    ctx.stroke();

    ctx.strokeStyle = D25_COLORS.chronoCyan;
    ctx.lineWidth = 3.0;
    ctx.setLineDash([12, 8]);
    ctx.beginPath();
    ctx.ellipse(cx, cy, rNew, rNew * 0.38, -0.14, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);

    // Satellite sprite
    ctx.fillStyle = '#F8FAFC';
    ctx.strokeStyle = D25_COLORS.solarAmber;
    ctx.lineWidth = 2.4;
    ctx.fillRect(sx - 24, sy - 7, 16, 14);
    ctx.fillRect(sx + 8, sy - 7, 16, 14);
    ctx.fillStyle = signalBroken ? D25_COLORS.dangerRed : D25_COLORS.bioTeal;
    ctx.beginPath();
    ctx.arc(sx, sy, 8.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Plain-language satellite labels >= 28px bold
    ctx.font = '800 28px "Noto Sans SC", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    const lblText = signalBroken ? '老卫星每天跑偏 15°!' : '老卫星原定高度';
    const tw = ctx.measureText(lblText).width + 26;
    const lbx = Math.max(54, Math.min(952 - tw, sx - tw * 0.5));
    const lby = sy - 58;
    ctx.fillStyle = 'rgba(3, 8, 22, 0.92)';
    ctx.strokeStyle = signalBroken ? D25_COLORS.dangerRed : D25_COLORS.chronoCyan;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(lbx, lby, tw, 44, 10);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = signalBroken ? D25_COLORS.alertCoral : D25_COLORS.textMain;
    ctx.fillText(lblText, lbx + tw * 0.5, lby + 23);

    if (gp > 0.32) {
      const nTxt = '新同步轨道 (+1,160 公里)';
      const ntw = ctx.measureText(nTxt).width + 26;
      const nbx = Math.max(54, Math.min(952 - ntw, cx - ntw * 0.5));
      const nby = cy + rNew * 0.38 + 20;
      ctx.fillStyle = 'rgba(3, 8, 22, 0.92)';
      ctx.strokeStyle = D25_COLORS.chronoCyan;
      ctx.beginPath();
      ctx.roundRect(nbx, nby, ntw, 44, 10);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = D25_COLORS.chronoCyan;
      ctx.fillText(nTxt, nbx + ntw * 0.5, nby + 23);
    }

    ctx.restore();
  }

  for (const pin of pins) {
    const angDist = geoDistance([pin.lon, pin.lat], [centerLon, centerLat]);
    if (angDist > Math.PI * 0.45) continue;
    const pt = proj([pin.lon, pin.lat]);
    if (!pt) continue;
    const [px, py] = pt;
    const visAlpha = clamp01((Math.PI * 0.45 - angDist) / 0.14);

    ctx.save();
    ctx.globalAlpha = baseAlpha * visAlpha;

    const pulseR = pin.pulse ? 12 + 4 * Math.sin(sec * 5.2 + pin.lon) : 10;
    ctx.strokeStyle = pin.color;
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.arc(px, py, pulseR, 0, Math.PI * 2);
    ctx.stroke();

    ctx.fillStyle = pin.color;
    ctx.beginPath();
    ctx.arc(px, py, 6, 0, Math.PI * 2);
    ctx.fill();

    ctx.font = '800 28px "Noto Sans SC", sans-serif';
    const tw = ctx.measureText(pin.label).width + 28;
    const ph = 46;
    const targetX = px + (pin.dx ?? 0);
    const targetY = py + (pin.dy ?? -48);
    let bx =
      pin.align === 'left'
        ? targetX
        : pin.align === 'right'
          ? targetX - tw
          : targetX - tw * 0.5;
    bx = Math.max(52, Math.min(954 - tw, bx));
    const by = targetY - ph * 0.5;

    const ax = Math.max(bx + 14, Math.min(bx + tw - 14, px));
    const ay = by > py ? by : by + ph;
    ctx.strokeStyle = pin.color;
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(px, py);
    ctx.lineTo(ax, ay);
    ctx.stroke();

    ctx.fillStyle = 'rgba(3, 8, 22, 0.92)';
    ctx.beginPath();
    ctx.roundRect(bx, by, tw, ph, 11);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = pin.color;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(pin.label, bx + tw * 0.5, by + ph * 0.5 + 1);
    ctx.restore();
  }

  ctx.restore();
}
