export type Language = 'bn' | 'en';

export type ModuleId = 'shm' | 'waves' | 'params';

export type SHMSystem = 'pendulum' | 'spring';

export type GravityPresetId = 'earth' | 'moon' | 'mars' | 'jupiter';

export interface GravityPreset {
  id: GravityPresetId;
  g: number;
  labelBn: string;
  labelEn: string;
}

export const GRAVITY_PRESETS: GravityPreset[] = [
  { id: 'earth', g: 9.8, labelBn: 'পৃথিবী (9.8)', labelEn: 'Earth (9.8)' },
  { id: 'moon', g: 1.63, labelBn: 'চাঁদ (1.63)', labelEn: 'Moon (1.63)' },
  { id: 'mars', g: 3.72, labelBn: 'মঙ্গল (3.72)', labelEn: 'Mars (3.72)' },
  { id: 'jupiter', g: 24.79, labelBn: 'বৃহস্পতি (24.79)', labelEn: 'Jupiter (24.79)' },
];

export interface SHMState {
  system: SHMSystem;
  length: number; // meters: 0.25 to 2.50
  mass: number; // kg: 0.1 to 5.0
  gravityId: GravityPresetId;
  gravity: number; // m/s^2
  springK: number; // N/m: 10 to 200
  amplitudeDeg: number; // degrees for pendulum: 4 to 15
  springAmplitudeCm: number; // cm for spring: 4 to 20
  showVectors: boolean;
}

export interface SHMLiveTelemetry {
  time: number;
  displacement: number; // m
  velocity: number; // m/s
  acceleration: number; // m/s^2
  angleDeg: number; // deg (for pendulum)
  period: number; // s
  frequency: number; // Hz
  omega: number; // rad/s
}

export type WaveDisplayMode = 'dual' | 'transverse' | 'longitudinal';

export interface WaveTypesState {
  displayMode: WaveDisplayMode;
  frequency: number; // Hz: 0.5 to 3.0
  amplitude: number; // relative units: 0.5 to 2.0 (cm scale)
  wavelength: number; // m: 1.5 to 5.0
  spotlightParticle: boolean;
  showLabels: boolean;
}

export interface WaveParamsState {
  amplitudeCm: number; // cm: 0.5 to 5.0
  wavelength: number; // m: 0.5 to 6.0
  frequency: number; // Hz: 0.5 to 5.0
  probe1X: number; // m: 0.5 to 6.0
  probeDeltaX: number; // m: 0.0 to 6.0
  showCalipers: boolean;
}

export interface PlaybackState {
  isPlaying: boolean;
  speed: number; // 0.25 | 0.5 | 1.0
}

export const INITIAL_SHM_STATE: SHMState = {
  system: 'pendulum',
  length: 1.0,
  mass: 1.0,
  gravityId: 'earth',
  gravity: 9.8,
  springK: 40,
  amplitudeDeg: 12,
  springAmplitudeCm: 14,
  showVectors: true,
};

export const INITIAL_WAVES_STATE: WaveTypesState = {
  displayMode: 'dual',
  frequency: 1.0,
  amplitude: 1.2,
  wavelength: 3.2,
  spotlightParticle: true,
  showLabels: true,
};

export const INITIAL_PARAMS_STATE: WaveParamsState = {
  amplitudeCm: 3.2,
  wavelength: 3.0,
  frequency: 1.2,
  probe1X: 1.5,
  probeDeltaX: 3.0,
  showCalipers: true,
};
