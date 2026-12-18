import { Language } from './types';

export interface Translations {
  studioTitle: string;
  tabs: {
    shm: string;
    waves: string;
    params: string;
  };
  actions: {
    reset: string;
    play: string;
    pause: string;
    step: string;
    slowMo: string;
    speed: string;
  };
  common: {
    controlsTitle: string;
    telemetryTitle: string;
    playbackTitle: string;
    equationCardTitle: string;
    conceptNoteTitle: string;
    dragHint: string;
  };
  shm: {
    systemLabel: string;
    pendulum: string;
    spring: string;
    lengthLabel: string;
    massLabel: string;
    gravityLabel: string;
    springKLabel: string;
    angleLabel: string;
    springAmpLabel: string;
    showVectors: string;
    period: string;
    frequency: string;
    angularFreq: string;
    displacement: string;
    velocity: string;
    acceleration: string;
    velocityVector: string;
    accelVector: string;
    equilibrium: string;
    massIndependentBadge: string;
    massIndependentNote: string;
    springMassDependentBadge: string;
    springMassDependentNote: string;
    xtPlotTitle: string;
    onePeriodLabel: string;
    pendulumDragHint: string;
    springDragHint: string;
    stateAtMean: string;
    stateAtExtreme: string;
    stateInMotion: string;
  };
  waves: {
    displayModeLabel: string;
    dualMode: string;
    transverseOnly: string;
    longitudinalOnly: string;
    frequencyLabel: string;
    amplitudeLabel: string;
    wavelengthLabel: string;
    spotlightToggle: string;
    showLabelsToggle: string;
    transverseTitle: string;
    longitudinalTitle: string;
    crest: string;
    trough: string;
    compression: string;
    rarefaction: string;
    waveDirection: string;
    particleMotion90: string;
    particleMotion0: string;
    tracerNote: string;
    comparisonTitle: string;
    propVibrationAngle: string;
    propFeatures: string;
    propExamples: string;
    propEnergy: string;
    transverseExamples: string;
    longitudinalExamples: string;
    energyTransportText: string;
    mediumNoteTitle: string;
    mediumNoteBody: string;
  };
  params: {
    amplitudeLabel: string;
    wavelengthLabel: string;
    frequencyLabel: string;
    probeDeltaLabel: string;
    showCalipersToggle: string;
    waveSpeed: string;
    timePeriod: string;
    wavesIn10m: string;
    phaseDiff: string;
    inPhaseBadge: string;
    oppositePhaseBadge: string;
    intermediatePhaseBadge: string;
    inPhaseDesc: string;
    oppositePhaseDesc: string;
    intermediatePhaseDesc: string;
    phasorTitle: string;
    temporalPlotTitle: string;
    spatialAxisTitle: string;
    probeDragHint: string;
    formulaSubTitle: string;
    probe1Label: string;
    probe2Label: string;
  };
}

