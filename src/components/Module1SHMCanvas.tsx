import React, { useEffect, useRef } from 'react';
import { Translations } from '../i18n';
import { GRAVITY_PRESETS, Language, PlaybackState, SHMLiveTelemetry, SHMState } from '../types';

interface Module1SHMCanvasProps {
  state: SHMState;
  playback: PlaybackState;
  stepSignal: number;
  resetSignal: number;
  lang: Language;
  t: Translations;
  onTelemetry: (telemetry: SHMLiveTelemetry) => void;
  onDragAmplitude: (system: 'pendulum' | 'spring', value: number) => void;
}

interface TracePoint {
  t: number;
  x: number; // meters
  dxPx: number; // exact horizontal pixel offset from equilibrium for 1:1 visual sync
}

function drawArrow(
  ctx: CanvasRenderingContext2D,
  x1: number,
  y1: number,
  x2: number,
  y2: number,
  color: string,
  label: string,
  labelOffsetY = -10
) {
  const dx = x2 - x1;
  const dy = y2 - y1;
  const len = Math.hypot(dx, dy);
  if (len < 6) return;

  const angle = Math.atan2(dy, dx);
  const headLen = Math.min(11, len * 0.4);

  ctx.save();
  ctx.strokeStyle = color;
  ctx.fillStyle = color;
  ctx.lineWidth = 3;
  ctx.lineCap = 'round';

  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2 - Math.cos(angle) * (headLen * 0.6), y2 - Math.sin(angle) * (headLen * 0.6));
  ctx.stroke();

  ctx.beginPath();
  ctx.moveTo(x2, y2);
  ctx.lineTo(x2 - headLen * Math.cos(angle - Math.PI / 6), y2 - headLen * Math.sin(angle - Math.PI / 6));
  ctx.lineTo(x2 - headLen * Math.cos(angle + Math.PI / 6), y2 - headLen * Math.sin(angle + Math.PI / 6));
  ctx.closePath();
  ctx.fill();

  if (len > 18 && label) {
    ctx.font = '700 12px "IBM Plex Mono", monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    const mx = (x1 + x2) / 2;
    const my = (y1 + y2) / 2 + labelOffsetY;
    ctx.fillStyle = 'rgba(255,255,255,0.9)';
    const tw = ctx.measureText(label).width + 8;
    ctx.fillRect(mx - tw / 2, my - 8, tw, 16);
    ctx.fillStyle = color;
    ctx.fillText(label, mx, my);
  }
  ctx.restore();
}

