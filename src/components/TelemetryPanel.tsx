import React from 'react';
import { CheckCircle2, Info, Zap } from 'lucide-react';
import { Translations } from '../i18n';
import { ModuleId, SHMLiveTelemetry, SHMState, WaveParamsState, WaveTypesState } from '../types';

interface TelemetryPanelProps {
  activeModule: ModuleId;
  t: Translations;
  shmState: SHMState;
  shmTelemetry: SHMLiveTelemetry;
  wavesState: WaveTypesState;
  paramsState: WaveParamsState;
}

export const TelemetryPanel: React.FC<TelemetryPanelProps> = ({
  activeModule,
  t,
  shmState,
  shmTelemetry,
  wavesState,
  paramsState,
}) => {
  // Module 1 instantaneous state classification
  const maxAmpM =
    shmState.system === 'pendulum'
      ? shmState.length * ((shmState.amplitudeDeg * Math.PI) / 180)
      : shmState.springAmplitudeCm / 100;
  const dispRatio = maxAmpM > 0.0001 ? Math.abs(shmTelemetry.displacement) / maxAmpM : 0;
  const shmMotionStatus =
    dispRatio < 0.14
      ? { text: t.shm.stateAtMean, tone: 'text-emerald-800 bg-emerald-50 border-emerald-200' }
      : dispRatio > 0.88
      ? { text: t.shm.stateAtExtreme, tone: 'text-rose-800 bg-rose-50 border-rose-200' }
      : { text: t.shm.stateInMotion, tone: 'text-sky-900 bg-sky-50 border-sky-200' };

  // Module 3 calculations
  const waveSpeed3 = paramsState.frequency * paramsState.wavelength;
  const timePeriod3 = 1 / paramsState.frequency;
  const wavesIn10m = 10 / paramsState.wavelength;
  const deltaPhiRad = (2 * Math.PI * paramsState.probeDeltaX) / paramsState.wavelength;
  const deltaPhiPi = deltaPhiRad / Math.PI;
  const deltaPhiDeg = (deltaPhiRad * 180) / Math.PI;

  const mod2Pi = ((deltaPhiRad % (2 * Math.PI)) + 2 * Math.PI) % (2 * Math.PI);
  const distInPhase = Math.min(mod2Pi, 2 * Math.PI - mod2Pi);
  const distOpposite = Math.abs(mod2Pi - Math.PI);
  const phaseStatus =
    distInPhase < 0.18
      ? {
          kind: 'in' as const,
          label: t.params.inPhaseBadge,
          desc: t.params.inPhaseDesc,
          tone: 'bg-emerald-50 border-emerald-300 text-emerald-900',
          iconColor: 'text-emerald-600',
        }
      : distOpposite < 0.18
      ? {
          kind: 'opposite' as const,
          label: t.params.oppositePhaseBadge,
          desc: t.params.oppositePhaseDesc,
          tone: 'bg-rose-50 border-rose-300 text-rose-900',
          iconColor: 'text-rose-600',
        }
      : {
          kind: 'mid' as const,
          label: t.params.intermediatePhaseBadge,
          desc: t.params.intermediatePhaseDesc,
          tone: 'bg-amber-50 border-amber-300 text-amber-900',
          iconColor: 'text-amber-600',
        };

  return (
    <aside className="w-full lg:w-[330px] shrink-0 bg-white/95 backdrop-blur-sm border border-sky-200 shadow-sm rounded-2xl p-5 flex flex-col gap-5 overflow-y-auto studio-scroll">
      <div className="pb-3 border-b border-sky-100">
        <h2 className="text-[15px] font-bold text-slate-950 tracking-tight">{t.common.telemetryTitle}</h2>
      </div>

      {/* ===================================================== */}
      {/* MODULE 1 TELEMETRY */}
      {/* ===================================================== */}
      {activeModule === 'shm' && (
        <div className="space-y-5">
          {/* Primary Period & Frequency Metrics */}
          <div className="grid grid-cols-2 gap-3">
            <div className="p-3 rounded-xl bg-sky-50/80 border border-sky-200">
              <div className="text-[11px] font-semibold text-slate-600">{t.shm.period}</div>
              <div className="mt-1 font-mono-num text-2xl font-bold text-slate-950">
                {shmTelemetry.period.toFixed(2)}
                <span className="text-xs font-semibold text-slate-500 ml-1">s</span>
              </div>
            </div>
            <div className="p-3 rounded-xl bg-sky-50/80 border border-sky-200">
              <div className="text-[11px] font-semibold text-slate-600">{t.shm.frequency}</div>
              <div className="mt-1 font-mono-num text-2xl font-bold text-emerald-700">
                {shmTelemetry.frequency.toFixed(2)}
                <span className="text-xs font-semibold text-slate-500 ml-1">Hz</span>
              </div>
            </div>
          </div>

          {/* Live Equation Substitution */}
          <div className="space-y-2 pt-3 border-t border-sky-100">
            <div className="text-xs font-bold text-slate-700">{t.common.equationCardTitle}</div>
            <div className="p-3 rounded-xl bg-slate-50 border border-sky-200/80 font-mono-num text-[12px] text-slate-900 space-y-1.5 leading-relaxed">
              {shmState.system === 'pendulum' ? (
                <>
                  <div className="font-bold text-sky-900">T = 2π √(L / g)</div>
                  <div className="text-slate-700">
                    = 2π √({shmState.length.toFixed(2)} / {shmState.gravity.toFixed(2)})
                  </div>
                  <div className="font-bold text-emerald-700">= {shmTelemetry.period.toFixed(3)} s</div>
                </>
              ) : (
                <>
                  <div className="font-bold text-sky-900">T = 2π √(m / k)</div>
                  <div className="text-slate-700">
                    = 2π √({shmState.mass.toFixed(1)} / {shmState.springK})
                  </div>
                  <div className="font-bold text-emerald-700">= {shmTelemetry.period.toFixed(3)} s</div>
                </>
              )}
              <div className="pt-1.5 border-t border-slate-200 text-slate-700 flex justify-between">
                <span>f = 1 / T</span>
                <span className="font-bold text-slate-950">{shmTelemetry.frequency.toFixed(3)} Hz</span>
              </div>
              <div className="text-slate-700 flex justify-between">
                <span>ω = 2πf</span>
                <span className="font-bold text-slate-950">{shmTelemetry.omega.toFixed(2)} rad/s</span>
              </div>
            </div>
          </div>

          {/* Instantaneous Kinematics */}
          <div className="space-y-2.5 pt-3 border-t border-sky-100">
            <div className="flex items-center justify-between text-xs">
              <span className="font-semibold text-slate-700">{t.shm.displacement}</span>
              <span className="font-mono-num font-bold text-slate-950">
                {(shmTelemetry.displacement * 100) >= 0 ? '+' : ''}
                {(shmTelemetry.displacement * 100).toFixed(1)} cm
              </span>
            </div>
            <div className="flex items-center justify-between text-xs">
              <span className="font-semibold text-emerald-800">{t.shm.velocity}</span>
              <span className="font-mono-num font-bold text-emerald-700">
                {shmTelemetry.velocity >= 0 ? '+' : ''}
                {shmTelemetry.velocity.toFixed(2)} m/s
              </span>
            </div>
            <div className="flex items-center justify-between text-xs">
              <span className="font-semibold text-rose-800">{t.shm.acceleration}</span>
              <span className="font-mono-num font-bold text-rose-700">
                {shmTelemetry.acceleration >= 0 ? '+' : ''}
                {shmTelemetry.acceleration.toFixed(2)} m/s²
              </span>
            </div>
            <div className={`mt-1 px-3 py-2 rounded-xl border text-xs font-semibold ${shmMotionStatus.tone}`}>
              {shmMotionStatus.text}
            </div>
          </div>

          {/* Conceptual Status Box */}
          <div className="pt-3 border-t border-sky-100 space-y-2">
            <div className="flex items-start gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
              <div className="text-xs font-bold text-slate-950 leading-snug">
                {shmState.system === 'pendulum'
                  ? t.shm.massIndependentBadge
                  : t.shm.springMassDependentBadge}
              </div>
            </div>
            <p className="text-xs text-slate-700 leading-relaxed">
              {shmState.system === 'pendulum'
                ? t.shm.massIndependentNote
                : t.shm.springMassDependentNote}
            </p>
          </div>
        </div>
      )}

      {/* ===================================================== */}
      {/* MODULE 2 TELEMETRY */}
      {/* ===================================================== */}
      {activeModule === 'waves' && (
        <div className="space-y-5">
          {/* Quick Wave Metrics */}
          <div className="grid grid-cols-2 gap-3">
            <div className="p-3 rounded-xl bg-sky-50/80 border border-sky-200">
              <div className="text-[11px] font-semibold text-slate-600">v = fλ</div>
              <div className="mt-1 font-mono-num text-xl font-bold text-slate-950">
                {(wavesState.frequency * wavesState.wavelength).toFixed(2)}
                <span className="text-xs font-semibold text-slate-500 ml-1">m/s</span>
              </div>
            </div>
            <div className="p-3 rounded-xl bg-sky-50/80 border border-sky-200">
              <div className="text-[11px] font-semibold text-slate-600">T = 1/f</div>
              <div className="mt-1 font-mono-num text-xl font-bold text-emerald-700">
                {(1 / wavesState.frequency).toFixed(2)}
                <span className="text-xs font-semibold text-slate-500 ml-1">s</span>
              </div>
            </div>
          </div>

          {/* Tracer insight */}
          <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-xs text-emerald-950 leading-relaxed font-medium">
            {t.waves.tracerNote}
          </div>

          {/* Comparative Matrix */}
          <div className="space-y-2.5 pt-2 border-t border-sky-100">
            <div className="text-xs font-bold text-slate-900">{t.waves.comparisonTitle}</div>

            <div className="overflow-hidden rounded-xl border border-sky-200 text-xs">
              <div className="grid grid-cols-2 bg-sky-50 border-b border-sky-200 font-bold text-slate-900">
                <div className="p-2 border-r border-sky-200">{t.waves.crest} / {t.waves.trough}</div>
                <div className="p-2">{t.waves.compression} / {t.waves.rarefaction}</div>
              </div>
              <div className="divide-y divide-sky-100">
                <div className="p-2.5 space-y-1">
                  <div className="text-[11px] font-semibold text-slate-500">{t.waves.propVibrationAngle}</div>
                  <div className="grid grid-cols-2 gap-2 font-mono-num font-bold">
                    <span className="text-sky-800">90° (⊥)</span>
                    <span className="text-emerald-800">0° / 180° (∥)</span>
                  </div>
                </div>
                <div className="p-2.5 space-y-1">
                  <div className="text-[11px] font-semibold text-slate-500">{t.waves.propExamples}</div>
                  <div className="grid grid-cols-2 gap-2 text-[11px] text-slate-800 leading-snug">
                    <span>{t.waves.transverseExamples}</span>
                    <span>{t.waves.longitudinalExamples}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Medium Note */}
          <div className="pt-3 border-t border-sky-100 space-y-1.5">
            <div className="flex items-start gap-2">
              <Info className="w-4 h-4 text-sky-600 shrink-0 mt-0.5" />
              <div className="text-xs font-bold text-slate-950">{t.waves.mediumNoteTitle}</div>
            </div>
            <p className="text-xs text-slate-700 leading-relaxed">{t.waves.mediumNoteBody}</p>
          </div>
        </div>
      )}

      {/* ===================================================== */}
      {/* MODULE 3 TELEMETRY */}
      {/* ===================================================== */}
      {activeModule === 'params' && (
        <div className="space-y-5">
          {/* Primary Wave Speed & Period Readouts */}
          <div className="grid grid-cols-2 gap-3">
            <div className="p-3 rounded-xl bg-sky-50/80 border border-sky-200">
              <div className="text-[11px] font-semibold text-slate-600">{t.params.waveSpeed}</div>
              <div className="mt-1 font-mono-num text-2xl font-bold text-slate-950">
                {waveSpeed3.toFixed(2)}
                <span className="text-xs font-semibold text-slate-500 ml-1">m/s</span>
              </div>
            </div>
            <div className="p-3 rounded-xl bg-sky-50/80 border border-sky-200">
              <div className="text-[11px] font-semibold text-slate-600">{t.params.timePeriod}</div>
              <div className="mt-1 font-mono-num text-2xl font-bold text-emerald-700">
                {timePeriod3.toFixed(2)}
                <span className="text-xs font-semibold text-slate-500 ml-1">s</span>
              </div>
            </div>
          </div>

          {/* Live Wave Equation Substitution */}
          <div className="space-y-2 pt-3 border-t border-sky-100">
            <div className="text-xs font-bold text-slate-700">{t.params.formulaSubTitle}</div>
            <div className="p-3 rounded-xl bg-slate-50 border border-sky-200/80 font-mono-num text-[12px] text-slate-900 space-y-1.5">
              <div className="flex justify-between">
                <span className="text-sky-900 font-bold">v = f × λ</span>
                <span className="font-bold text-emerald-700">{waveSpeed3.toFixed(2)} m/s</span>
              </div>
              <div className="text-[11px] text-slate-600">
                = {paramsState.frequency.toFixed(1)} Hz × {paramsState.wavelength.toFixed(2)} m
              </div>

              <div className="pt-1.5 border-t border-slate-200 flex justify-between">
                <span className="text-slate-700">T = 1 / f</span>
                <span className="font-bold text-slate-950">{timePeriod3.toFixed(3)} s</span>
              </div>

              <div className="pt-1.5 border-t border-slate-200 flex justify-between">
                <span className="text-slate-700">N = 10 / λ</span>
                <span className="font-bold text-slate-950">{wavesIn10m.toFixed(2)}</span>
              </div>
              <div className="text-[11px] font-sans text-slate-500">{t.params.wavesIn10m}</div>
            </div>
          </div>

          {/* Phase Difference Substitution & Status */}
          <div className="space-y-2.5 pt-3 border-t border-sky-100">
            <div className="flex items-baseline justify-between">
              <span className="text-xs font-bold text-slate-900">{t.params.phaseDiff}</span>
              <span className="font-mono-num text-xs font-bold text-slate-950">
                {deltaPhiPi.toFixed(2)}π rad ({Math.round(deltaPhiDeg)}°)
              </span>
            </div>

            <div className="p-2.5 rounded-xl bg-slate-50 border border-sky-200/80 font-mono-num text-[11px] text-slate-700 space-y-1">
              <div className="font-bold text-slate-900">Δφ = (2π / λ) × Δx</div>
              <div>
                = (2π / {paramsState.wavelength.toFixed(2)}) × {paramsState.probeDeltaX.toFixed(2)} ={' '}
                <span className="font-bold text-slate-950">{deltaPhiRad.toFixed(2)} rad</span>
              </div>
            </div>

            <div className={`p-3 rounded-xl border space-y-1.5 ${phaseStatus.tone}`}>
              <div className="flex items-center gap-1.5 text-xs font-bold">
                <Zap className={`w-4 h-4 shrink-0 ${phaseStatus.iconColor}`} />
                <span>{phaseStatus.label}</span>
              </div>
              <p className="text-[11px] leading-relaxed opacity-90">{phaseStatus.desc}</p>
            </div>
          </div>
        </div>
      )}
    </aside>
  );
};
