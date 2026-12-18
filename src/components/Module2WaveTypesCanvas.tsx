import React, { useEffect, useRef } from 'react';
import { Translations } from '../i18n';
import { PlaybackState, WaveTypesState } from '../types';

interface Module2WaveTypesCanvasProps {
  state: WaveTypesState;
  playback: PlaybackState;
  stepSignal: number;
  resetSignal: number;
  t: Translations;
}

function drawTag(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  text: string,
  bg: string,
  border: string,
  fg: string
) {
  ctx.save();
  ctx.font = '700 11px "Plus Jakarta Sans", "Hind Siliguri", sans-serif';
  const tw = ctx.measureText(text).width + 14;
  const th = 20;
  ctx.fillStyle = bg;
  ctx.strokeStyle = border;
  ctx.lineWidth = 1.25;
  ctx.beginPath();
  ctx.roundRect(x - tw / 2, y - th / 2, tw, th, 6);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = fg;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, x, y + 0.5);
  ctx.restore();
}

export const Module2WaveTypesCanvas: React.FC<Module2WaveTypesCanvasProps> = ({
  state,
  playback,
  stepSignal,
  resetSignal,
  t,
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
    phaseTime: 0,
  });

  useEffect(() => {
    simRef.current.phaseTime = 0;
  }, [resetSignal]);

  useEffect(() => {
    if (stepSignal === 0) return;
    simRef.current.phaseTime += 0.05;
  }, [stepSignal]);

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

      if (pb.isPlaying) {
        simRef.current.phaseTime += rawDt * pb.speed;
      }

      const time = simRef.current.phaseTime;
      const omega = 2 * Math.PI * s.frequency;
      const domainMeters = 10.0;
      const k = (2 * Math.PI) / s.wavelength;

      const ctx = canvas.getContext('2d');
      if (!ctx) {
        rafId = requestAnimationFrame(render);
        return;
      }

      ctx.save();
      ctx.scale(dpr, dpr);

      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, width, height);

      const padX = 36;
      const trackW = width - padX * 2;
      const mapMeterToX = (m: number) => padX + (m / domainMeters) * trackW;

      const drawTransverseTrack = (topY: number, bandH: number) => {
        const midY = topY + bandH * 0.54;
        const maxAmpPx = Math.min(bandH * 0.28, 74);
        const ampPx = (s.amplitude / 2.0) * maxAmpPx;

        // Subtle grid
        ctx.strokeStyle = 'rgba(186, 230, 253, 0.35)';
        ctx.lineWidth = 1;
        ctx.beginPath();
        for (let m = 0; m <= 10; m++) {
          const gx = mapMeterToX(m);
          ctx.moveTo(gx, topY + 34);
          ctx.lineTo(gx, topY + bandH - 14);
        }
        ctx.stroke();

        // Track Title & Propagation Arrow
        ctx.font = '700 13px "Plus Jakarta Sans", "Hind Siliguri", sans-serif';
        ctx.fillStyle = '#0f172a';
        ctx.textAlign = 'left';
        ctx.textBaseline = 'middle';
        ctx.fillText(tr.waves.transverseTitle, 18, topY + 20);

        ctx.font = '600 11px "Plus Jakarta Sans", "Hind Siliguri", sans-serif';
        ctx.fillStyle = '#0284c7';
        ctx.textAlign = 'right';
        ctx.fillText(tr.waves.waveDirection, width - 18, topY + 20);

        // Equilibrium dashed centerline
        ctx.strokeStyle = '#94a3b8';
        ctx.lineWidth = 1.25;
        ctx.setLineDash([6, 5]);
        ctx.beginPath();
        ctx.moveTo(padX, midY);
        ctx.lineTo(padX + trackW, midY);
        ctx.stroke();
        ctx.setLineDash([]);

        // Smooth continuous wave curve
        ctx.strokeStyle = 'rgba(2, 132, 199, 0.45)';
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        const curveSamples = 180;
        for (let i = 0; i <= curveSamples; i++) {
          const xm = (i / curveSamples) * domainMeters;
          const px = mapMeterToX(xm);
          const py = midY - ampPx * Math.sin(k * xm - omega * time);
          if (i === 0) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        }
        ctx.stroke();

        // Coupled vertical beads on dashed guide rails
        const numBeads = 37;
        const tracerIdx = Math.floor(numBeads / 2);

        for (let i = 0; i < numBeads; i++) {
          const xm = (i / (numBeads - 1)) * domainMeters;
          const px = mapMeterToX(xm);
          const disp = Math.sin(k * xm - omega * time);
          const py = midY - ampPx * disp;
          const isTracer = s.spotlightParticle && i === tracerIdx;

          // Dashed vertical guide rail
          ctx.save();
          ctx.strokeStyle = isTracer ? 'rgba(5, 150, 105, 0.55)' : 'rgba(148, 163, 184, 0.28)';
          ctx.lineWidth = isTracer ? 2 : 1;
          ctx.setLineDash(isTracer ? [4, 3] : [3, 4]);
          ctx.beginPath();
          ctx.moveTo(px, midY - ampPx - (isTracer ? 10 : 4));
          ctx.lineTo(px, midY + ampPx + (isTracer ? 10 : 4));
          ctx.stroke();
          ctx.restore();

          if (isTracer) {
            // Draw 90-degree perpendicular square marker at equilibrium
            ctx.strokeStyle = '#059669';
            ctx.lineWidth = 1.5;
            ctx.strokeRect(px, midY - 10, 10, 10);

            // End caps showing oscillation limits
            ctx.fillStyle = '#059669';
            ctx.fillRect(px - 6, midY - ampPx - 1, 12, 2);
            ctx.fillRect(px - 6, midY + ampPx - 1, 12, 2);

            // Vertical velocity vector arrow on tracer bead
            const vySign = -Math.cos(k * xm - omega * time); // d/dt sin(kx - wt) = -w cos(...)
            const arrowLen = -vySign * 26; // canvas Y is downward
            if (Math.abs(arrowLen) > 4) {
              ctx.strokeStyle = '#047857';
              ctx.lineWidth = 2.5;
              ctx.beginPath();
              ctx.moveTo(px + 14, py);
              ctx.lineTo(px + 14, py + arrowLen);
              ctx.stroke();
              const dir = Math.sign(arrowLen);
              ctx.fillStyle = '#047857';
              ctx.beginPath();
              ctx.moveTo(px + 14, py + arrowLen + dir * 5);
              ctx.lineTo(px + 10, py + arrowLen - dir * 2);
              ctx.lineTo(px + 18, py + arrowLen - dir * 2);
              ctx.closePath();
              ctx.fill();
            }

            // Emerald glowing halo
            ctx.fillStyle = 'rgba(5, 150, 105, 0.22)';
            ctx.beginPath();
            ctx.arc(px, py, 14, 0, Math.PI * 2);
            ctx.fill();

            ctx.fillStyle = '#059669';
            ctx.strokeStyle = '#ffffff';
            ctx.lineWidth = 2.5;
            ctx.beginPath();
            ctx.arc(px, py, 8, 0, Math.PI * 2);
            ctx.fill();
            ctx.stroke();

            // 90 deg caption below tracer rail
            ctx.font = '700 11px "Plus Jakarta Sans", "Hind Siliguri", sans-serif';
            ctx.fillStyle = '#047857';
            ctx.textAlign = 'center';
            ctx.fillText(tr.waves.particleMotion90, px, midY + ampPx + 24);
          } else {
            ctx.fillStyle = '#0284c7';
            ctx.strokeStyle = '#ffffff';
            ctx.lineWidth = 1.5;
            ctx.beginPath();
            ctx.arc(px, py, 5, 0, Math.PI * 2);
            ctx.fill();
            ctx.stroke();
          }
        }

        // Dynamic Crest & Trough labels tracking traveling peaks
        if (s.showLabels) {
          // Find a crest in [1.2, 8.8] m: k*x - omega*t = pi/2 + 2*pi*n
          const phaseShift = omega * time;
          const nCrest = Math.ceil((k * 1.2 - phaseShift - Math.PI / 2) / (2 * Math.PI));
          const crestM = (phaseShift + Math.PI / 2 + 2 * Math.PI * nCrest) / k;
          if (crestM >= 0.8 && crestM <= 9.2) {
            const cx = mapMeterToX(crestM);
            const cy = midY - ampPx;
            ctx.strokeStyle = '#0284c7';
            ctx.lineWidth = 1.4;
            ctx.beginPath();
            ctx.moveTo(cx, cy - 4);
            ctx.lineTo(cx, cy - 18);
            ctx.stroke();
            drawTag(ctx, cx, cy - 28, tr.waves.crest, '#e0f2fe', '#0284c7', '#0369a1');
          }

          // Find a trough in [1.2, 8.8] m: k*x - omega*t = 3*pi/2 + 2*pi*n
          const nTrough = Math.ceil((k * 1.2 - phaseShift - (3 * Math.PI) / 2) / (2 * Math.PI));
          const troughM = (phaseShift + (3 * Math.PI) / 2 + 2 * Math.PI * nTrough) / k;
          if (troughM >= 0.8 && troughM <= 9.2) {
            const tx = mapMeterToX(troughM);
            const ty = midY + ampPx;
            ctx.strokeStyle = '#e11d48';
            ctx.lineWidth = 1.4;
            ctx.beginPath();
            ctx.moveTo(tx, ty + 4);
            ctx.lineTo(tx, ty + 18);
            ctx.stroke();
            drawTag(ctx, tx, ty + 28, tr.waves.trough, '#fff1f2', '#fb7185', '#be123c');
          }
        }
      };

      const drawLongitudinalTrack = (topY: number, bandH: number) => {
        const tubeTop = topY + 52;
        const tubeBottom = topY + bandH - 46;
        const tubeH = Math.max(76, tubeBottom - tubeTop);
        const tubeMidY = (tubeTop + tubeBottom) / 2;

        // Track Title & Propagation Arrow
        ctx.font = '700 13px "Plus Jakarta Sans", "Hind Siliguri", sans-serif';
        ctx.fillStyle = '#0f172a';
        ctx.textAlign = 'left';
        ctx.textBaseline = 'middle';
        ctx.fillText(tr.waves.longitudinalTitle, 18, topY + 20);

        ctx.font = '600 11px "Plus Jakarta Sans", "Hind Siliguri", sans-serif';
        ctx.fillStyle = '#0284c7';
        ctx.textAlign = 'right';
        ctx.fillText(tr.waves.waveDirection, width - 18, topY + 20);

        // Acoustic tube background
        ctx.fillStyle = '#f8fafc';
        ctx.strokeStyle = '#bae6fd';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.roundRect(padX - 8, tubeTop, trackW + 16, tubeH, 10);
        ctx.fill();
        ctx.stroke();

        // Volumetric Compression / Rarefaction density bands inside tube
        // Displacement u(x,t) = A_L * sin(k*x - omega*t)
        // Compression occurs where -du/dx is maximum => -cos(k*x - omega*t) > 0 => cos(k*x - omega*t) < 0
        const slices = 90;
        const sliceW = trackW / slices;
        for (let i = 0; i < slices; i++) {
          const xm = ((i + 0.5) / slices) * domainMeters;
          const compression = -Math.cos(k * xm - omega * time); // +1 at compression, -1 at rarefaction
          if (compression > 0) {
            const alpha = compression * 0.16 * (s.amplitude / 2.0 + 0.35);
            ctx.fillStyle = `rgba(2, 132, 199, ${alpha.toFixed(3)})`;
            ctx.fillRect(padX + i * sliceW, tubeTop + 1, sliceW + 0.8, tubeH - 2);
          }
        }

        // Longitudinal particle grid
        const numCols = 35;
        const numRows = bandH > 320 ? 7 : 5;
        const tracerCol = Math.floor(numCols / 2);
        const tracerRow = Math.floor(numRows / 2);

        // Clamp horizontal amplitude so adjacent columns compress crisply without overlapping chaotically
        const colSpacingPx = trackW / (numCols - 1);
        const maxLongAmpPx = Math.min(colSpacingPx * 1.15, (s.wavelength / domainMeters) * trackW * 0.125);
        const ampPx = (s.amplitude / 2.0) * maxLongAmpPx;

        for (let c = 0; c < numCols; c++) {
          const xm = (c / (numCols - 1)) * domainMeters;
          const eqX = mapMeterToX(xm);
          const dispPx = ampPx * Math.sin(k * xm - omega * time);
          const curX = eqX + dispPx;
          const isTracerCol = s.spotlightParticle && c === tracerCol;

          // Subtle equilibrium line for each column
          ctx.save();
          ctx.strokeStyle = isTracerCol ? 'rgba(5, 150, 105, 0.55)' : 'rgba(148, 163, 184, 0.22)';
          ctx.lineWidth = isTracerCol ? 1.75 : 1;
          ctx.setLineDash([3, 3]);
          ctx.beginPath();
          ctx.moveTo(eqX, tubeTop + 6);
          ctx.lineTo(eqX, tubeBottom - 6);
          ctx.stroke();
          ctx.restore();

          // Horizontal local oscillation bracket for spotlight particle
          if (isTracerCol) {
            const pyCenter = tubeTop + ((tracerRow + 0.5) / numRows) * tubeH;
            ctx.strokeStyle = '#059669';
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.moveTo(eqX - ampPx, pyCenter);
            ctx.lineTo(eqX + ampPx, pyCenter);
            ctx.moveTo(eqX - ampPx, pyCenter - 7);
            ctx.lineTo(eqX - ampPx, pyCenter + 7);
            ctx.moveTo(eqX + ampPx, pyCenter - 7);
            ctx.lineTo(eqX + ampPx, pyCenter + 7);
            ctx.stroke();
          }

          for (let r = 0; r < numRows; r++) {
            const py = tubeTop + ((r + 0.5) / numRows) * tubeH;
            const isHeroBead = isTracerCol && r === tracerRow;

            if (isHeroBead) {
              ctx.fillStyle = 'rgba(5, 150, 105, 0.25)';
              ctx.beginPath();
              ctx.arc(curX, py, 14, 0, Math.PI * 2);
              ctx.fill();

              ctx.fillStyle = '#059669';
              ctx.strokeStyle = '#ffffff';
              ctx.lineWidth = 2.5;
              ctx.beginPath();
              ctx.arc(curX, py, 8, 0, Math.PI * 2);
              ctx.fill();
              ctx.stroke();

              // Horizontal velocity arrow above tracer bead
              const vxDir = -Math.cos(k * xm - omega * time);
              const arrowLen = vxDir * 24;
              if (Math.abs(arrowLen) > 4) {
                ctx.strokeStyle = '#047857';
                ctx.lineWidth = 2.4;
                ctx.beginPath();
                ctx.moveTo(curX, py - 15);
                ctx.lineTo(curX + arrowLen, py - 15);
                ctx.stroke();
                const dir = Math.sign(arrowLen);
                ctx.fillStyle = '#047857';
                ctx.beginPath();
                ctx.moveTo(curX + arrowLen + dir * 5, py - 15);
                ctx.lineTo(curX + arrowLen - dir * 2, py - 19);
                ctx.lineTo(curX + arrowLen - dir * 2, py - 11);
                ctx.closePath();
                ctx.fill();
              }
            } else if (isTracerCol) {
              ctx.fillStyle = '#10b981';
              ctx.beginPath();
              ctx.arc(curX, py, 4.5, 0, Math.PI * 2);
              ctx.fill();
            } else {
              // Darken slightly in compression zones
              const density = -Math.cos(k * xm - omega * time);
              ctx.fillStyle = density > 0.25 ? '#0369a1' : '#38bdf8';
              ctx.beginPath();
              ctx.arc(curX, py, 4, 0, Math.PI * 2);
              ctx.fill();
            }
          }

          if (isTracerCol) {
            ctx.font = '700 11px "Plus Jakarta Sans", "Hind Siliguri", sans-serif';
            ctx.fillStyle = '#047857';
            ctx.textAlign = 'center';
            ctx.fillText(tr.waves.particleMotion0, eqX, tubeBottom + 24);
          }
        }

        // Dynamic Compression & Rarefaction traveling labels
        if (s.showLabels) {
          const phaseShift = omega * time;
          // Compression peak: cos(kx - wt) = -1 => kx - wt = pi + 2*pi*n
          const nComp = Math.ceil((k * 1.1 - phaseShift - Math.PI) / (2 * Math.PI));
          const compM = (phaseShift + Math.PI + 2 * Math.PI * nComp) / k;
          if (compM >= 0.8 && compM <= 9.2) {
            const cx = mapMeterToX(compM);
            drawTag(ctx, cx, tubeTop - 13, tr.waves.compression, '#e0f2fe', '#0284c7', '#0369a1');
          }

          // Rarefaction peak: cos(kx - wt) = +1 => kx - wt = 2*pi*n
          const nRare = Math.ceil((k * 1.1 - phaseShift) / (2 * Math.PI));
          const rareM = (phaseShift + 2 * Math.PI * nRare) / k;
          if (rareM >= 0.8 && rareM <= 9.2) {
            const rx = mapMeterToX(rareM);
            drawTag(ctx, rx, tubeTop - 13, tr.waves.rarefaction, '#fff7ed', '#fb923c', '#c2410c');
          }
        }

        // Subtle center guide axis text
        void tubeMidY;
      };

      if (s.displayMode === 'dual') {
        const halfH = Math.round(height / 2);
        drawTransverseTrack(0, halfH);

        ctx.strokeStyle = '#bae6fd';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(0, halfH);
        ctx.lineTo(width, halfH);
        ctx.stroke();

        drawLongitudinalTrack(halfH, height - halfH);
      } else if (s.displayMode === 'transverse') {
        drawTransverseTrack(12, height - 24);
      } else {
        drawLongitudinalTrack(12, height - 24);
      }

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
      <canvas ref={canvasRef} className="block w-full h-full" />
    </div>
  );
};
