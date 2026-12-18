import React from 'react';
import { Pause, Play, SkipForward } from 'lucide-react';
import { Translations } from '../i18n';
import {
  GRAVITY_PRESETS,
  GravityPresetId,
  Language,
  ModuleId,
  PlaybackState,
  SHMState,
  WaveDisplayMode,
  WaveParamsState,
  WaveTypesState,
} from '../types';
import { ProgressiveSlider } from './ProgressiveSlider';

interface ControlSidebarProps {
  activeModule: ModuleId;
  lang: Language;
  t: Translations;
  shmState: SHMState;
  setShmState: React.Dispatch<React.SetStateAction<SHMState>>;
  wavesState: WaveTypesState;
  setWavesState: React.Dispatch<React.SetStateAction<WaveTypesState>>;
  paramsState: WaveParamsState;
  setParamsState: React.Dispatch<React.SetStateAction<WaveParamsState>>;
  playback: PlaybackState;
  setPlayback: React.Dispatch<React.SetStateAction<PlaybackState>>;
  onStep: () => void;
}

export const ControlSidebar: React.FC<ControlSidebarProps> = ({
  activeModule,
  lang,
  t,
  shmState,
  setShmState,
  wavesState,
  setWavesState,
  paramsState,
  setParamsState,
  playback,
  setPlayback,
  onStep,
}) => {
  const handleGravitySelect = (id: GravityPresetId) => {
    const preset = GRAVITY_PRESETS.find((p) => p.id === id);
    if (!preset) return;
    setShmState((prev) => ({ ...prev, gravityId: preset.id, gravity: preset.g }));
  };

  return (
    <aside className="w-full lg:w-[340px] shrink-0 bg-white/95 backdrop-blur-sm border border-sky-200 shadow-sm rounded-2xl p-5 flex flex-col justify-between gap-5 overflow-y-auto studio-scroll">
      <div className="space-y-5">
        <div className="pb-3 border-b border-sky-100">
          <h2 className="text-[15px] font-bold text-slate-950 tracking-tight">{t.common.controlsTitle}</h2>
        </div>

        {/* ===================================================== */}
        {/* MODULE 1 CONTROLS */}
        {/* ===================================================== */}
        {activeModule === 'shm' && (
          <div className="space-y-5">
            {/* System Switcher */}
            <div className="space-y-2">
              <span className="block text-xs font-semibold text-slate-600">{t.shm.systemLabel}</span>
              <div className="grid grid-cols-2 gap-1.5 p-1 bg-sky-50 border border-sky-200 rounded-xl">
                <button
                  type="button"
                  onClick={() => setShmState((prev) => ({ ...prev, system: 'pendulum' }))}
                  className={`py-2 px-2.5 rounded-lg text-xs font-bold transition-all whitespace-nowrap cursor-pointer ${
                    shmState.system === 'pendulum'
                      ? 'bg-emerald-600 text-white shadow-sm'
                      : 'text-slate-700 hover:bg-white hover:text-slate-950'
                  }`}
                >
                  {t.shm.pendulum}
                </button>
                <button
                  type="button"
                  onClick={() => setShmState((prev) => ({ ...prev, system: 'spring' }))}
                  className={`py-2 px-2.5 rounded-lg text-xs font-bold transition-all whitespace-nowrap cursor-pointer ${
                    shmState.system === 'spring'
                      ? 'bg-emerald-600 text-white shadow-sm'
                      : 'text-slate-700 hover:bg-white hover:text-slate-950'
                  }`}
                >
                  {t.shm.spring}
                </button>
              </div>
            </div>

            {shmState.system === 'pendulum' ? (
              <>
                <ProgressiveSlider
                  id="pendulum-length"
                  label={t.shm.lengthLabel}
                  value={shmState.length}
                  min={0.25}
                  max={2.5}
                  step={0.05}
                  unit="m"
                  decimals={2}
                  onChange={(v) => setShmState((prev) => ({ ...prev, length: v }))}
                />

                <ProgressiveSlider
                  id="pendulum-mass"
                  label={t.shm.massLabel}
                  value={shmState.mass}
                  min={0.1}
                  max={5.0}
                  step={0.1}
                  unit="kg"
                  decimals={1}
                  onChange={(v) => setShmState((prev) => ({ ...prev, mass: v }))}
                />

                <ProgressiveSlider
                  id="pendulum-angle"
                  label={t.shm.angleLabel}
                  value={shmState.amplitudeDeg}
                  min={4}
                  max={15}
                  step={0.5}
                  unit="°"
                  decimals={1}
                  onChange={(v) => setShmState((prev) => ({ ...prev, amplitudeDeg: v }))}
                />

                {/* Gravity Preset Selector */}
                <div className="space-y-2">
                  <div className="flex items-baseline justify-between">
                    <span className="text-[13px] font-semibold text-slate-900">{t.shm.gravityLabel}</span>
                    <span className="font-mono-num text-xs font-bold text-emerald-700">
                      {shmState.gravity.toFixed(2)} m/s²
                    </span>
                  </div>
                  <div className="grid grid-cols-2 gap-1.5">
                    {GRAVITY_PRESETS.map((preset) => {
                      const active = shmState.gravityId === preset.id;
                      return (
                        <button
                          key={preset.id}
                          type="button"
                          onClick={() => handleGravitySelect(preset.id)}
                          className={`py-2 px-2.5 rounded-lg text-xs font-semibold border transition-colors cursor-pointer text-left truncate ${
                            active
                              ? 'bg-emerald-50 border-emerald-500 text-emerald-900'
                              : 'bg-white border-sky-200 text-slate-700 hover:border-sky-300 hover:bg-sky-50/60'
                          }`}
                        >
                          {lang === 'bn' ? preset.labelBn : preset.labelEn}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </>
            ) : (
              <>
                <ProgressiveSlider
                  id="spring-k"
                  label={t.shm.springKLabel}
                  value={shmState.springK}
                  min={10}
                  max={200}
                  step={5}
                  unit="N/m"
                  decimals={0}
                  onChange={(v) => setShmState((prev) => ({ ...prev, springK: v }))}
                />

                <ProgressiveSlider
                  id="spring-mass"
                  label={t.shm.massLabel}
                  value={shmState.mass}
                  min={0.1}
                  max={5.0}
                  step={0.1}
                  unit="kg"
                  decimals={1}
                  onChange={(v) => setShmState((prev) => ({ ...prev, mass: v }))}
                />

                <ProgressiveSlider
                  id="spring-amp"
                  label={t.shm.springAmpLabel}
                  value={shmState.springAmplitudeCm}
                  min={4}
                  max={20}
                  step={0.5}
                  unit="cm"
                  decimals={1}
                  onChange={(v) => setShmState((prev) => ({ ...prev, springAmplitudeCm: v }))}
                />
              </>
            )}

            {/* Vectors Toggle */}
            <label className="flex items-center justify-between gap-3 pt-2 border-t border-sky-100 cursor-pointer select-none">
              <span className="text-[13px] font-semibold text-slate-800">{t.shm.showVectors}</span>
              <input
                type="checkbox"
                checked={shmState.showVectors}
                onChange={(e) => setShmState((prev) => ({ ...prev, showVectors: e.target.checked }))}
                className="w-4 h-4 accent-emerald-600 rounded cursor-pointer shrink-0"
              />
            </label>
          </div>
        )}

        {/* ===================================================== */}
        {/* MODULE 2 CONTROLS */}
        {/* ===================================================== */}
        {activeModule === 'waves' && (
          <div className="space-y-5">
            {/* Display Mode */}
            <div className="space-y-2">
              <span className="block text-xs font-semibold text-slate-600">{t.waves.displayModeLabel}</span>
              <div className="grid grid-cols-1 gap-1.5">
                {(
                  [
                    { id: 'dual', label: t.waves.dualMode },
                    { id: 'transverse', label: t.waves.transverseOnly },
                    { id: 'longitudinal', label: t.waves.longitudinalOnly },
                  ] as { id: WaveDisplayMode; label: string }[]
                ).map((item) => {
                  const active = wavesState.displayMode === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setWavesState((prev) => ({ ...prev, displayMode: item.id }))}
                      className={`py-2 px-3 rounded-xl text-xs font-bold border text-left transition-all cursor-pointer ${
                        active
                          ? 'bg-emerald-600 border-emerald-600 text-white shadow-sm'
                          : 'bg-sky-50/70 border-sky-200 text-slate-800 hover:bg-sky-100/70'
                      }`}
                    >
                      {item.label}
                    </button>
                  );
                })}
              </div>
            </div>

            <ProgressiveSlider
              id="wave2-freq"
              label={t.waves.frequencyLabel}
              value={wavesState.frequency}
              min={0.5}
              max={3.0}
              step={0.1}
              unit="Hz"
              decimals={1}
              onChange={(v) => setWavesState((prev) => ({ ...prev, frequency: v }))}
            />

            <ProgressiveSlider
              id="wave2-amp"
              label={t.waves.amplitudeLabel}
              value={wavesState.amplitude}
              min={0.5}
              max={2.0}
              step={0.1}
              unit="cm"
              decimals={1}
              onChange={(v) => setWavesState((prev) => ({ ...prev, amplitude: v }))}
            />

            <ProgressiveSlider
              id="wave2-lambda"
              label={t.waves.wavelengthLabel}
              value={wavesState.wavelength}
              min={1.5}
              max={5.0}
              step={0.1}
              unit="m"
              decimals={1}
              onChange={(v) => setWavesState((prev) => ({ ...prev, wavelength: v }))}
            />

            <div className="space-y-3 pt-3 border-t border-sky-100">
              <label className="flex items-center justify-between gap-3 cursor-pointer select-none">
                <span className="text-[13px] font-semibold text-slate-800">{t.waves.spotlightToggle}</span>
                <input
                  type="checkbox"
                  checked={wavesState.spotlightParticle}
                  onChange={(e) => setWavesState((prev) => ({ ...prev, spotlightParticle: e.target.checked }))}
                  className="w-4 h-4 accent-emerald-600 rounded cursor-pointer shrink-0"
                />
              </label>
              <label className="flex items-center justify-between gap-3 cursor-pointer select-none">
                <span className="text-[13px] font-semibold text-slate-800">{t.waves.showLabelsToggle}</span>
                <input
                  type="checkbox"
                  checked={wavesState.showLabels}
                  onChange={(e) => setWavesState((prev) => ({ ...prev, showLabels: e.target.checked }))}
                  className="w-4 h-4 accent-emerald-600 rounded cursor-pointer shrink-0"
                />
              </label>
            </div>
          </div>
        )}

        {/* ===================================================== */}
        {/* MODULE 3 CONTROLS */}
        {/* ===================================================== */}
        {activeModule === 'params' && (
          <div className="space-y-5">
            <ProgressiveSlider
              id="param-amp"
              label={t.params.amplitudeLabel}
              value={paramsState.amplitudeCm}
              min={0.5}
              max={5.0}
              step={0.1}
              unit="cm"
              decimals={1}
              onChange={(v) => setParamsState((prev) => ({ ...prev, amplitudeCm: v }))}
            />

            <ProgressiveSlider
              id="param-lambda"
              label={t.params.wavelengthLabel}
              value={paramsState.wavelength}
              min={0.5}
              max={6.0}
              step={0.1}
              unit="m"
              decimals={2}
              onChange={(v) => setParamsState((prev) => ({ ...prev, wavelength: v }))}
            />

            <ProgressiveSlider
              id="param-freq"
              label={t.params.frequencyLabel}
              value={paramsState.frequency}
              min={0.5}
              max={5.0}
              step={0.1}
              unit="Hz"
              decimals={1}
              onChange={(v) => setParamsState((prev) => ({ ...prev, frequency: v }))}
            />

            <div className="space-y-2.5 pt-2 border-t border-sky-100">
              <ProgressiveSlider
                id="param-deltax"
                label={t.params.probeDeltaLabel}
                value={paramsState.probeDeltaX}
                min={0.0}
                max={6.0}
                step={0.05}
                unit="m"
                decimals={2}
                onChange={(v) => setParamsState((prev) => ({ ...prev, probeDeltaX: v }))}
              />

              {/* Quick phase preset buttons */}
              <div className="flex flex-wrap gap-1.5">
                {[
                  { label: '0', mult: 0 },
                  { label: 'λ/2', mult: 0.5 },
                  { label: 'λ', mult: 1.0 },
                  { label: '3λ/2', mult: 1.5 },
                  { label: '2λ', mult: 2.0 },
                ].map((preset) => {
                  const target = Math.min(6.0, preset.mult * paramsState.wavelength);
                  const isActive = Math.abs(paramsState.probeDeltaX - target) < 0.04;
                  const disabled = preset.mult * paramsState.wavelength > 6.0;
                  return (
                    <button
                      key={preset.label}
                      type="button"
                      disabled={disabled}
                      onClick={() =>
                        setParamsState((prev) => ({
                          ...prev,
                          probeDeltaX: Math.round(target * 20) / 20,
                        }))
                      }
                      className={`px-2.5 py-1 rounded-lg font-mono-num text-xs font-semibold border transition-colors cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed ${
                        isActive
                          ? 'bg-emerald-600 border-emerald-600 text-white'
                          : 'bg-sky-50 border-sky-200 text-slate-800 hover:bg-sky-100'
                      }`}
                    >
                      {preset.label}
                    </button>
                  );
                })}
              </div>
            </div>

            <label className="flex items-center justify-between gap-3 pt-2 border-t border-sky-100 cursor-pointer select-none">
              <span className="text-[13px] font-semibold text-slate-800">{t.params.showCalipersToggle}</span>
              <input
                type="checkbox"
                checked={paramsState.showCalipers}
                onChange={(e) => setParamsState((prev) => ({ ...prev, showCalipers: e.target.checked }))}
                className="w-4 h-4 accent-emerald-600 rounded cursor-pointer shrink-0"
              />
            </label>
          </div>
        )}
      </div>

      {/* ===================================================== */}
      {/* SHARED PLAYBACK & SLOW-MOTION DOCK */}
      {/* ===================================================== */}
      <div className="pt-4 border-t border-sky-200 space-y-3">
        <div className="flex items-center justify-between">
          <span className="text-xs font-bold text-slate-700">{t.common.playbackTitle}</span>
          <span className="font-mono-num text-xs font-semibold text-slate-500">
            {playback.speed.toFixed(2)}×
          </span>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setPlayback((prev) => ({ ...prev, isPlaying: !prev.isPlaying }))}
            className="flex-1 flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold transition-colors shadow-sm cursor-pointer whitespace-nowrap"
          >
            {playback.isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
            <span>{playback.isPlaying ? t.actions.pause : t.actions.play}</span>
          </button>

          <button
            type="button"
            onClick={() => {
              setPlayback((prev) => ({ ...prev, isPlaying: false }));
              onStep();
            }}
            className="flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-xl bg-sky-50 hover:bg-sky-100 border border-sky-200 text-slate-900 text-xs font-bold transition-colors cursor-pointer whitespace-nowrap"
          >
            <SkipForward className="w-4 h-4 text-sky-700" />
            <span>{t.actions.step}</span>
          </button>
        </div>

        <div className="grid grid-cols-3 gap-1.5">
          {[0.25, 0.5, 1.0].map((spd) => {
            const active = playback.speed === spd;
            return (
              <button
                key={spd}
                type="button"
                onClick={() => setPlayback((prev) => ({ ...prev, speed: spd }))}
                className={`py-1.5 rounded-lg font-mono-num text-xs font-bold border transition-colors cursor-pointer ${
                  active
                    ? 'bg-slate-900 border-slate-900 text-white'
                    : 'bg-white border-sky-200 text-slate-700 hover:bg-sky-50'
                }`}
              >
                {spd === 0.25 ? '0.25×' : spd === 0.5 ? '0.5×' : '1.0×'}
              </button>
            );
          })}
        </div>
      </div>
    </aside>
  );
};
