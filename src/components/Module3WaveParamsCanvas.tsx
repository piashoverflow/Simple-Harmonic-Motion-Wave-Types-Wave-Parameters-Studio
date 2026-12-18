import React, { useEffect, useRef } from 'react';
import { Translations } from '../i18n';
import { PlaybackState, WaveParamsState } from '../types';

interface Module3WaveParamsCanvasProps {
  state: WaveParamsState;
  playback: PlaybackState;
  stepSignal: number;
  resetSignal: number;
  t: Translations;
  onUpdateProbes: (probe1X: number, probeDeltaX: number) => void;
}

function drawCaliperArrow(
  ctx: CanvasRenderingContext2D,
  x1: number,
  y1: number,
  x2: number,
  y2: number,
  color: string,
  label: string,
  bgColor: string
) {
  const dx = x2 - x1;
  const dy = y2 - y1;
  const len = Math.hypot(dx, dy);
  if (len < 12) return;
  const angle = Math.atan2(dy, dx);
  const head = 7;

  ctx.save();
  ctx.strokeStyle = color;
  ctx.fillStyle = color;
  ctx.lineWidth = 2;

  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.stroke();

  // Arrow head at (x2, y2)
  ctx.beginPath();
  ctx.moveTo(x2, y2);
  ctx.lineTo(x2 - head * Math.cos(angle - 0.45), y2 - head * Math.sin(angle - 0.45));
  ctx.lineTo(x2 - head * Math.cos(angle + 0.45), y2 - head * Math.sin(angle + 0.45));
  ctx.closePath();
  ctx.fill();

  // Arrow head at (x1, y1)
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x1 + head * Math.cos(angle - 0.45), y1 + head * Math.sin(angle - 0.45));
  ctx.lineTo(x1 + head * Math.cos(angle + 0.45), y1 + head * Math.sin(angle + 0.45));
  ctx.closePath();
  ctx.fill();

  // Label pill in middle
  const mx = (x1 + x2) / 2;
  const my = (y1 + y2) / 2;
  ctx.font = '700 11px "IBM Plex Mono", monospace';
  const tw = ctx.measureText(label).width + 12;
  const th = 19;
  ctx.fillStyle = bgColor;
  ctx.strokeStyle = color;
  ctx.lineWidth = 1.25;
  ctx.beginPath();
  ctx.roundRect(mx - tw / 2, my - th / 2, tw, th, 5);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = color;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(label, mx, my + 0.5);
  ctx.restore();
}

