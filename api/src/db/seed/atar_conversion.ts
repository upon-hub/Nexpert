// ATAR conversion bands — generic Go8 average.
// Per-university overrides can be added later (target_university = university id).
//
// Sources:
//   - AI feedback discussion (Rank 280+ -> ATAR 95+; Rank 240 -> ATAR 88-92; IB 38+ -> ATAR 95+; IB 32 -> ATAR 85-88)
//   - UCAS tariff 2017 (A* = 56, A = 48, B = 40, C = 32) for CIE -> ATAR mapping
//
// The status engine interpolates linearly within a band when the student score lies between source_min and source_max.

export type AtarBandSeed = {
  target_university: string | null; // NULL = generic Go8 average
  source_credential: 'NCEA' | 'IB' | 'Cambridge';
  source_min: number;
  source_max: number;
  atar_min: number;
  atar_max: number;
  notes: string | null;
};

export const ATAR_CONVERSION_BANDS: AtarBandSeed[] = [
  // NCEA Rank Score -> ATAR (generic Go8)
  { target_university: null, source_credential: 'NCEA', source_min: 0, source_max: 159, atar_min: 50.0, atar_max: 69.0, notes: 'Below typical Go8 entry' },
  { target_university: null, source_credential: 'NCEA', source_min: 160, source_max: 199, atar_min: 70.0, atar_max: 79.0, notes: 'Lower-band general entry' },
  { target_university: null, source_credential: 'NCEA', source_min: 200, source_max: 239, atar_min: 80.0, atar_max: 87.0, notes: 'Mid-band Go8 General' },
  { target_university: null, source_credential: 'NCEA', source_min: 240, source_max: 269, atar_min: 88.0, atar_max: 92.0, notes: 'Upper-mid; Engineering reach' },
  { target_university: null, source_credential: 'NCEA', source_min: 270, source_max: 279, atar_min: 92.0, atar_max: 95.0, notes: 'Engineering / Health Sci competitive' },
  { target_university: null, source_credential: 'NCEA', source_min: 280, source_max: 320, atar_min: 95.0, atar_max: 99.5, notes: 'Med / Commerce-top viable' },

  // IB Diploma points -> ATAR (generic Go8)
  { target_university: null, source_credential: 'IB', source_min: 24, source_max: 27, atar_min: 70.0, atar_max: 78.0, notes: 'Minimum IB pass; lower-band Go8' },
  { target_university: null, source_credential: 'IB', source_min: 28, source_max: 31, atar_min: 78.0, atar_max: 84.0, notes: 'Go8 General entry' },
  { target_university: null, source_credential: 'IB', source_min: 32, source_max: 35, atar_min: 85.0, atar_max: 90.0, notes: 'Mid-band; some Engineering' },
  { target_university: null, source_credential: 'IB', source_min: 36, source_max: 37, atar_min: 90.0, atar_max: 94.0, notes: 'Engineering / Health Sci' },
  { target_university: null, source_credential: 'IB', source_min: 38, source_max: 40, atar_min: 95.0, atar_max: 97.0, notes: 'Med / Commerce-top viable' },
  { target_university: null, source_credential: 'IB', source_min: 41, source_max: 45, atar_min: 97.0, atar_max: 99.95, notes: 'Top-tier worldwide' },

  // CIE UCAS tariff -> ATAR (generic Go8)
  { target_university: null, source_credential: 'Cambridge', source_min: 0, source_max: 79, atar_min: 50.0, atar_max: 65.0, notes: 'Below Go8 typical' },
  { target_university: null, source_credential: 'Cambridge', source_min: 80, source_max: 111, atar_min: 65.0, atar_max: 78.0, notes: 'Lower band; CCC-BCC' },
  { target_university: null, source_credential: 'Cambridge', source_min: 112, source_max: 127, atar_min: 78.0, atar_max: 85.0, notes: 'BBB equivalent' },
  { target_university: null, source_credential: 'Cambridge', source_min: 128, source_max: 135, atar_min: 85.0, atar_max: 89.0, notes: 'BBB+ / ABB' },
  { target_university: null, source_credential: 'Cambridge', source_min: 136, source_max: 143, atar_min: 89.0, atar_max: 93.0, notes: 'AAB equivalent' },
  { target_university: null, source_credential: 'Cambridge', source_min: 144, source_max: 167, atar_min: 93.0, atar_max: 97.0, notes: 'AAA equivalent' },
  { target_university: null, source_credential: 'Cambridge', source_min: 168, source_max: 240, atar_min: 97.0, atar_max: 99.95, notes: 'A*A*A and above; Oxbridge/Imperial reach' },
];