export const Module1SHMCanvas: React.FC<Module1SHMCanvasProps> = ({
  state,
  playback,
  stepSignal,
  resetSignal,
  lang,
  t,
  onTelemetry,
  onDragAmplitude,
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const stateRef = useRef(state);
  const playbackRef = useRef(playback);
  const langRef = useRef(lang);
  const tRef = useRef(t);

  stateRef.current = state;
  playbackRef.current = playback;
  langRef.current = lang;
  tRef.current = t;

  const simRef = useRef({
    time: 0,
    phase: 0, // radians, x = A * cos(phase)
    trace: [] as TracePoint[],
    isDragging: false,
    lastTelemetryPush: 0,
    // Geometry cache for hit-testing & step calculation
    pivotX: 0,
    pivotY: 0,
    bobX: 0,
    bobY: 0,
    bobR: 18,
    ropePx: 140,
    springCenterX: 0,
    springCenterY: 0,
    springBlockX: 0,
    springBlockY: 0,
    springPxPerCm: 6,
  });

  // Reset trace and clock on resetSignal or system switch
  useEffect(() => {
    simRef.current.time = 0;
    simRef.current.phase = 0;
    simRef.current.trace = [];
  }, [resetSignal, state.system]);

  // Step forward when user clicks Step button
  useEffect(() => {
    if (stepSignal === 0) return;
    const s = stateRef.current;
    const sim = simRef.current;
    const omega = s.system === 'pendulum' ? Math.sqrt(s.gravity / s.length) : Math.sqrt(s.springK / s.mass);
    const dt = 0.05;
    sim.time += dt;
    sim.phase += omega * dt;

    const thetaRad = ((s.amplitudeDeg * Math.PI) / 180) * Math.cos(sim.phase);
    const x =
      s.system === 'pendulum'
        ? s.length * thetaRad
        : (s.springAmplitudeCm / 100) * Math.cos(sim.phase);
    const dxPx =
      s.system === 'pendulum'
        ? sim.ropePx * Math.sin(thetaRad * 2.05)
        : x * 100 * sim.springPxPerCm;

    sim.trace.push({ t: sim.time, x, dxPx });
    const cutoff = sim.time - 9;
    sim.trace = sim.trace.filter((p) => p.t >= cutoff);
  }, [stepSignal]);

  // Pointer drag interaction for bob / mass block
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const getPos = (e: PointerEvent) => {
      const rect = canvas.getBoundingClientRect();
      return { x: e.clientX - rect.left, y: e.clientY - rect.top };
    };

    const onPointerDown = (e: PointerEvent) => {
      const pos = getPos(e);
      const sim = simRef.current;
      const s = stateRef.current;
      if (s.system === 'pendulum') {
        const dist = Math.hypot(pos.x - sim.bobX, pos.y - sim.bobY);
        if (dist <= sim.bobR + 24) {
          sim.isDragging = true;
          canvas.setPointerCapture(e.pointerId);
        }
      } else {
        if (Math.abs(pos.x - sim.springBlockX) <= 46 && Math.abs(pos.y - sim.springBlockY) <= 42) {
          sim.isDragging = true;
          canvas.setPointerCapture(e.pointerId);
        }
      }
    };

    const onPointerMove = (e: PointerEvent) => {
      const sim = simRef.current;
      const pos = getPos(e);
      const s = stateRef.current;

      if (!sim.isDragging) {
        const overTarget =
          s.system === 'pendulum'
            ? Math.hypot(pos.x - sim.bobX, pos.y - sim.bobY) <= sim.bobR + 24
            : Math.abs(pos.x - sim.springBlockX) <= 46 && Math.abs(pos.y - sim.springBlockY) <= 42;
        canvas.style.cursor = overTarget ? 'grab' : 'default';
        return;
      }

      canvas.style.cursor = 'grabbing';
      if (s.system === 'pendulum') {
        const dx = pos.x - sim.pivotX;
        const dy = Math.max(20, pos.y - sim.pivotY);
        const angleRad = Math.atan2(dx, dy) / 2.05;
        const deg = Math.min(15, Math.max(4, Math.abs((angleRad * 180) / Math.PI)));
        sim.phase = dx >= 0 ? 0 : Math.PI;
        onDragAmplitude('pendulum', Math.round(deg * 2) / 2);
      } else {
        const dxPx = pos.x - sim.springCenterX;
        const ampCm = Math.min(20, Math.max(4, Math.abs(dxPx / Math.max(1, sim.springPxPerCm))));
        sim.phase = dxPx >= 0 ? 0 : Math.PI;
        onDragAmplitude('spring', Math.round(ampCm * 2) / 2);
      }
    };

    const onPointerUp = (e: PointerEvent) => {
      if (simRef.current.isDragging) {
        simRef.current.isDragging = false;
        canvas.style.cursor = 'default';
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
  }, [onDragAmplitude]);

  // Main 60 FPS high-DPI render loop
  useEffect(() => {
    const container = containerRef.current;
    const canvas = canvasRef.current;
    if (!container || !canvas) return;

    let width = 800;
    let height = 640;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);

    const resize = () => {
      const rect = container.getBoundingClientRect();
      width = Math.max(320, rect.width);
      height = Math.max(520, rect.height);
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
    let lastFrameTime = performance.now();

    const render = (now: number) => {
      const rawDt = Math.min(0.05, Math.max(0, (now - lastFrameTime) / 1000));
      lastFrameTime = now;

      const s = stateRef.current;
      const pb = playbackRef.current;
      const tr = tRef.current;
      const sim = simRef.current;

      const omega = s.system === 'pendulum' ? Math.sqrt(s.gravity / s.length) : Math.sqrt(s.springK / s.mass);
      const period = (2 * Math.PI) / omega;
      const frequency = 1 / period;

      if (pb.isPlaying && !sim.isDragging) {
        const dt = rawDt * pb.speed;
        sim.time += dt;
        sim.phase += omega * dt;
      }

      const maxAmpM =
        s.system === 'pendulum'
          ? s.length * ((s.amplitudeDeg * Math.PI) / 180)
          : s.springAmplitudeCm / 100;

      const thetaRad = ((s.amplitudeDeg * Math.PI) / 180) * Math.cos(sim.phase);
      const x = maxAmpM * Math.cos(sim.phase);
      const v = -maxAmpM * omega * Math.sin(sim.phase);
      const a = -omega * omega * x;

      // Compute tight, closely-coupled geometry for apparatus + synchronized strip-chart directly below
      const eqCenterX = s.system === 'pendulum' ? width * 0.53 : width * 0.56;
      const splitY = s.system === 'pendulum' ? Math.round(height * 0.49) : Math.round(height * 0.36);

      // Compute current live horizontal pixel position of the bob/block
      let currentObjX = eqCenterX;
      let currentObjBottomY = splitY - 12;
      let maxExcursionPx = 100;

      if (s.system === 'pendulum') {
        const pivotY = 34;
        const maxRopePx = Math.min(splitY - 72, 224);
        const minRopePx = 68;
        const ropePx = minRopePx + ((s.length - 0.25) / (2.5 - 0.25)) * (maxRopePx - minRopePx);
        const visualScale = 2.05;
        const visualTheta = thetaRad * visualScale;
        const maxVisualTheta = ((s.amplitudeDeg * Math.PI) / 180) * visualScale;
        const bobR = 13 + ((s.mass - 0.1) / (5.0 - 0.1)) * 10;

        sim.pivotX = eqCenterX;
        sim.pivotY = pivotY;
        sim.ropePx = ropePx;
        sim.bobR = bobR;
        sim.bobX = eqCenterX + ropePx * Math.sin(visualTheta);
        sim.bobY = pivotY + ropePx * Math.cos(visualTheta);

        currentObjX = sim.bobX;
        currentObjBottomY = sim.bobY + bobR;
        maxExcursionPx = ropePx * Math.sin(maxVisualTheta);
      } else {
        const wallX = Math.max(48, width * 0.1);
        const maxTravelPx = Math.min((width - wallX - 108) * 0.38, 165);
        const pxPerCm = maxTravelPx / 20;
        const blockH = 42 + ((s.mass - 0.1) / 4.9) * 14;
        const trackY = splitY - 18;

        sim.springCenterX = eqCenterX;
        sim.springCenterY = trackY - blockH / 2 - 8;
        sim.springPxPerCm = pxPerCm;
        sim.springBlockX = eqCenterX + x * 100 * pxPerCm;
        sim.springBlockY = trackY - blockH / 2 - 8;

        currentObjX = sim.springBlockX;
        currentObjBottomY = trackY;
        maxExcursionPx = s.springAmplitudeCm * pxPerCm;
      }

      const currentDxPx = currentObjX - eqCenterX;

      // Record trace point with 1:1 horizontal pixel offset for razor-sharp visual sync
      const windowSec = Math.max(5.5, Math.min(9.5, period * 2.8));
      if ((pb.isPlaying && !sim.isDragging) || sim.trace.length === 0) {
        const lastPt = sim.trace[sim.trace.length - 1];
        if (!lastPt || sim.time - lastPt.t >= 0.012 || sim.trace.length === 0) {
          sim.trace.push({ t: sim.time, x, dxPx: currentDxPx });
          const cutoff = sim.time - windowSec;
          while (sim.trace.length > 2 && sim.trace[0].t < cutoff) {
            sim.trace.shift();
          }
        }
      } else if (sim.isDragging && sim.trace.length > 0) {
        // Keep the tip synced while user manually drags bob/block
        sim.trace[sim.trace.length - 1] = { t: sim.time, x, dxPx: currentDxPx };
      }

      // Push live telemetry smoothly at ~20 fps
      if (now - sim.lastTelemetryPush > 50) {
        sim.lastTelemetryPush = now;
        onTelemetry({
          time: sim.time,
          displacement: x,
          velocity: v,
          acceleration: a,
          angleDeg: (thetaRad * 180) / Math.PI,
          period,
          frequency,
          omega,
        });
      }

      const ctx = canvas.getContext('2d');
      if (!ctx) {
        rafId = requestAnimationFrame(render);
        return;
      }

      ctx.save();
      ctx.scale(dpr, dpr);

      // Clear background
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, width, height);

      // Chart region starts right below splitY with clean separation for title + axis labels
      const graphTopY = splitY + 36;
      const graphBottomY = height - 18;
      const graphLeftX = 56;
      const graphRightX = width - 22;

      // Subtle sky wash for the synchronized chart paper region
      ctx.fillStyle = '#f8fafc';
      ctx.fillRect(0, splitY, width, height - splitY);

      // Subtle apparatus lab grid
      ctx.strokeStyle = 'rgba(186, 230, 253, 0.32)';
      ctx.lineWidth = 1;
      const gridStep = 28;
      ctx.beginPath();
      for (let gx = 0; gx < width; gx += gridStep) {
        ctx.moveTo(gx, 0);
        ctx.lineTo(gx, splitY);
      }
      for (let gy = 0; gy < splitY; gy += gridStep) {
        ctx.moveTo(0, gy);
        ctx.lineTo(width, gy);
      }
      ctx.stroke();

      // =====================================================
      // CONTINUOUS VERTICAL SYNC RAILS (-A, 0, +A) SPANNING APPARATUS -> GRAPH
      // =====================================================
      // Main Equilibrium axis (x = 0) running uninterrupted from top apparatus straight through graph
      ctx.save();
      ctx.strokeStyle = '#94a3b8';
      ctx.lineWidth = 1.5;
      ctx.setLineDash([5, 5]);
      ctx.beginPath();
      ctx.moveTo(eqCenterX, s.system === 'pendulum' ? sim.pivotY : 30);
      ctx.lineTo(eqCenterX, graphBottomY);
      ctx.stroke();

      // Left (-A) and Right (+A) synchronized vertical amplitude guides
      ctx.strokeStyle = 'rgba(2, 132, 199, 0.25)';
      ctx.lineWidth = 1.2;
      ctx.setLineDash([4, 4]);
      const leftBoundX = eqCenterX - maxExcursionPx;
      const rightBoundX = eqCenterX + maxExcursionPx;
      ctx.beginPath();
      ctx.moveTo(leftBoundX, s.system === 'pendulum' ? sim.bobY : splitY - 68);
      ctx.lineTo(leftBoundX, graphBottomY);
      ctx.moveTo(rightBoundX, s.system === 'pendulum' ? sim.bobY : splitY - 68);
      ctx.lineTo(rightBoundX, graphBottomY);
      ctx.stroke();
      ctx.restore();

      // =====================================================
      // LIVE SYNCED LASER/STYLUS PROJECTION LINE (Bob/Block -> Graph Pen)
      // =====================================================
      ctx.save();
      ctx.strokeStyle = 'rgba(5, 150, 105, 0.72)';
      ctx.lineWidth = 2;
      ctx.setLineDash([4, 3]);
      ctx.beginPath();
      ctx.moveTo(currentObjX, currentObjBottomY);
      ctx.lineTo(currentObjX, graphTopY);
      ctx.stroke();
      ctx.restore();

      // =====================================================
      // TOP APPARATUS VIEW
      // =====================================================
      if (s.system === 'pendulum') {
        const pivotX = sim.pivotX;
        const pivotY = sim.pivotY;
        const ropePx = sim.ropePx;
        const bobX = sim.bobX;
        const bobY = sim.bobY;
        const bobR = sim.bobR;
        const visualTheta = thetaRad * 2.05;
        const maxVisualTheta = ((s.amplitudeDeg * Math.PI) / 180) * 2.05;
        const maxRopePx = Math.min(splitY - 72, 224);
        const minRopePx = 68;

        // Rigid suspension ceiling beam
        ctx.fillStyle = '#e0f2fe';
        ctx.strokeStyle = '#0284c7';
        ctx.lineWidth = 1.5;
        ctx.fillRect(pivotX - 92, 10, 184, 18);
        ctx.strokeRect(pivotX - 92, 10, 184, 18);

        ctx.strokeStyle = 'rgba(2, 132, 199, 0.35)';
        ctx.lineWidth = 1;
        ctx.beginPath();
        for (let hx = pivotX - 84; hx <= pivotX + 84; hx += 12) {
          ctx.moveTo(hx, 10);
          ctx.lineTo(hx - 9, 28);
        }
        ctx.stroke();

        // Calibrated Vertical Length Ruler on Left
        const rulerX = Math.max(52, width * 0.11);
        ctx.strokeStyle = '#64748b';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(rulerX, pivotY);
        ctx.lineTo(rulerX, pivotY + maxRopePx);
        ctx.stroke();

        ctx.font = '500 10px "IBM Plex Mono", monospace';
        ctx.fillStyle = '#475569';
        ctx.textAlign = 'right';
        ctx.textBaseline = 'middle';
        for (let mVal = 0.25; mVal <= 2.501; mVal += 0.25) {
          const frac = (mVal - 0.25) / (2.5 - 0.25);
          const ty = minRopePx + frac * (maxRopePx - minRopePx) + pivotY;
          const isMajor = Math.abs(mVal * 2 - Math.round(mVal * 2)) < 0.01;
          ctx.beginPath();
          ctx.moveTo(rulerX - (isMajor ? 8 : 4), ty);
          ctx.lineTo(rulerX, ty);
          ctx.stroke();
          if (isMajor) {
            ctx.fillText(`${mVal.toFixed(1)}m`, rulerX - 10, ty);
          }
        }

        // Highlight current L on ruler
        const currentLY = pivotY + ropePx;
        ctx.strokeStyle = '#059669';
        ctx.setLineDash([4, 4]);
        ctx.lineWidth = 1.25;
        ctx.beginPath();
        ctx.moveTo(rulerX, currentLY);
        ctx.lineTo(pivotX - 14, currentLY);
        ctx.stroke();
        ctx.setLineDash([]);

        ctx.fillStyle = '#059669';
        ctx.beginPath();
        ctx.moveTo(rulerX, currentLY);
        ctx.lineTo(rulerX + 7, currentLY - 4.5);
        ctx.lineTo(rulerX + 7, currentLY + 4.5);
        ctx.closePath();
        ctx.fill();

        ctx.font = '700 11px "IBM Plex Mono", monospace';
        ctx.textAlign = 'left';
        ctx.fillText(`L = ${s.length.toFixed(2)} m`, rulerX + 10, currentLY - 9);

        // Oscillation arc path
        ctx.save();
        ctx.strokeStyle = 'rgba(2, 132, 199, 0.38)';
        ctx.lineWidth = 2;
        ctx.setLineDash([4, 4]);
        ctx.beginPath();
        ctx.arc(pivotX, pivotY, ropePx, Math.PI / 2 - maxVisualTheta, Math.PI / 2 + maxVisualTheta);
        ctx.stroke();
        ctx.restore();

        // Angle sector near pivot
        ctx.save();
        ctx.fillStyle = 'rgba(5, 150, 105, 0.14)';
        ctx.beginPath();
        ctx.moveTo(pivotX, pivotY);
        const startA = Math.PI / 2;
        const endA = Math.PI / 2 - visualTheta;
        ctx.arc(pivotX, pivotY, 38, Math.min(startA, endA), Math.max(startA, endA));
        ctx.closePath();
        ctx.fill();
        ctx.restore();

        // Suspension cord
        ctx.strokeStyle = '#0f172a';
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.moveTo(pivotX, pivotY);
        ctx.lineTo(bobX, bobY);
        ctx.stroke();

        // Pivot pin
        ctx.fillStyle = '#0284c7';
        ctx.beginPath();
        ctx.arc(pivotX, pivotY, 5.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 2;
        ctx.stroke();

        // Metallic spherical bob
        const bobGrad = ctx.createRadialGradient(
          bobX - bobR * 0.32,
          bobY - bobR * 0.32,
          bobR * 0.12,
          bobX,
          bobY,
          bobR
        );
        bobGrad.addColorStop(0, '#f0f9ff');
        bobGrad.addColorStop(0.35, '#38bdf8');
        bobGrad.addColorStop(0.85, '#0369a1');
        bobGrad.addColorStop(1, '#0c4a6e');

        ctx.save();
        ctx.shadowColor = 'rgba(2, 132, 199, 0.24)';
        ctx.shadowBlur = 9;
        ctx.shadowOffsetY = 3;
        ctx.fillStyle = bobGrad;
        ctx.beginPath();
        ctx.arc(bobX, bobY, bobR, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();

        ctx.strokeStyle = '#0f172a';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.arc(bobX, bobY, bobR, 0, Math.PI * 2);
        ctx.stroke();

        ctx.font = '700 10px "IBM Plex Mono", monospace';
        ctx.fillStyle = '#ffffff';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(`${s.mass.toFixed(1)}kg`, bobX, bobY);

        // Velocity & Restoring Acceleration vectors
        if (s.showVectors) {
          const maxV = Math.max(0.01, maxAmpM * omega);
          const maxA = Math.max(0.01, maxAmpM * omega * omega);
          const vecMaxLen = Math.min(86, width * 0.13);

          const tx = Math.cos(visualTheta);
          const ty = -Math.sin(visualTheta);
          const nx = Math.sin(visualTheta);
          const ny = Math.cos(visualTheta);

          const vLen = (v / maxV) * vecMaxLen;
          const aLen = (a / maxA) * vecMaxLen;

          drawArrow(
            ctx,
            bobX + nx * (bobR + 7),
            bobY + ny * (bobR + 7),
            bobX + nx * (bobR + 7) + tx * vLen,
            bobY + ny * (bobR + 7) + ty * vLen,
            '#059669',
            'v',
            12
          );

          drawArrow(
            ctx,
            bobX - nx * (bobR + 7),
            bobY - ny * (bobR + 7),
            bobX - nx * (bobR + 7) + tx * aLen,
            bobY - ny * (bobR + 7) + ty * aLen,
            '#e11d48',
            'a',
            -12
          );
        }

        // Top-right gravity readout
        const preset = GRAVITY_PRESETS.find((p) => p.id === s.gravityId);
        const gLabel = preset
          ? langRef.current === 'bn'
            ? preset.labelBn
            : preset.labelEn
          : `g = ${s.gravity.toFixed(2)}`;
        ctx.font = '600 12px "Plus Jakarta Sans", "Hind Siliguri", sans-serif';
        ctx.fillStyle = '#0f172a';
        ctx.textAlign = 'right';
        ctx.fillText(`g = ${gLabel} m/s²`, width - 16, 22);
        ctx.font = '500 11px "Plus Jakarta Sans", "Hind Siliguri", sans-serif';
        ctx.fillStyle = '#64748b';
        ctx.fillText(tr.shm.pendulumDragHint, width - 16, 39);
      } else {
        // =====================================================
        // MODE B: HORIZONTAL MASS-SPRING OSCILLATOR (RIGHT ABOVE CHART)
        // =====================================================
        const wallX = Math.max(48, width * 0.1);
        const trackY = splitY - 18;
        const centerX = eqCenterX;
        const pxPerCm = sim.springPxPerCm;
        const blockW = 48 + ((s.mass - 0.1) / 4.9) * 24;
        const blockH = 42 + ((s.mass - 0.1) / 4.9) * 14;
        const blockCenterX = sim.springBlockX;
        const blockTopY = trackY - blockH - 8;

        // Rigid anchor wall
        ctx.fillStyle = '#e0f2fe';
        ctx.strokeStyle = '#0284c7';
        ctx.lineWidth = 2;
        ctx.fillRect(wallX - 22, trackY - 82, 22, 92);
        ctx.strokeRect(wallX - 22, trackY - 82, 22, 92);

        ctx.strokeStyle = 'rgba(2, 132, 199, 0.35)';
        ctx.lineWidth = 1;
        ctx.beginPath();
        for (let hy = trackY - 74; hy <= trackY + 4; hy += 11) {
          ctx.moveTo(wallX - 22, hy);
          ctx.lineTo(wallX, hy - 11);
        }
        ctx.stroke();

        // Frictionless rail right above the chart
        ctx.fillStyle = '#e2e8f0';
        ctx.fillRect(wallX, trackY, width - wallX - 22, 10);
        ctx.strokeStyle = '#64748b';
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.moveTo(wallX, trackY);
        ctx.lineTo(width - 22, trackY);
        ctx.stroke();

        // Calibrated cm ruler ticks along track
        ctx.font = '500 10px "IBM Plex Mono", monospace';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'bottom';
        for (let cm = -20; cm <= 20; cm += 5) {
          const rx = centerX + cm * pxPerCm;
          if (rx > wallX + 12 && rx < width - 26) {
            ctx.strokeStyle = cm === 0 ? '#059669' : '#94a3b8';
            ctx.lineWidth = cm === 0 ? 1.8 : 1;
            ctx.beginPath();
            ctx.moveTo(rx, trackY);
            ctx.lineTo(rx, trackY + 10);
            ctx.stroke();
          }
        }

        // Realistic helical coil spring
        const springStartX = wallX;
        const springEndX = blockCenterX - blockW / 2;
        const springMidY = blockTopY + blockH / 2;
        const coils = 13;
        const lead = 14;
        const usableLen = Math.max(20, springEndX - springStartX - lead * 2);
        const coilAmp = 14;

        ctx.save();
        ctx.strokeStyle = '#334155';
        ctx.lineWidth = 2.6;
        ctx.lineJoin = 'round';
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(springStartX, springMidY);
        ctx.lineTo(springStartX + lead, springMidY);
        for (let i = 0; i < coils; i++) {
          const segStart = springStartX + lead + (i / coils) * usableLen;
          const segW = usableLen / coils;
          ctx.lineTo(segStart + segW * 0.25, springMidY - coilAmp);
          ctx.lineTo(segStart + segW * 0.75, springMidY + coilAmp);
          ctx.lineTo(segStart + segW, springMidY);
        }
        ctx.lineTo(springEndX, springMidY);
        ctx.stroke();
        ctx.restore();

        ctx.font = '600 11px "IBM Plex Mono", monospace';
        ctx.fillStyle = '#0369a1';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(`k = ${s.springK} N/m`, (springStartX + springEndX) / 2, springMidY - 23);

        // Bearing rollers
        const wheelY = trackY - 4;
        ctx.fillStyle = '#475569';
        ctx.beginPath();
        ctx.arc(blockCenterX - blockW * 0.28, wheelY, 4.5, 0, Math.PI * 2);
        ctx.arc(blockCenterX + blockW * 0.28, wheelY, 4.5, 0, Math.PI * 2);
        ctx.fill();

        // Metallic sliding mass block
        const blkGrad = ctx.createLinearGradient(blockCenterX - blockW / 2, blockTopY, blockCenterX - blockW / 2, blockTopY + blockH);
        blkGrad.addColorStop(0, '#38bdf8');
        blkGrad.addColorStop(0.5, '#0284c7');
        blkGrad.addColorStop(1, '#0369a1');

        ctx.save();
        ctx.shadowColor = 'rgba(2, 132, 199, 0.22)';
        ctx.shadowBlur = 9;
        ctx.shadowOffsetY = 3;
        ctx.fillStyle = blkGrad;
        ctx.beginPath();
        ctx.roundRect(blockCenterX - blockW / 2, blockTopY, blockW, blockH, 8);
        ctx.fill();
        ctx.restore();

        ctx.strokeStyle = '#0f172a';
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.roundRect(blockCenterX - blockW / 2, blockTopY, blockW, blockH, 8);
        ctx.stroke();

        ctx.font = '700 12px "IBM Plex Mono", monospace';
        ctx.fillStyle = '#ffffff';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(`${s.mass.toFixed(1)} kg`, blockCenterX, blockTopY + blockH / 2);

        // Attached mechanical stylus rod connecting bottom of block to the chart pen
        ctx.strokeStyle = '#059669';
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.moveTo(blockCenterX, blockTopY + blockH);
        ctx.lineTo(blockCenterX, trackY + 6);
        ctx.stroke();

        if (s.showVectors) {
          const maxV = Math.max(0.01, maxAmpM * omega);
          const maxA = Math.max(0.01, maxAmpM * omega * omega);
          const vecMaxLen = Math.min(92, width * 0.14);

          const vLen = (v / maxV) * vecMaxLen;
          const aLen = (a / maxA) * vecMaxLen;

          drawArrow(ctx, blockCenterX, blockTopY - 14, blockCenterX + vLen, blockTopY - 14, '#059669', 'v', -12);
          drawArrow(ctx, blockCenterX, blockTopY - 36, blockCenterX + aLen, blockTopY - 36, '#e11d48', 'a', -12);
        }

        ctx.font = '500 11px "Plus Jakarta Sans", "Hind Siliguri", sans-serif';
        ctx.fillStyle = '#64748b';
        ctx.textAlign = 'right';
        ctx.fillText(tr.shm.springDragHint, width - 16, 22);
      }

      // Vector legend (top-left)
      if (s.showVectors) {
        ctx.save();
        ctx.font = '600 11px "Plus Jakarta Sans", "Hind Siliguri", sans-serif';
        ctx.textAlign = 'left';
        ctx.textBaseline = 'middle';
        ctx.fillStyle = '#059669';
        ctx.fillRect(14, 16, 13, 3);
        ctx.fillText(tr.shm.velocityVector, 33, 18);
        ctx.fillStyle = '#e11d48';
        ctx.fillRect(14, 33, 13, 3);
        ctx.fillText(tr.shm.accelVector, 33, 35);
        ctx.restore();
      }

      // =====================================================
      // SHARED DISPLACEMENT AXIS DIVIDER & SYNCHRONIZED VERTICAL x − t CHART
      // =====================================================
      ctx.strokeStyle = '#bae6fd';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(0, splitY);
      ctx.lineTo(width, splitY);
      ctx.stroke();

      // Displacement axis line at graphTopY (direct 1:1 x-coordinate ruler)
      ctx.strokeStyle = '#64748b';
      ctx.lineWidth = 1.3;
      ctx.beginPath();
      ctx.moveTo(graphLeftX, graphTopY);
      ctx.lineTo(graphRightX, graphTopY);
      ctx.moveTo(graphLeftX, graphTopY);
      ctx.lineTo(graphLeftX, graphBottomY);
      ctx.stroke();

      // -A, 0, +A labels along the shared top displacement axis
      ctx.font = '700 10px "IBM Plex Mono", monospace';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'bottom';
      ctx.fillStyle = '#0284c7';
      ctx.fillText('-A', leftBoundX, graphTopY - 4);
      ctx.fillStyle = '#0f172a';
      ctx.fillText('x = 0', eqCenterX, graphTopY - 4);
      ctx.fillStyle = '#0284c7';
      ctx.fillText('+A', rightBoundX, graphTopY - 4);

      // Chart Title (top-left of graph area)
      ctx.font = '700 11px "Plus Jakarta Sans", "Hind Siliguri", sans-serif';
      ctx.fillStyle = '#0f172a';
      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
      ctx.fillText(tr.shm.xtPlotTitle, 14, splitY + 12);

      // Map time -> vertical Y (t = sim.time at graphTopY, older times scroll smoothly downward)
      const mapTimeToY = (tVal: number) =>
        graphTopY + ((sim.time - tVal) / windowSec) * (graphBottomY - graphTopY);

      // Horizontal scrolling 1-second time gridlines + labels on left axis
      ctx.font = '500 10px "IBM Plex Mono", monospace';
      ctx.textAlign = 'right';
      ctx.textBaseline = 'middle';
      const firstSec = Math.ceil(sim.time - windowSec);
      const lastSec = Math.floor(sim.time);
      for (let sec = firstSec; sec <= lastSec; sec++) {
        const gy = mapTimeToY(sec);
        if (gy >= graphTopY + 8 && gy <= graphBottomY - 4) {
          ctx.strokeStyle = 'rgba(148, 163, 184, 0.24)';
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.moveTo(graphLeftX, gy);
          ctx.lineTo(graphRightX, gy);
          ctx.stroke();

          ctx.fillStyle = '#64748b';
          ctx.fillText(`${sec}s`, graphLeftX - 7, gy);
        }
      }

      // Time axis label at bottom-left
      ctx.font = '700 10px "IBM Plex Mono", monospace';
      ctx.fillStyle = '#475569';
      ctx.textAlign = 'right';
      ctx.fillText('t ↓', graphLeftX - 7, graphBottomY - 2);

      // Draw the live synced sinusoidal trace flowing directly down from the oscillating bob/block!
      if (sim.trace.length > 1) {
        // Subtle shaded wave fill toward equilibrium axis
        ctx.fillStyle = 'rgba(2, 132, 199, 0.08)';
        ctx.beginPath();
        const firstPt = sim.trace[sim.trace.length - 1];
        ctx.moveTo(eqCenterX, mapTimeToY(firstPt.t));
        for (let i = sim.trace.length - 1; i >= 0; i--) {
          const pt = sim.trace[i];
          ctx.lineTo(eqCenterX + pt.dxPx, mapTimeToY(pt.t));
        }
        const oldestPt = sim.trace[0];
        ctx.lineTo(eqCenterX, mapTimeToY(oldestPt.t));
        ctx.closePath();
        ctx.fill();

        // Crisp sky-blue sinusoidal curve
        ctx.strokeStyle = '#0284c7';
        ctx.lineWidth = 2.8;
        ctx.lineJoin = 'round';
        ctx.beginPath();
        for (let i = sim.trace.length - 1; i >= 0; i--) {
          const pt = sim.trace[i];
          const px = eqCenterX + pt.dxPx;
          const py = mapTimeToY(pt.t);
          if (i === sim.trace.length - 1) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        }
        ctx.stroke();

        // Detect two consecutive positive (+A) peaks to draw a vertical emerald Time Period (T) caliper
        const peaks: TracePoint[] = [];
        for (let i = 1; i < sim.trace.length - 1; i++) {
          const prev = sim.trace[i - 1].x;
          const curr = sim.trace[i].x;
          const next = sim.trace[i + 1].x;
          if (curr > maxAmpM * 0.55 && curr >= prev && curr > next) {
            peaks.push(sim.trace[i]);
          }
        }
        if (peaks.length >= 2) {
          const pNew = peaks[peaks.length - 1];
          const pOld = peaks[peaks.length - 2];
          const y1 = mapTimeToY(pNew.t);
          const y2 = mapTimeToY(pOld.t);
          const peakX1 = eqCenterX + pNew.dxPx;
          const peakX2 = eqCenterX + pOld.dxPx;
          const bracketX = Math.min(graphRightX - 42, Math.max(peakX1, peakX2) + 22);

          if (y1 > graphTopY + 6 && y2 < graphBottomY - 6 && y2 - y1 > 22) {
            ctx.save();
            ctx.strokeStyle = '#059669';
            ctx.fillStyle = '#059669';
            ctx.lineWidth = 1.75;

            // Extension lines from the two consecutive peaks to the caliper bar
            ctx.setLineDash([3, 3]);
            ctx.beginPath();
            ctx.moveTo(peakX1, y1);
            ctx.lineTo(bracketX, y1);
            ctx.moveTo(peakX2, y2);
            ctx.lineTo(bracketX, y2);
            ctx.stroke();
            ctx.setLineDash([]);

            // Vertical caliper stem with arrow heads
            ctx.beginPath();
            ctx.moveTo(bracketX, y1);
            ctx.lineTo(bracketX, y2);
            ctx.stroke();

            // Top arrow
            ctx.beginPath();
            ctx.moveTo(bracketX, y1);
            ctx.lineTo(bracketX - 4, y1 + 7);
            ctx.lineTo(bracketX + 4, y1 + 7);
            ctx.closePath();
            ctx.fill();

            // Bottom arrow
            ctx.beginPath();
            ctx.moveTo(bracketX, y2);
            ctx.lineTo(bracketX - 4, y2 - 7);
            ctx.lineTo(bracketX + 4, y2 - 7);
            ctx.closePath();
            ctx.fill();

            // Peak dots
            ctx.beginPath();
            ctx.arc(peakX1, y1, 3.8, 0, Math.PI * 2);
            ctx.arc(peakX2, y2, 3.8, 0, Math.PI * 2);
            ctx.fill();

            // T badge
            const label = `T = ${period.toFixed(2)}s`;
            ctx.font = '700 11px "IBM Plex Mono", monospace';
            const lw = ctx.measureText(label).width + 10;
            const midBracketY = (y1 + y2) / 2;
            const badgeX = Math.min(graphRightX - lw / 2 - 2, bracketX + lw / 2 + 6);
            ctx.fillStyle = '#ecfdf5';
            ctx.strokeStyle = '#059669';
            ctx.lineWidth = 1.2;
            ctx.beginPath();
            ctx.roundRect(badgeX - lw / 2, midBracketY - 9, lw, 18, 5);
            ctx.fill();
            ctx.stroke();

            ctx.fillStyle = '#047857';
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.fillText(label, badgeX, midBracketY + 0.5);
            ctx.restore();
          }
        }
      }

      // Live glowing stylus/pen head directly synced under the bob/mass block at graphTopY
      ctx.fillStyle = 'rgba(5, 150, 105, 0.26)';
      ctx.beginPath();
      ctx.arc(currentObjX, graphTopY, 11, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#059669';
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.arc(currentObjX, graphTopY, 5.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Compact live displacement readout right next to pen head
      const xCmStr = `${x * 100 >= 0 ? '+' : ''}${(x * 100).toFixed(1)}cm`;
      ctx.font = '700 10px "IBM Plex Mono", monospace';
      ctx.fillStyle = '#047857';
      ctx.textAlign = currentDxPx >= 0 ? 'left' : 'right';
      ctx.textBaseline = 'middle';
      ctx.fillText(xCmStr, currentObjX + (currentDxPx >= 0 ? 12 : -12), graphTopY + 12);

      ctx.restore();
      rafId = requestAnimationFrame(render);
    };

    rafId = requestAnimationFrame(render);

    return () => {
      cancelAnimationFrame(rafId);
      ro.disconnect();
    };
  }, [onTelemetry]);

  return (
    <div ref={containerRef} className="relative w-full h-full min-h-[540px] select-none overflow-hidden rounded-2xl">
      <canvas ref={canvasRef} className="block w-full h-full touch-none" />
    </div>
  );
};