export const TRANSLATIONS: Record<Language, Translations> = {
  bn: {
    studioTitle: 'সরল স্পন্দন গতি, তরঙ্গের প্রকারভেদ ও তরঙ্গ-সংশ্লিষ্ট রাশি স্টুডিও',
    tabs: {
      shm: 'মডিউল ১: সরল স্পন্দন গতি ও দোলক ল্যাব',
      waves: 'মডিউল ২: অনুপ্রস্থ ও অনুদৈর্ঘ্য তরঙ্গের তুলনা',
      params: 'মডিউল ৩: তরঙ্গ-সংশ্লিষ্ট রাশি এক্সপ্লোরার',
    },
    actions: {
      reset: 'রিসেট',
      play: 'চালু করুন',
      pause: 'বিরতি',
      step: '১ ধাপ',
      slowMo: 'স্লো-মোশন',
      speed: 'গতি',
    },
    common: {
      controlsTitle: 'পরীক্ষণ নিয়ন্ত্রণ প্যানেল',
      telemetryTitle: 'লাইভ পরিমাপ ও সূত্র বিশ্লেষণ',
      playbackTitle: 'সিমুলেশন গতি নিয়ন্ত্রণ',
      equationCardTitle: 'সমীকরণে মান প্রতিস্থাপন',
      conceptNoteTitle: 'বৈজ্ঞানিক পর্যবেক্ষণ',
      dragHint: 'সরাসরি টেনে পরিবর্তন করুন',
    },
    shm: {
      systemLabel: 'দোলন ব্যবস্থা নির্বাচন',
      pendulum: 'সরল দোলক',
      spring: 'স্প্রিং-ভর ব্যবস্থা',
      lengthLabel: 'কার্যকরী দৈর্ঘ্য (L)',
      massLabel: 'ববের / বস্তুর ভর (m)',
      gravityLabel: 'অভিকর্ষজ ত্বরণ (g)',
      springKLabel: 'স্প্রিং ধ্রুবক (k)',
      angleLabel: 'কৌণিক বিস্তার (θ₀)',
      springAmpLabel: 'সর্বোচ্চ বিস্তার (A)',
      showVectors: 'বেগ (v) ও ত্বরণ (a) ভেক্টর দেখান',
      period: 'পর্যায়কাল (T)',
      frequency: 'কম্পাঙ্ক (f)',
      angularFreq: 'কৌণিক কম্পাঙ্ক (ω)',
      displacement: 'তাৎক্ষণিক সরণ (x)',
      velocity: 'তাৎক্ষণিক বেগ (v)',
      acceleration: 'প্রত্যায়নী ত্বরণ (a)',
      velocityVector: 'বেগ ভেক্টর (v)',
      accelVector: 'ত্বরণ ভেক্টর (a)',
      equilibrium: 'সাম্যাবস্থান (x = 0)',
      massIndependentBadge: 'পর্যায়কাল T ভরের (m) ওপর নির্ভরশীল নয়',
      massIndependentNote:
        'ক্ষুদ্র কৌণিক বিস্তারের (θ₀ ≤ 15°) ক্ষেত্রে সরল দোলকের পর্যায়কাল কেবল দৈর্ঘ্য L এবং অভিকর্ষজ ত্বরণ g-এর ওপর নির্ভর করে। ভর m পরিবর্তন করে যাচাই করুন—T অপরিবর্তিত থাকবে!',
      springMassDependentBadge: 'স্প্রিং দোলকের T ভর (m) ও ধ্রুবক (k)-এর ওপর নির্ভরশীল',
      springMassDependentNote:
        'ভর m বাড়ালে জড়তা বাড়ায় পর্যায়কাল T বাড়ে; আর স্প্রিং ধ্রুবক k বাড়ালে প্রত্যায়নী বল বাড়ায় কম্পাঙ্ক f বাড়ে। ত্বরণ সর্বদা a = -ω²x।',
      xtPlotTitle: 'তাৎক্ষণিক সরণ বনাম সময় (x − t) সাইন তরঙ্গ লেখচিত্র',
      onePeriodLabel: '১ পূর্ণ পর্যায়কাল T',
      pendulumDragHint: 'ববটি টেনে কৌণিক বিস্তার পরিবর্তন করা যাবে',
      springDragHint: 'ব্লকটি টেনে বিস্তার পরিবর্তন করা যাবে',
      stateAtMean: 'সাম্যাবস্থান: বেগ সর্বোচ্চ, ত্বরণ শূন্য',
      stateAtExtreme: 'চরম অবস্থান: বেগ শূন্য, ত্বরণ সর্বোচ্চ',
      stateInMotion: 'গতিশীল: প্রত্যায়নী ত্বরণ সাম্যাবস্থানমুখী',
    },
    waves: {
      displayModeLabel: 'প্রদর্শন মোড',
      dualMode: 'দ্বৈত তুলনা',
      transverseOnly: 'কেবল অনুপ্রস্থ',
      longitudinalOnly: 'কেবল অনুদৈর্ঘ্য',
      frequencyLabel: 'কম্পাঙ্ক (f)',
      amplitudeLabel: 'বিস্তার (A)',
      wavelengthLabel: 'তরঙ্গদৈর্ঘ্য (λ)',
      spotlightToggle: 'একটি কণার গতি হাইলাইট করুন',
      showLabelsToggle: 'তরঙ্গশীর্ষ / সংকোচন লেবেল দেখান',
      transverseTitle: 'অনুপ্রস্থ তরঙ্গ (Transverse Wave) — লম্ব কম্পন (90°)',
      longitudinalTitle: 'অনুদৈর্ঘ্য তরঙ্গ (Longitudinal Wave) — সমান্তরাল কম্পন (0° / 180°)',
      crest: 'তরঙ্গশীর্ষ',
      trough: 'তরঙ্গপাদ',
      compression: 'সংকোচন',
      rarefaction: 'প্রসারণ',
      waveDirection: 'তরঙ্গ সঞ্চালনের দিক →',
      particleMotion90: 'কণার কম্পন: ৯০° লম্ব',
      particleMotion0: 'কণার কম্পন: ০° সমান্তরাল',
      tracerNote: 'সবুজ চিহ্নিত কণাটি কেবল নিজ অবস্থানেই স্পন্দিত হয়—শক্তি ডানদিকে অগ্রসর হয়।',
      comparisonTitle: 'তুলনামূলক বৈশিষ্ট্য সারণি',
      propVibrationAngle: 'কম্পন ও সঞ্চালন কোণ',
      propFeatures: 'গঠন বৈশিষ্ট্য',
      propExamples: 'বাস্তব উদাহরণ',
      propEnergy: 'শক্তি ও কণার গতি',
      transverseExamples: 'পানির ঢেউ, টানটান তার, আলোক তরঙ্গ',
      longitudinalExamples: 'বাতাসে শব্দ তরঙ্গ, স্প্রিং-এর সংকোচন পালস',
      energyTransportText: 'তরঙ্গ শক্তি ও ভরবেগ স্থানান্তর করে, কিন্তু মাধ্যমের কণা স্থায়ীভাবে স্থানান্তরিত হয় না।',
      mediumNoteTitle: 'মাধ্যমের প্রয়োজনীয়তা (যান্ত্রিক বনাম তাড়িতচৌম্বক)',
      mediumNoteBody:
        'যান্ত্রিক তরঙ্গ (শব্দ, পানির ঢেউ) সঞ্চালনের জন্য স্থিতিস্থাপক জড় মাধ্যম প্রয়োজন। তাড়িতচৌম্বক তরঙ্গ (আলো, বেতার) মাধ্যম ছাড়াই শূন্যস্থানে অনুপ্রস্থ তরঙ্গরূপে চলে।',
    },
    params: {
      amplitudeLabel: 'বিস্তার (A)',
      wavelengthLabel: 'তরঙ্গদৈর্ঘ্য (λ)',
      frequencyLabel: 'কম্পাঙ্ক (f)',
      probeDeltaLabel: 'দুই কণার মধ্যবর্তী দূরত্ব (Δx)',
      showCalipersToggle: 'A ও λ পরিমাপক ক্যালিপার দেখান',
      waveSpeed: 'তরঙ্গবেগ (v)',
      timePeriod: 'পর্যায়কাল (T)',
      wavesIn10m: '10 m দূরত্বে পূর্ণ তরঙ্গ (N)',
      phaseDiff: 'দশা পার্থক্য (Δφ)',
      inPhaseBadge: 'সমদশা (In Phase)',
      oppositePhaseBadge: 'বিপরীত দশা (Opposite Phase)',
      intermediatePhaseBadge: 'মধ্যবর্তী দশা (Out of Phase)',
      inPhaseDesc: 'Δx = nλ ⇒ Δφ = 2nπ। P₁ ও P₂ একই সরণ ও একই গতিবেগের অভিমুখে স্পন্দিত হচ্ছে।',
      oppositePhaseDesc: 'Δx = (2n+1)λ/2 ⇒ Δφ = (2n+1)π। P₁ ও P₂ পরস্পর বিপরীত সরণ ও বিপরীত অভিমুখে গতিশীল।',
      intermediatePhaseDesc: 'P₁ ও P₂-এর মধ্যে নির্দিষ্ট দশা কোণ Δφ বিদ্যমান। স্লাইডার বা বিন্দু P₂ টেনে সমদশা/বিপরীত দশা দেখুন।',
      phasorTitle: 'দশা বৃত্ত (Δφ)',
      temporalPlotTitle: 'P₁ কণার সময়-ভিত্তিক স্পন্দন (y − t) — পর্যায়কাল T চিহ্নিত',
      spatialAxisTitle: 'স্থানিক তরঙ্গ অসিলোস্কোপ (0 m থেকে 12 m)',
      probeDragHint: 'P₁ বা P₂ বিন্দু সরাসরি তরঙ্গের ওপর টেনে দশা তুলনা করুন',
      formulaSubTitle: 'তরঙ্গবেগ ও দশা সমীকরণ',
      probe1Label: 'কণা P₁',
      probe2Label: 'কণা P₂',
    },
  },
  en: {
    studioTitle: 'Simple Harmonic Motion, Wave Types & Wave Parameters Studio',
    tabs: {
      shm: 'Module 1: SHM Pendulum & Spring Lab',
      waves: 'Module 2: Transverse vs Longitudinal Waves',
      params: 'Module 3: Wave Parameters Explorer',
    },
    actions: {
      reset: 'Reset',
      play: 'Play',
      pause: 'Pause',
      step: 'Step',
      slowMo: 'Slow-Mo',
      speed: 'Speed',
    },
    common: {
      controlsTitle: 'Experiment Control Dock',
      telemetryTitle: 'Live Telemetry & Equations',
      playbackTitle: 'Simulation Playback',
      equationCardTitle: 'Live Equation Substitution',
      conceptNoteTitle: 'Scientific Observation',
      dragHint: 'Drag directly on canvas',
    },
    shm: {
      systemLabel: 'Oscillator System',
      pendulum: 'Simple Pendulum',
      spring: 'Spring-Mass System',
      lengthLabel: 'Effective Length (L)',
      massLabel: 'Bob / Block Mass (m)',
      gravityLabel: 'Gravity Preset (g)',
      springKLabel: 'Spring Constant (k)',
      angleLabel: 'Angular Amplitude (θ₀)',
      springAmpLabel: 'Linear Amplitude (A)',
      showVectors: 'Show Velocity (v) & Acceleration (a) Vectors',
      period: 'Time Period (T)',
      frequency: 'Frequency (f)',
      angularFreq: 'Angular Frequency (ω)',
      displacement: 'Instantaneous Displacement (x)',
      velocity: 'Instantaneous Velocity (v)',
      acceleration: 'Restoring Acceleration (a)',
      velocityVector: 'Velocity Vector (v)',
      accelVector: 'Acceleration Vector (a)',
      equilibrium: 'Equilibrium (x = 0)',
      massIndependentBadge: 'Period T is Independent of Mass (m)',
      massIndependentNote:
        'For small angular amplitudes (θ₀ ≤ 15°), pendulum period depends only on length L and gravity g. Vary mass m to verify that T remains completely unchanged!',
      springMassDependentBadge: 'Spring Period Depends on Mass (m) & Stiffness (k)',
      springMassDependentNote:
        'Increasing mass m increases inertia and lengthens period T; increasing spring constant k increases restoring force and frequency f, satisfying a = -ω²x.',
      xtPlotTitle: 'Synchronized Displacement vs Time (x − t) Sinusoidal Trace',
      onePeriodLabel: '1 Full Period T',
      pendulumDragHint: 'Drag the bob to set initial angle',
      springDragHint: 'Drag the mass block to set amplitude',
      stateAtMean: 'Mean Position: Maximum Speed, Zero Acceleration',
      stateAtExtreme: 'Extreme Position: Zero Speed, Max Restoring Accel',
      stateInMotion: 'Oscillating: Acceleration Directed Toward Mean',
    },
    waves: {
      displayModeLabel: 'Display Mode',
      dualMode: 'Dual Comparison',
      transverseOnly: 'Transverse Only',
      longitudinalOnly: 'Longitudinal Only',
      frequencyLabel: 'Oscillation Frequency (f)',
      amplitudeLabel: 'Amplitude (A)',
      wavelengthLabel: 'Wavelength (λ)',
      spotlightToggle: 'Highlight Single Tracer Particle',
      showLabelsToggle: 'Show Crest / Compression Labels',
      transverseTitle: 'Transverse Wave — Perpendicular Vibration (90°)',
      longitudinalTitle: 'Longitudinal Wave — Parallel Vibration (0° / 180°)',
      crest: 'Crest',
      trough: 'Trough',
      compression: 'Compression',
      rarefaction: 'Rarefaction',
      waveDirection: 'Wave Propagation →',
      particleMotion90: 'Particle Motion: 90° Perpendicular',
      particleMotion0: 'Particle Motion: 0° Parallel',
      tracerNote: 'Highlighted emerald particle oscillates strictly locally while energy propagates rightward.',
      comparisonTitle: 'Comparative Property Matrix',
      propVibrationAngle: 'Vibration vs Propagation',
      propFeatures: 'Characteristic Zones',
      propExamples: 'Physical Examples',
      propEnergy: 'Energy & Particle Motion',
      transverseExamples: 'Water ripples, plucked strings, light waves',
      longitudinalExamples: 'Sound waves in air, slinky compression pulses',
      energyTransportText: 'Waves transfer energy and momentum without permanently displacing medium particles.',
      mediumNoteTitle: 'Medium Requirement (Mechanical vs Electromagnetic)',
      mediumNoteBody:
        'Mechanical waves (sound, water ripples) require an elastic medium. Electromagnetic waves (light, radio) are transverse waves that travel even through vacuum.',
    },
    params: {
      amplitudeLabel: 'Amplitude (A)',
      wavelengthLabel: 'Wavelength (λ)',
      frequencyLabel: 'Frequency (f)',
      probeDeltaLabel: 'Phase Probe Distance (Δx)',
      showCalipersToggle: 'Show A & λ Measurement Calipers',
      waveSpeed: 'Wave Velocity (v)',
      timePeriod: 'Time Period (T)',
      wavesIn10m: 'Complete Waves in 10 m (N)',
      phaseDiff: 'Phase Difference (Δφ)',
      inPhaseBadge: 'In Phase (Δφ = 2nπ)',
      oppositePhaseBadge: 'Opposite Phase (Δφ = (2n+1)π)',
      intermediatePhaseBadge: 'Intermediate Phase Difference',
      inPhaseDesc: 'Δx = nλ ⇒ Δφ = 2nπ. Particles P₁ and P₂ share identical displacement and motion direction.',
      oppositePhaseDesc: 'Δx = (2n+1)λ/2 ⇒ Δφ = (2n+1)π. Particles P₁ and P₂ move in exact opposition.',
      intermediatePhaseDesc: 'Particles P₁ and P₂ differ by phase angle Δφ. Drag probe P₂ or slide Δx to explore phase alignment.',
      phasorTitle: 'Phase Circle (Δφ)',
      temporalPlotTitle: 'Temporal Oscillation at Probe P₁ (y − t) — Period T Marked',
      spatialAxisTitle: 'Calibrated Spatial Waveform Oscilloscope (0 m to 12 m)',
      probeDragHint: 'Drag phase probe dots P₁ or P₂ directly along the wave',
      formulaSubTitle: 'Wave Speed & Phase Relations',
      probe1Label: 'Probe P₁',
      probe2Label: 'Probe P₂',
    },
  },
};
