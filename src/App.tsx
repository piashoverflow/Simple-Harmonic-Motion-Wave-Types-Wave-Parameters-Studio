/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useCallback, useState } from 'react';
import { Globe, RotateCcw } from 'lucide-react';
import { ControlSidebar } from './components/ControlSidebar';
import { Module1SHMCanvas } from './components/Module1SHMCanvas';
import { Module2WaveTypesCanvas } from './components/Module2WaveTypesCanvas';
import { Module3WaveParamsCanvas } from './components/Module3WaveParamsCanvas';
import { TelemetryPanel } from './components/TelemetryPanel';
import { TRANSLATIONS } from './i18n';
import {
  INITIAL_PARAMS_STATE,
  INITIAL_SHM_STATE,
  INITIAL_WAVES_STATE,
  Language,
  ModuleId,
  PlaybackState,
  SHMLiveTelemetry,
  SHMState,
  WaveParamsState,
  WaveTypesState,
} from './types';

export default function App() {
  const [lang, setLang] = useState<Language>('bn');
  const [activeModule, setActiveModule] = useState<ModuleId>('shm');

  const [shmState, setShmState] = useState<SHMState>(INITIAL_SHM_STATE);
  const [wavesState, setWavesState] = useState<WaveTypesState>(INITIAL_WAVES_STATE);
  const [paramsState, setParamsState] = useState<WaveParamsState>(INITIAL_PARAMS_STATE);

  const [playback, setPlayback] = useState<PlaybackState>({
    isPlaying: true,
    speed: 1.0,
  });

  const [stepSignal, setStepSignal] = useState(0);
  const [resetSignal, setResetSignal] = useState(0);

  const [shmTelemetry, setShmTelemetry] = useState<SHMLiveTelemetry>(() => {
    const omega = Math.sqrt(INITIAL_SHM_STATE.gravity / INITIAL_SHM_STATE.length);
    const period = (2 * Math.PI) / omega;
    return {
      time: 0,
      displacement: INITIAL_SHM_STATE.length * ((INITIAL_SHM_STATE.amplitudeDeg * Math.PI) / 180),
      velocity: 0,
      acceleration: 0,
      angleDeg: INITIAL_SHM_STATE.amplitudeDeg,
      period,
      frequency: 1 / period,
      omega,
    };
  });

  const t = TRANSLATIONS[lang];

  const handleReset = useCallback(() => {
    if (activeModule === 'shm') {
      setShmState(INITIAL_SHM_STATE);
    } else if (activeModule === 'waves') {
      setWavesState(INITIAL_WAVES_STATE);
    } else {
      setParamsState(INITIAL_PARAMS_STATE);
    }
    setPlayback({ isPlaying: true, speed: 1.0 });
    setResetSignal((n) => n + 1);
  }, [activeModule]);

  const handleShmTelemetry = useCallback((data: SHMLiveTelemetry) => {
    setShmTelemetry(data);
  }, []);

  const handleDragShmAmplitude = useCallback((system: 'pendulum' | 'spring', val: number) => {
    setShmState((prev) =>
      system === 'pendulum'
        ? { ...prev, amplitudeDeg: val }
        : { ...prev, springAmplitudeCm: val }
    );
  }, []);

  const handleUpdateProbes = useCallback((probe1X: number, probeDeltaX: number) => {
    setParamsState((prev) => ({
      ...prev,
      probe1X,
      probeDeltaX,
    }));
  }, []);

  const tabs: { id: ModuleId; label: string }[] = [
    { id: 'shm', label: t.tabs.shm },
    { id: 'waves', label: t.tabs.waves },
    { id: 'params', label: t.tabs.params },
  ];

  return (
    <div className="min-h-screen flex flex-col bg-sky-50 text-slate-950">
      {/* ===================================================== */}
      {/* TOP NAVIGATION & BRANDING BAR */}
      {/* ===================================================== */}
      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-md border-b border-sky-200 shadow-xs">
        <div className="max-w-[1680px] mx-auto px-4 lg:px-6 py-3 flex flex-wrap xl:flex-nowrap items-center justify-between gap-3">
          {/* Left: Dynamic Studio Title */}
          <h1 className="text-[15px] sm:text-base font-extrabold text-slate-950 tracking-tight leading-snug max-w-[390px] xl:max-w-[340px]">
            {t.studioTitle}
          </h1>

          {/* Center: 3 Interactive Lab Mode Tabs (Pill Navigation) */}
          <nav
            aria-label="Lab Modules"
            className="order-3 xl:order-2 w-full xl:w-auto flex items-center gap-1 p-1 bg-sky-50 border border-sky-200 rounded-full overflow-x-auto"
          >
            {tabs.map((tab) => {
              const active = activeModule === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveModule(tab.id)}
                  className={`px-3.5 py-1.5 rounded-full text-xs font-bold transition-all whitespace-nowrap shrink-0 cursor-pointer ${
                    active
                      ? 'bg-emerald-600 text-white shadow-sm'
                      : 'text-slate-700 hover:text-slate-950 hover:bg-white/80'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </nav>

          {/* Right: Language Switcher, Reset Button & Institution Badge */}
          <div className="order-2 xl:order-3 flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setLang((prev) => (prev === 'bn' ? 'en' : 'bn'))}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-sky-50 hover:bg-sky-100 border border-sky-200 text-xs font-bold text-slate-900 transition-colors cursor-pointer whitespace-nowrap shrink-0"
              aria-label="Toggle Language"
            >
              <Globe className="w-3.5 h-3.5 text-sky-700" />
              <span>{lang === 'bn' ? 'English' : 'বাংলা'}</span>
            </button>

            <button
              type="button"
              onClick={handleReset}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white hover:bg-sky-50 border border-sky-200 text-xs font-bold text-slate-800 transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              <RotateCcw className="w-3.5 h-3.5 text-slate-600" />
              <span>{t.actions.reset}</span>
            </button>

            <span className="bg-rose-50 border border-rose-300 text-rose-600 font-extrabold px-3 py-1 rounded-full text-sm whitespace-nowrap shrink-0">
              উদ্ভাস
            </span>
          </div>
        </div>
      </header>

      {/* ===================================================== */}
      {/* GLOBAL 3-COLUMN SCIENTIFIC DASHBOARD */}
      {/* ===================================================== */}
      <main className="flex-1 max-w-[1680px] w-full mx-auto p-4 lg:p-5 flex flex-col lg:flex-row items-stretch gap-4 min-h-0">
        {/* Left Vertical Sidebar (340px) */}
        <ControlSidebar
          activeModule={activeModule}
          lang={lang}
          t={t}
          shmState={shmState}
          setShmState={setShmState}
          wavesState={wavesState}
          setWavesState={setWavesState}
          paramsState={paramsState}
          setParamsState={setParamsState}
          playback={playback}
          setPlayback={setPlayback}
          onStep={() => setStepSignal((n) => n + 1)}
        />

        {/* Center Interactive HTML5 Canvas Stage (Flexible) */}
        <section className="flex-1 min-w-0 bg-white/95 backdrop-blur-sm border border-sky-200 shadow-sm rounded-2xl overflow-hidden flex flex-col min-h-[540px] lg:min-h-[640px]">
          {activeModule === 'shm' && (
            <Module1SHMCanvas
              state={shmState}
              playback={playback}
              stepSignal={stepSignal}
              resetSignal={resetSignal}
              lang={lang}
              t={t}
              onTelemetry={handleShmTelemetry}
              onDragAmplitude={handleDragShmAmplitude}
            />
          )}

          {activeModule === 'waves' && (
            <Module2WaveTypesCanvas
              state={wavesState}
              playback={playback}
              stepSignal={stepSignal}
              resetSignal={resetSignal}
              t={t}
            />
          )}

          {activeModule === 'params' && (
            <Module3WaveParamsCanvas
              state={paramsState}
              playback={playback}
              stepSignal={stepSignal}
              resetSignal={resetSignal}
              t={t}
              onUpdateProbes={handleUpdateProbes}
            />
          )}
        </section>

        {/* Right Telemetry Panel (330px) */}
        <TelemetryPanel
          activeModule={activeModule}
          t={t}
          shmState={shmState}
          shmTelemetry={shmTelemetry}
          wavesState={wavesState}
          paramsState={paramsState}
        />
      </main>
    </div>
  );
}