export const Module3WaveParamsCanvas: React.FC<Module3WaveParamsCanvasProps> = ({
  state,
  playback,
  stepSignal,
  resetSignal,
  t,
  onUpdateProbes,
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const stateRef = useRef(state);
  const playbackRef = useRef(playback);
  const tRef = useRef(t);

  stateRef.current = state;
  playbackRef.current = playback;
  tRef.current = t;

  const simRef = useRef({
    time: 0,
    draggingProbe: null as null | 'p1' | 'p2',
    // Cached geometry for hit-testing
    axisLeft: 56,
    axisRight: 740,
    p1Px: { x: 120, y: 180 },
    p2Px: { x: 300, y: 180 },
  });

  useEffect(() => {
    simRef.current.time = 0;
  }, [resetSignal]);

  useEffect(() => {
    if (stepSignal === 0) return;
    simRef.current.time += 0.04;
  }, [stepSignal]);

  // Interactive probe dragging (mouse + touch)
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const getPos = (e: PointerEvent) => {
      const rect = canvas.getBoundingClientRect();
      return { x: e.clientX - rect.left, y: e.clientY - rect.top };
    };

    const pxToMeters = (px: number) => {
      const sim = simRef.current;
      const frac = (px - sim.axisLeft) / Math.max(1, sim.axisRight - sim.axisLeft);
      return Math.min(12, Math.max(0, frac * 12));
    };

    const onPointerDown = (e: PointerEvent) => {
      const pos = getPos(e);
      const sim = simRef.current;
      const d2 = Math.hypot(pos.x - sim.p2Px.x, pos.y - sim.p2Px.y);
      const d1 = Math.hypot(pos.x - sim.p1Px.x, pos.y - sim.p1Px.y);

      if (d2 <= 24) {
        sim.draggingProbe = 'p2';
        canvas.setPointerCapture(e.pointerId);
      } else if (d1 <= 24) {
        sim.draggingProbe = 'p1';
        canvas.setPointerCapture(e.pointerId);
      }
    };

    const onPointerMove = (e: PointerEvent) => {
      const pos = getPos(e);
      const sim = simRef.current;
      const s = stateRef.current;

      if (!sim.draggingProbe) {
        const over =
          Math.hypot(pos.x - sim.p2Px.x, pos.y - sim.p2Px.y) <= 24 ||
          Math.hypot(pos.x - sim.p1Px.x, pos.y - sim.p1Px.y) <= 24;
        canvas.style.cursor = over ? 'ew-resize' : 'crosshair';
        return;
      }

      canvas.style.cursor = 'grabbing';
      const xm = pxToMeters(pos.x);

      if (sim.draggingProbe === 'p2') {
        const rawDelta = Math.min(6.0, Math.max(0.0, xm - s.probe1X));
        const snapped = Math.round(rawDelta * 20) / 20;
        onUpdateProbes(s.probe1X, snapped);
      } else {
        const clampedP1 = Math.min(6.0, Math.max(0.5, xm));
        const snappedP1 = Math.round(clampedP1 * 20) / 20;
        const clampedDelta = Math.min(6.0, Math.min(12 - snappedP1, s.probeDeltaX));
        onUpdateProbes(snappedP1, Math.round(clampedDelta * 20) / 20);
      }
    };

    const onPointerUp = (e: PointerEvent) => {
      if (simRef.current.draggingProbe) {
        simRef.current.draggingProbe = null;
        canvas.style.cursor = 'crosshair';
        if (canvas.hasPointerCapture(e.pointerId)) {
          canvas.releasePointerCapture(e.pointerId);
        }
      }
    };

    canvas.addEventListener('pointerdown', onPointerDown);
    canvas.addEventListener('pointermove', onPointerMove);
    canvas.addEventListener('pointerup', onPointerUp);
    canvas.addEventListener('pointercancel', onPointerUp);

    return () => {
      canvas.removeEventListener('pointerdown', onPointerDown);
      canvas.removeEventListener('pointermove', onPointerMove);
      canvas.removeEventListener('pointerup', onPointerUp);
      canvas.removeEventListener('pointercancel', onPointerUp);
    };
  }, [onUpdateProbes]);

  useEffect(() => {
    const container = containerRef.current;
    const canvas = canvasRef.current;
    if (!container || !canvas) return;

    let width = 800;
    let height = 620;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);

    const resize = () => {
      const rect = container.getBoundingClientRect();
      width = Math.max(320, rect.width);
      height = Math.max(480, rect.height);
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
    };

    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(container);

    let rafId = 0;
    let lastNow = performance.now();

    const render = (now: number) => {
      const rawDt = Math.min(0.05, Math.max(0, (now - lastNow) / 1000));
      lastNow = now;

      const s = stateRef.current;
      const pb = playbackRef.current;
      const tr = tRef.current;
      const sim = simRef.current;

      if (pb.isPlaying) {
        sim.time += rawDt * pb.speed;
      }

      const time = sim.time;
      const k = (2 * Math.PI) / s.wavelength;
      const omega = 2 * Math.PI * s.frequency;
      const period = 1 / s.frequency;

      const ctx = canvas.getContext('2d');
      if (!ctx) {
        rafId = requestAnimationFrame(render);
        return;
      }

      ctx.save();
      ctx.scale(dpr, dpr);

      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, width, height);

      const splitY = Math.round(height * 0.67);
      const axisLeft = 56;
      const axisRight = width - 26;
      const axisTop = 52;
      const axisBottom = splitY - 46;
      const midY = (axisTop + axisBottom) / 2;
      const maxCm = 5.0;
      const halfPlotH = Math.max(48, (axisBottom - axisTop) * 0.44);

      sim.axisLeft = axisLeft;
      sim.axisRight = axisRight;

      const mapM = (m: number) => axisLeft + (m / 12) * (axisRight - axisLeft);
      const mapCm = (cm: number) => midY - (cm / maxCm) * halfPlotH;

      // Top Header inside oscilloscope
      ctx.font = '700 13px "Plus Jakarta Sans", "Hind Siliguri", sans-serif';
      ctx.fillStyle = '#0f172a';
      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
      ctx.fillText(tr.params.spatialAxisTitle, 16, 20);

      ctx.font = '500 11px "Plus Jakarta Sans", "Hind Siliguri", sans-serif';
      ctx.fillStyle = '#64748b';
      ctx.fillText(tr.params.probeDragHint, 16, 37);

      // Calibrated Grid (0 m to 12 m, -5 cm to +5 cm)
      for (let m = 0; m <= 12; m += 0.5) {
        const gx = mapM(m);
        const isMajor = Math.abs(m - Math.round(m)) < 0.01;
        ctx.strokeStyle = isMajor ? 'rgba(186, 230, 253, 0.7)' : 'rgba(224, 242, 254, 0.55)';
        ctx.lineWidth = isMajor ? 1.1 : 0.75;
        ctx.beginPath();
        ctx.moveTo(gx, axisTop);
        ctx.lineTo(gx, axisBottom);
        ctx.stroke();

        if (isMajor) {
          ctx.font = '500 10px "IBM Plex Mono", monospace';
          ctx.fillStyle = '#475569';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'top';
          ctx.fillText(`${m}m`, gx, axisBottom + 6);
        }
      }

      for (let cm = -5; cm <= 5; cm += 1) {
        const gy = mapCm(cm);
        ctx.strokeStyle = cm === 0 ? '#64748b' : 'rgba(186, 230, 253, 0.5)';
        ctx.lineWidth = cm === 0 ? 1.5 : 0.9;
        ctx.beginPath();
        ctx.moveTo(axisLeft, gy);
        ctx.lineTo(axisRight, gy);
        ctx.stroke();

        if (cm % 2 === 0 || cm === 5 || cm === -5) {
          ctx.font = '500 10px "IBM Plex Mono", monospace';
          ctx.fillStyle = cm === 0 ? '#0f172a' : '#64748b';
          ctx.textAlign = 'right';
          ctx.textBaseline = 'middle';
          ctx.fillText(`${cm > 0 ? '+' : ''}${cm}cm`, axisLeft - 7, gy);
        }
      }

      // Vertical left axis line
      ctx.strokeStyle = '#64748b';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(axisLeft, axisTop);
      ctx.lineTo(axisLeft, axisBottom);
      ctx.stroke();

      // Translucent sky area under sine curve
      const samples = 260;
      ctx.fillStyle = 'rgba(14, 165, 233, 0.08)';
      ctx.beginPath();
      ctx.moveTo(mapM(0), midY);
      for (let i = 0; i <= samples; i++) {
        const xm = (i / samples) * 12;
        const yCm = s.amplitudeCm * Math.sin(k * xm - omega * time);
        ctx.lineTo(mapM(xm), mapCm(yCm));
      }
      ctx.lineTo(mapM(12), midY);
      ctx.closePath();
      ctx.fill();

      // High-contrast Sine Wave Curve
      ctx.strokeStyle = '#0284c7';
      ctx.lineWidth = 3;
      ctx.lineJoin = 'round';
      ctx.beginPath();
      for (let i = 0; i <= samples; i++) {
        const xm = (i / samples) * 12;
        const yCm = s.amplitudeCm * Math.sin(k * xm - omega * time);
        const px = mapM(xm);
        const py = mapCm(yCm);
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.stroke();

      // =====================================================
      // VISUAL MEASUREMENT CALIPERS (A and λ)
      // =====================================================
      if (s.showCalipers) {
        // Find all visible crests in [0.4, 11.6] m: k*x - omega*t = pi/2 + 2*pi*n
        const crests: number[] = [];
        const nMin = Math.floor((k * 0.4 - omega * time - Math.PI / 2) / (2 * Math.PI));
        const nMax = Math.ceil((k * 11.6 - omega * time - Math.PI / 2) / (2 * Math.PI));
        for (let n = nMin; n <= nMax; n++) {
          const xm = (omega * time + Math.PI / 2 + 2 * Math.PI * n) / k;
          if (xm >= 0.4 && xm <= 11.6) crests.push(xm);
        }

        // 1. Vertical Emerald Amplitude Caliper (A) at the first suitable crest
        const ampCrestM = crests.find((c) => c >= 1.2 && c <= 10.2) ?? crests[0];
        if (ampCrestM !== undefined) {
          const cx = mapM(ampCrestM);
          const cyTop = mapCm(s.amplitudeCm);
          drawCaliperArrow(
            ctx,
            cx,
            midY,
            cx,
            cyTop,
            '#059669',
            `A = ${s.amplitudeCm.toFixed(1)} cm`,
            '#ecfdf5'
          );
        }

        // 2. Horizontal Sky-Blue Wavelength Caliper (λ) between two consecutive crests
        if (crests.length >= 2) {
          // Pick pair closest to center
          let bestIdx = 0;
          let bestDist = Infinity;
          for (let i = 0; i < crests.length - 1; i++) {
            const midPair = (crests[i] + crests[i + 1]) / 2;
            const d = Math.abs(midPair - 5.5);
            if (d < bestDist) {
              bestDist = d;
              bestIdx = i;
            }
          }
          const c1 = mapM(crests[bestIdx]);
          const c2 = mapM(crests[bestIdx + 1]);
          const peakY = mapCm(s.amplitudeCm);
          const caliperY = Math.max(axisTop + 12, peakY - 22);

          // Extension hairlines
          ctx.save();
          ctx.strokeStyle = '#0284c7';
          ctx.setLineDash([3, 3]);
          ctx.lineWidth = 1.25;
          ctx.beginPath();
          ctx.moveTo(c1, peakY);
          ctx.lineTo(c1, caliperY - 6);
          ctx.moveTo(c2, peakY);
          ctx.lineTo(c2, caliperY - 6);
          ctx.stroke();
          ctx.restore();

          drawCaliperArrow(
            ctx,
            c1,
            caliperY,
            c2,
            caliperY,
            '#0284c7',
            `λ = ${s.wavelength.toFixed(2)} m`,
            '#e0f2fe'
          );
        }
      }

      // =====================================================
      // DRAGGABLE PHASE PROBE DOTS (P1 & P2)
      // =====================================================
      const p1M = s.probe1X;
      const p2M = Math.min(12, s.probe1X + s.probeDeltaX);

      const phi1 = k * p1M - omega * time;
      const phi2 = k * p2M - omega * time;
      const y1Cm = s.amplitudeCm * Math.sin(phi1);
      const y2Cm = s.amplitudeCm * Math.sin(phi2);

      const p1X = mapM(p1M);
      const p1Y = mapCm(y1Cm);
      const p2X = mapM(p2M);
      const p2Y = mapCm(y2Cm);

      sim.p1Px = { x: p1X, y: p1Y };
      sim.p2Px = { x: p2X, y: p2Y };

      // Phase classification for color coding
      const deltaPhiRad = (2 * Math.PI * s.probeDeltaX) / s.wavelength;
      const mod2Pi = ((deltaPhiRad % (2 * Math.PI)) + 2 * Math.PI) % (2 * Math.PI);
      const distToInPhase = Math.min(mod2Pi, 2 * Math.PI - mod2Pi);
      const distToOpposite = Math.abs(mod2Pi - Math.PI);
      const isInPhase = distToInPhase < 0.18;
      const isOpposite = distToOpposite < 0.18;
      const p2Color = isInPhase ? '#059669' : isOpposite ? '#e11d48' : '#d97706';

      // Horizontal Δx span bar at bottom of oscilloscope
      if (p2X - p1X > 8) {
        const spanY = axisBottom - 10;
        ctx.save();
        ctx.fillStyle = isInPhase
          ? 'rgba(5, 150, 105, 0.08)'
          : isOpposite
          ? 'rgba(225, 29, 72, 0.08)'
          : 'rgba(217, 119, 6, 0.08)';
        ctx.fillRect(p1X, axisTop, p2X - p1X, axisBottom - axisTop);
        ctx.restore();

        drawCaliperArrow(
          ctx,
          p1X,
          spanY,
          p2X,
          spanY,
          p2Color,
          `Δx = ${s.probeDeltaX.toFixed(2)} m`,
          '#ffffff'
        );
      }

      const drawProbe = (
        px: number,
        py: number,
        phi: number,
        color: string,
        label: string
      ) => {
        // Vertical dashed drop line
        ctx.save();
        ctx.strokeStyle = color;
        ctx.lineWidth = 1.5;
        ctx.setLineDash([4, 3]);
        ctx.beginPath();
        ctx.moveTo(px, py);
        ctx.lineTo(px, axisBottom);
        ctx.stroke();
        ctx.restore();

        // Instantaneous vertical velocity mini-arrow (vy = -A * w * cos(phi))
        const vySign = -Math.cos(phi);
        const arrowDy = -vySign * 22; // canvas Y downward
        if (Math.abs(arrowDy) > 4) {
          ctx.strokeStyle = color;
          ctx.fillStyle = color;
          ctx.lineWidth = 2.2;
          ctx.beginPath();
          ctx.moveTo(px + 13, py);
          ctx.lineTo(px + 13, py + arrowDy);
          ctx.stroke();
          const dir = Math.sign(arrowDy);
          ctx.beginPath();
          ctx.moveTo(px + 13, py + arrowDy + dir * 5);
          ctx.lineTo(px + 9.5, py + arrowDy - dir * 1.5);
          ctx.lineTo(px + 16.5, py + arrowDy - dir * 1.5);
          ctx.closePath();
          ctx.fill();
        }

        // Halo & dot
        ctx.fillStyle = `${color}28`;
        ctx.beginPath();
        ctx.arc(px, py, 14, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = color;
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.arc(px, py, 7.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        // Probe badge
        ctx.font = '700 11px "IBM Plex Mono", monospace';
        const tw = ctx.measureText(label).width + 10;
        const badgeY = py < midY ? py - 24 : py + 24;
        ctx.fillStyle = color;
        ctx.beginPath();
        ctx.roundRect(px - tw / 2, badgeY - 9, tw, 18, 5);
        ctx.fill();
        ctx.fillStyle = '#ffffff';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(label, px, badgeY + 0.5);
      };

      drawProbe(p1X, p1Y, phi1, '#4f46e5', 'P1');
      drawProbe(p2X, p2Y, phi2, p2Color, 'P2');

      // =====================================================
      // PHASE CIRCLE (PHASOR) INSET (Top-Right)
      // =====================================================
      const phasorR = 32;
      const phasorCX = width - 54;
      const phasorCY = 52;

      ctx.save();
      ctx.fillStyle = 'rgba(255, 255, 255, 0.94)';
      ctx.strokeStyle = '#bae6fd';
      ctx.lineWidth = 1.25;
      ctx.beginPath();
      ctx.roundRect(phasorCX - phasorR - 14, phasorCY - phasorR - 14, (phasorR + 14) * 2, (phasorR + 14) * 2 + 12, 12);
      ctx.fill();
      ctx.stroke();

      // Circle & crosshairs
      ctx.strokeStyle = '#cbd5e1';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.arc(phasorCX, phasorCY, phasorR, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(phasorCX - phasorR, phasorCY);
      ctx.lineTo(phasorCX + phasorR, phasorCY);
      ctx.moveTo(phasorCX, phasorCY - phasorR);
      ctx.lineTo(phasorCX, phasorCY + phasorR);
      ctx.stroke();

      // Shaded angle sector between P1 and P2
      const a1 = -phi1;
      const a2 = -phi2;
      ctx.fillStyle = `${p2Color}24`;
      ctx.beginPath();
      ctx.moveTo(phasorCX, phasorCY);
      ctx.arc(phasorCX, phasorCY, phasorR * 0.6, a1, a2, true);
      ctx.closePath();
      ctx.fill();

      // Phasor P1 vector
      ctx.strokeStyle = '#4f46e5';
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(phasorCX, phasorCY);
      ctx.lineTo(phasorCX + Math.cos(a1) * phasorR, phasorCY + Math.sin(a1) * phasorR);
      ctx.stroke();
      ctx.fillStyle = '#4f46e5';
      ctx.beginPath();
      ctx.arc(phasorCX + Math.cos(a1) * phasorR, phasorCY + Math.sin(a1) * phasorR, 3.5, 0, Math.PI * 2);
      ctx.fill();

      // Phasor P2 vector
      ctx.strokeStyle = p2Color;
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(phasorCX, phasorCY);
      ctx.lineTo(phasorCX + Math.cos(a2) * phasorR, phasorCY + Math.sin(a2) * phasorR);
      ctx.stroke();
      ctx.fillStyle = p2Color;
      ctx.beginPath();
      ctx.arc(phasorCX + Math.cos(a2) * phasorR, phasorCY + Math.sin(a2) * phasorR, 3.5, 0, Math.PI * 2);
      ctx.fill();

      ctx.font = '700 10px "Plus Jakarta Sans", "Hind Siliguri", sans-serif';
      ctx.fillStyle = '#334155';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(tr.params.phasorTitle, phasorCX, phasorCY + phasorR + 12);
      ctx.restore();

      // =====================================================
      // DIVIDER & BOTTOM TEMPORAL PLOT AT P1 (y vs t)
      // =====================================================
      ctx.strokeStyle = '#bae6fd';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(0, splitY);
      ctx.lineTo(width, splitY);
      ctx.stroke();

      ctx.fillStyle = '#f8fafc';
      ctx.fillRect(0, splitY + 1, width, height - splitY - 1);

      ctx.font = '700 12px "Plus Jakarta Sans", "Hind Siliguri", sans-serif';
      ctx.fillStyle = '#0f172a';
      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
      ctx.fillText(tr.params.temporalPlotTitle, 16, splitY + 18);

      const tPlotTop = splitY + 38;
      const tPlotBottom = height - 24;
      const tMidY = (tPlotTop + tPlotBottom) / 2;
      const tHalfH = Math.max(20, (tPlotBottom - tPlotTop) * 0.38);

      // Zero axis
      ctx.strokeStyle = '#64748b';
      ctx.lineWidth = 1.25;
      ctx.beginPath();
      ctx.moveTo(axisLeft, tMidY);
      ctx.lineTo(axisRight, tMidY);
      ctx.moveTo(axisLeft, tPlotTop - 4);
      ctx.lineTo(axisLeft, tPlotBottom + 4);
      ctx.stroke();

      ctx.font = '500 10px "IBM Plex Mono", monospace';
      ctx.fillStyle = '#64748b';
      ctx.textAlign = 'right';
      ctx.fillText('+A', axisLeft - 8, tMidY - tHalfH);
      ctx.fillText('0', axisLeft - 8, tMidY);
      ctx.fillText('-A', axisLeft - 8, tMidY + tHalfH);

      // Show a rolling time window of max(3.5s, 2.8*T)
      const timeWindow = Math.max(3.5, Math.min(8.0, period * 2.8));
      const tEnd = time;
      const tStart = tEnd - timeWindow;
      const mapT = (tv: number) => axisLeft + ((tv - tStart) / timeWindow) * (axisRight - axisLeft);
      const mapTY = (cmVal: number) => tMidY - (cmVal / maxCm) * tHalfH;

      // Temporal waveform of P1
      ctx.strokeStyle = '#4f46e5';
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      const tSamples = 180;
      for (let i = 0; i <= tSamples; i++) {
        const tv = tStart + (i / tSamples) * timeWindow;
        const yv = s.amplitudeCm * Math.sin(k * p1M - omega * tv);
        const px = mapT(tv);
        const py = mapTY(yv);
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.stroke();

      // Mark 1 Time Period T between two consecutive temporal peaks of P1
      // Peak when k*p1M - omega*tv = pi/2 - 2*pi*n => tv = (k*p1M - pi/2 + 2*pi*n) / omega
      const tPeaks: number[] = [];
      const mMin = Math.floor((omega * tStart - k * p1M + Math.PI / 2) / (2 * Math.PI));
      const mMax = Math.ceil((omega * tEnd - k * p1M + Math.PI / 2) / (2 * Math.PI));
      for (let m = mMin; m <= mMax; m++) {
        const tv = (k * p1M - Math.PI / 2 + 2 * Math.PI * m) / omega;
        if (tv >= tStart + 0.1 * timeWindow && tv <= tEnd - 0.05 * timeWindow) {
          tPeaks.push(tv);
        }
      }
      if (tPeaks.length >= 2) {
        const tp2 = tPeaks[tPeaks.length - 1];
        const tp1 = tPeaks[tPeaks.length - 2];
        const x1 = mapT(tp1);
        const x2 = mapT(tp2);
        const yTop = mapTY(s.amplitudeCm);
        const yBr = Math.max(tPlotTop - 2, yTop - 13);
        if (x2 - x1 > 26) {
          drawCaliperArrow(ctx, x1, yBr, x2, yBr, '#059669', `T = ${period.toFixed(2)} s`, '#ecfdf5');
        }
      }

      // Live current dot on right end
      const nowY = mapTY(y1Cm);
      ctx.fillStyle = '#4f46e5';
      ctx.beginPath();
      ctx.arc(axisRight, nowY, 4.5, 0, Math.PI * 2);
      ctx.fill();

      ctx.restore();
      rafId = requestAnimationFrame(render);
    };

    rafId = requestAnimationFrame(render);

    return () => {
      cancelAnimationFrame(rafId);
      ro.disconnect();
    };
  }, []);

  return (
    <div ref={containerRef} className="relative w-full h-full min-h-[540px] select-none overflow-hidden rounded-2xl">
      <canvas ref={canvasRef} className="block w-full h-full touch-none" />
    </div>
  );
};
