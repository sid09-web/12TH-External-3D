import React, { useState, useEffect, useRef, useMemo } from 'react';
import {
  FlaskConical, Atom, BookOpen, CheckSquare, BarChart3, Lightbulb,
  HelpCircle, Printer, Sun, Moon, Eye, EyeOff, Lock, Unlock,
  Camera, RotateCcw, Plus, Trash2, Award, ChevronDown, ChevronRight,
  Sliders, ShieldAlert, Flame, Zap, Sparkles, Search, Menu, X,
  CheckCircle2, AlertTriangle, Play, Pause, UserCheck, Compass,
  Volume2, VolumeX, Hand, Download
} from 'lucide-react';
import {
  ResponsiveContainer, LineChart, Line, ScatterChart, Scatter,
  XAxis, YAxis, CartesianGrid, Tooltip, Legend, ReferenceLine
} from 'recharts';

// ============================================================================
// DYNAMIC THREE.JS LOADER (r128 CDN)
// ============================================================================
function useThreeLoader() {
  const [ready, setReady] = useState(typeof window !== 'undefined' && !!window.THREE);
  useEffect(() => {
    if (window.THREE) {
      setReady(true);
      return;
    }
    const script = document.createElement('script');
    script.src = 'https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js';
    script.async = true;
    script.onload = () => setReady(true);
    document.head.appendChild(script);
  }, []);
  return ready;
}

// ============================================================================
// PROCEDURAL WEB AUDIO LAB FOLEY ENGINE (Zero External Assets)
// ============================================================================
class LabAudioEngine {
  constructor() {
    this.ctx = null;
    this.enabled = true;
    this.volume = 0.35;
    this.burnerNode = null;
    this.burnerGain = null;
    this.lastSlideTime = 0;
  }

  ensureContext() {
    if (!this.enabled) return null;
    if (!this.ctx && typeof window !== 'undefined') {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  createNoiseBuffer(ctx, duration = 0.25) {
    const length = Math.max(1, Math.floor(ctx.sampleRate * duration));
    const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < length; i++) {
      data[i] = Math.random() * 2 - 1;
    }
    return buffer;
  }

  playClick(pitch = 1250, decay = 0.045, gainAmt = 0.22) {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(pitch, now);
    osc.frequency.exponentialRampToValueAtTime(pitch * 0.35, now + decay);
    gain.gain.setValueAtTime(gainAmt * this.volume, now);
    gain.gain.exponentialRampToValueAtTime(0.0008, now + decay);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + decay + 0.01);
  }

  playJockeyTap(isNull = false) {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    this.playClick(isNull ? 1680 : 980, 0.055, 0.28);
    if (isNull) {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(880, now + 0.03);
      osc.frequency.exponentialRampToValueAtTime(1320, now + 0.18);
      gain.gain.setValueAtTime(0.001, now);
      gain.gain.linearRampToValueAtTime(0.18 * this.volume, now + 0.05);
      gain.gain.exponentialRampToValueAtTime(0.0008, now + 0.32);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + 0.03);
      osc.stop(now + 0.34);
    }
  }

  playCarriageSlide() {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    if (now - this.lastSlideTime < 0.09) return;
    this.lastSlideTime = now;
    const src = ctx.createBufferSource();
    src.buffer = this.createNoiseBuffer(ctx, 0.12);
    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(620, now);
    filter.Q.setValueAtTime(2.4, now);
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.14 * this.volume, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.11);
    src.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    src.start(now);
  }

  playDroplet() {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    const baseFreq = 680 + Math.random() * 260;
    osc.type = 'sine';
    osc.frequency.setValueAtTime(baseFreq, now);
    osc.frequency.exponentialRampToValueAtTime(baseFreq * 1.95, now + 0.085);
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.24 * this.volume, now + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0008, now + 0.11);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.13);
  }

  playStopcockTurn() {
    this.playClick(540, 0.07, 0.25);
    setTimeout(() => this.playDroplet(), 65);
  }

  playPageFlip() {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const src = ctx.createBufferSource();
    src.buffer = this.createNoiseBuffer(ctx, 0.22);
    const filter = ctx.createBiquadFilter();
    filter.type = 'highpass';
    filter.frequency.setValueAtTime(1400, now);
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.22 * this.volume, now + 0.04);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.21);
    src.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    src.start(now);
  }

  playLogConfirm() {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    [587.33, 880].forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, now + idx * 0.07);
      gain.gain.setValueAtTime(0.16 * this.volume, now + idx * 0.07);
      gain.gain.exponentialRampToValueAtTime(0.0008, now + idx * 0.07 + 0.18);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + idx * 0.07);
      osc.stop(now + idx * 0.07 + 0.2);
    });
  }

  setBurnerActive(active) {
    const ctx = this.ensureContext();
    if (!ctx || !active) {
      if (this.burnerGain && ctx) {
        this.burnerGain.gain.setTargetAtTime(0.0001, ctx.currentTime, 0.08);
      }
      return;
    }
    if (!this.burnerNode) {
      const src = ctx.createBufferSource();
      src.buffer = this.createNoiseBuffer(ctx, 2.0);
      src.loop = true;
      const filter = ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.setValueAtTime(2200, ctx.currentTime);
      filter.Q.setValueAtTime(0.9, ctx.currentTime);
      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0.0001, ctx.currentTime);
      src.connect(filter);
      filter.connect(gain);
      gain.connect(ctx.destination);
      src.start();
      this.burnerNode = src;
      this.burnerGain = gain;
    }
    this.burnerGain.gain.setTargetAtTime(0.14 * this.volume, ctx.currentTime, 0.12);
  }

  stopAll() {
    if (this.burnerGain && this.ctx) {
      this.burnerGain.gain.setTargetAtTime(0.0001, this.ctx.currentTime, 0.05);
    }
  }
}

const labAudio = new LabAudioEngine();

// ============================================================================
// CBSE CLASS 12 LAB REGISTRY & SALT SAMPLES
// ============================================================================
const SALT_SAMPLES = [
  { id: 'cu-so4', label: 'CuSO₄ (Copper)', cation: 'Cu²⁺', anion: 'SO₄²⁻', color: '#10b981', flame: 'Bluish-Green Flame', gas: 'No gas with dil. H₂SO₄', ppt: 'Deep blue solution with excess NH₄OH; White BaSO₄ ppt with BaCl₂' },
  { id: 'ba-cl2', label: 'BaCl₂ (Barium)', cation: 'Ba²⁺', anion: 'Cl⁻', color: '#84cc16', flame: 'Apple-Green Flame', gas: 'Pungent HCl fumes with conc. H₂SO₄', ppt: 'Yellow BaCrO₄ ppt with K₂CrO₄; White AgCl ppt soluble in NH₄OH' },
  { id: 'sr-no3', label: 'Sr(NO₃)₂ (Strontium)', cation: 'Sr²⁺', anion: 'NO₃⁻', color: '#ef4444', flame: 'Crimson-Red Flame', gas: 'Reddish-brown NO₂ fumes on heating', ppt: 'Brown ring test positive; White SrSO₄ ppt with (NH₄)₂SO₄' },
  { id: 'ca-co3', label: 'CaCO₃ (Calcium)', cation: 'Ca²⁺', anion: 'CO₃²⁻', color: '#f97316', flame: 'Brick-Red Flame', gas: 'Colourless CO₂ turns lime water milky', ppt: 'White CaC₂O₄ ppt with ammonium oxalate' },
];

const LABS = [
  {
    id: 'metre-bridge',
    subject: 'physics-exp',
    subjectLabel: 'Physics (042) · Sec A',
    title: 'Metre Bridge — Unknown Resistance',
    aim: 'To find the resistance of a given wire using a metre bridge and verify Wheatstone bridge principle.',
    leastCount: '0.1 cm',
    trueValueLabel: 'S ≈ 5.00 Ω',
    trueValue: 5.0,
    apparatus: ['Metre bridge (100 cm wire)', 'Resistance box (R)', 'Unknown wire (S)', 'Galvanometer (0-centered)', 'Jockey', 'Leclanché cell & key'],
    procedure: [
      'Clean the ends of connecting wires with sandpaper and tighten all brass binding screws.',
      'Insert known resistance R (e.g., 5 Ω) in the left gap and unknown wire S in the right gap.',
      'Check opposite deflections by gently touching the jockey at 0 cm and 100 cm.',
      'Find the null point l where galvanometer reads exactly 0 divisions (keep l near 40–60 cm).',
      'Interchange R and S, repeat reading to eliminate end-correction errors, and log observations.',
    ],
    formulas: [
      { name: 'Unknown Resistance', eq: 'S = R × (100 - l) / l', unit: 'Ω', note: 'Keep l between 40–60 cm to minimize percentage error.' },
      { name: 'Resistivity', eq: 'ρ = (S × πd²) / (4L)', unit: 'Ω·m', note: 'Trap: Convert wire diameter d from mm to m and L from cm to m.' },
    ],
    shortNotes: [
      'Principle: Balanced Wheatstone bridge where P/Q = R/S.',
      'Null condition: Zero current through galvanometer (IG = 0).',
      'Wire material: Manganin or Constantan (low temperature coefficient α).',
    ],
    tips: [
      'Never drag the jockey along the bridge wire — always lift and tap gently to preserve uniform cross-section.',
      'If deflection is one-sided only, check for a loose terminal or swap R so l falls near 50 cm.',
      'Always unplug the battery key immediately after taking each reading to avoid heating the wire.',
    ],
    obsHeaders: ['S.No', 'R (Ω)', 'l (cm)', '100 - l (cm)', 'S (Ω)'],
    vivaProcedure: [
      { q: 'Why should we not drag the jockey on the metre bridge wire?', a: 'Dragging scrapes the wire, making its cross-section non-uniform and changing resistance per unit length.' },
      { q: 'Why is the balancing length kept near 40–60 cm?', a: 'Percentage error in calculating (100-l)/l is minimum when l = 50 cm.' },
    ],
    vivaConcept: [
      { q: 'Why are copper/brass strips made thick in a metre bridge?', a: 'Thick strips have negligible resistance compared to the bridge wire, keeping end resistance low.' },
      { q: 'Why is Manganin used instead of copper for the bridge wire?', a: 'Manganin has high specific resistance and a very small temperature coefficient of resistance.' },
    ],
  },
  {
    id: 'convex-lens',
    subject: 'physics-exp',
    subjectLabel: 'Physics (042) · Sec B',
    title: 'Convex Lens — u–v & Focal Length',
    aim: 'To find the focal length of a convex lens by plotting graphs between u and v or between 1/u and 1/v.',
    leastCount: '0.1 cm',
    trueValueLabel: 'f ≈ 15.0 cm',
    trueValue: 15.0,
    apparatus: ['Optical bench (150 cm)', 'Convex lens & upright', 'Candle/object needle', 'White screen', 'Metre scale'],
    procedure: [
      'Determine the rough focal length f of the convex lens by focusing a distant object on the wall.',
      'Mount the convex lens upright at the center of the optical bench and note index correction.',
      'Place the object needle at u > 2f (e.g., 35 cm) and adjust the screen to obtain a sharp inverted image.',
      'Move eye sideways to confirm zero parallax between image needle and inverted image tip.',
      'Take 5 readings by varying u and plot 1/u vs 1/v to find exact focal length f.',
    ],
    formulas: [
      { name: 'Lens Formula', eq: '1/f = 1/v - 1/u', unit: 'cm⁻¹', note: 'Cartesian sign convention: u is negative, v is positive for real image.' },
      { name: 'Graph Intercept', eq: 'f = 1 / OA = 1 / OB', unit: 'cm', note: 'Trap: Intercepts on 1/u and 1/v axes are reciprocals of f.' },
    ],
    shortNotes: [
      'Real, inverted image forms on screen when object distance |u| > f.',
      'At |u| = 2f, image is same size and forms at v = 2f.',
      'Index correction accounts for slight gap between upright marker and actual lens optical center.',
    ],
    tips: [
      'Always align tips of the object, lens center, and screen center at the exact same horizontal height.',
      'Find rough focal length first so you never waste time searching inside the focal point.',
    ],
    obsHeaders: ['S.No', 'u (cm)', 'v (cm)', '1/u (cm⁻¹)', 'f (cm)'],
    vivaProcedure: [
      { q: 'Why do we find the rough focal length before using the optical bench?', a: 'So we can keep the object needle beyond F to ensure a real, inverted image is formed on the screen.' },
      { q: 'How do you remove parallax error?', a: 'Move your eye left and right; if image and tip shift together with no relative motion, parallax is removed.' },
    ],
    vivaConcept: [
      { q: 'What happens to the image if the lower half of the lens is covered?', a: 'The complete image is still formed at the same position, but its intensity drops by half.' },
      { q: 'Define optical centre of a thin convex lens.', a: 'A point on the principal axis through which a light ray passes undeviated.' },
    ],
  },
  {
    id: 'pn-diode',
    subject: 'physics-exp',
    subjectLabel: 'Physics (042) · Sec B',
    title: 'p-n Junction Diode — I–V Characteristics',
    aim: 'To draw the I–V characteristic curve for a p-n junction diode in forward bias and reverse bias.',
    leastCount: '0.05 V / 0.1 mA',
    trueValueLabel: 'Vknee ≈ 0.70 V (Si)',
    trueValue: 0.7,
    apparatus: ['p-n junction diode (Si)', 'DC variable power supply', 'Voltmeter & Milliammeter', 'Microammeter (reverse)', 'Breadboard & wires'],
    procedure: [
      'Connect the diode in forward bias (p-side to +ve, n-side to -ve) with a milliammeter in series.',
      'Increase forward voltage V in steps of 0.1 V and record forward current IF.',
      'Observe the knee voltage (~0.7 V for silicon) where current rises exponentially.',
      'Reverse the diode connections and replace milliammeter with a microammeter for reverse bias.',
      'Record small saturation current IR as reverse voltage increases.',
    ],
    formulas: [
      { name: 'Dynamic Resistance', eq: 'rd = ΔV / ΔI', unit: 'Ω', note: 'Trap: Convert mA to A (×10⁻³) before dividing ΔV by ΔI.' },
      { name: 'Shockley Equation', eq: 'I = I0 (e^(V/ηVT) - 1)', unit: 'A', note: 'VT ≈ 26 mV at room temperature (300 K).' },
    ],
    shortNotes: [
      'Forward bias narrows the depletion layer and lowers the potential barrier.',
      'Silicon knee voltage ≈ 0.7 V; Germanium knee voltage ≈ 0.3 V.',
      'Reverse bias widens the depletion region; only tiny minority-carrier leakage current flows.',
    ],
    tips: [
      'Look at the silver band on the diode body — that end is always the cathode (n-side).',
      'Never exceed the diode’s peak inverse voltage (PIV) or forward current rating.',
    ],
    obsHeaders: ['S.No', 'Bias', 'V (V)', 'I (mA/µA)', 'State'],
    vivaProcedure: [
      { q: 'Why do we use a milliammeter in forward bias and a microammeter in reverse bias?', a: 'Forward current is in mA while reverse leakage current due to minority carriers is extremely small (µA).' },
      { q: 'How do you identify the n-side of a physical diode?', a: 'By the silver or white ring printed near the cathode (n-side) terminal.' },
    ],
    vivaConcept: [
      { q: 'What is knee voltage (cut-in voltage)?', a: 'The forward voltage at which the junction current starts increasing sharply.' },
      { q: 'What causes reverse breakdown in a p-n junction?', a: 'Zener breakdown (high electric field) or Avalanche breakdown (carrier multiplication).' },
    ],
  },
  {
    id: 'kmno4-titration',
    subject: 'chemistry',
    subjectLabel: 'Chemistry (043) · Vol.',
    title: 'KMnO₄ vs Mohr’s Salt Titration',
    aim: 'To determine the molarity and strength of a given KMnO₄ solution by titrating it against standard Mohr’s salt solution.',
    leastCount: '0.1 mL',
    trueValueLabel: 'End Point ≈ 20.0 mL',
    trueValue: 20.0,
    apparatus: ['50 mL burette & stand', '20 mL pipette', 'Conical flask', 'Glazed white tile', 'Dil. H₂SO₄', 'KMnO₄ & Mohr’s salt'],
    procedure: [
      'Rinse and fill the 50 mL burette with KMnO₄ solution and remove any air bubble in the nozzle.',
      'Read the UPPER meniscus of the dark purple KMnO₄ solution at eye level.',
      'Pipette 20 mL of standard Mohr’s salt into a clean conical flask and add one test-tube of dil. H₂SO₄.',
      'Titrate dropwise with constant swirling over a glazed white tile until a faint permanent pink colour appears.',
      'Repeat until two concordant burette readings are obtained.',
    ],
    formulas: [
      { name: 'Molarity Equation', eq: '2 M₁V₁ = 10 M₂V₂ (Mohr)', unit: 'M', note: 'Trap: Convert volume from mL to L when calculating mass/strength.' },
      { name: 'Strength', eq: 'Strength = Molarity × 158', unit: 'g/L', note: 'Molar mass of KMnO₄ is 158 g/mol.' },
    ],
    shortNotes: [
      'KMnO₄ acts as a self-indicator — no external indicator like phenolphthalein is needed.',
      'Titration with Mohr’s salt is done at room temperature; Oxalic acid requires heating to 60–70 °C.',
      'Colourless → faint permanent pink marks the equivalence point.',
    ],
    tips: [
      'Always read the UPPER meniscus for dark-coloured KMnO₄ because the lower meniscus is invisible.',
      'Use dil. H₂SO₄ only — never HCl (KMnO₄ oxidises Cl⁻ to Cl₂) or HNO₃ (it is itself an oxidising agent).',
    ],
    obsHeaders: ['S.No', 'Initial (mL)', 'Final (mL)', 'Titre (mL)', 'Colour'],
    vivaProcedure: [
      { q: 'Why do we add dil. H₂SO₄ and not HCl in KMnO₄ titration?', a: 'HCl reacts with KMnO₄ to liberate chlorine gas, consuming extra KMnO₄ and ruining the titre value.' },
      { q: 'Why is the upper meniscus read for KMnO₄?', a: 'Because KMnO₄ is intensely dark purple, making the lower meniscus impossible to see clearly.' },
    ],
    vivaConcept: [
      { q: 'Why is no external indicator used in this titration?', a: 'KMnO₄ itself acts as a self-indicator; one excess drop gives a faint permanent pink tint.' },
      { q: 'Why is Mohr’s salt preferred over FeSO₄·7H₂O as a primary standard?', a: 'Mohr’s salt resists aerial oxidation of Fe²⁺ to Fe³⁺ and is non-efflorescent.' },
    ],
  },
  {
    id: 'salt-analysis',
    subject: 'chemistry',
    subjectLabel: 'Chemistry (043) · Salt',
    title: 'Qualitative Salt Analysis (Cation & Anion)',
    aim: 'To systematically identify the acidic radical (anion) and basic radical (cation) present in the given inorganic salt.',
    leastCount: 'Visual / Flame',
    trueValueLabel: 'Match Group Reagent',
    trueValue: 1,
    apparatus: ['Bunsen burner', 'Test tubes & rack', 'Platinum wire', 'Conc. HCl', 'Group reagents (H₂S, NH₄OH, BaCl₂)'],
    procedure: [
      'Perform dry preliminary tests: note physical state, colour, and odour of the salt.',
      'Make a paste of salt with conc. HCl and introduce it into the non-luminous Bunsen flame.',
      'Record the flame colour (Green = Cu/Ba, Crimson = Sr, Brick-Red = Ca).',
      'Treat salt with dil. H₂SO₄ and then conc. H₂SO₄ to detect gas evolution for anions.',
      'Confirm both anion and cation using specific wet confirmatory precipitate tests.',
    ],
    formulas: [
      { name: 'Flame Test', eq: 'hν = E₂ - E₁ (emission)', unit: 'nm', note: 'Volatilised metal chlorides impart characteristic visible wavelengths.' },
      { name: 'Sulphate Test', eq: 'Ba²⁺ + SO₄²⁻ → BaSO₄↓ (white)', unit: 'ppt', note: 'Insoluble in conc. HCl and conc. HNO₃.' },
    ],
    shortNotes: [
      'Conc. HCl converts less volatile salts into volatile metal chlorides for the flame test.',
      'Group I anions react with dil. H₂SO₄ (CO₃²⁻, S²⁻, SO₃²⁻, NO₂⁻).',
      'Group II anions react with conc. H₂SO₄ (Cl⁻, Br⁻, I⁻, NO₃⁻, CH₃COO⁻).',
    ],
    tips: [
      'Clean the platinum wire by dipping in conc. HCl and heating until it shows zero colour in the flame.',
      'Always use the non-luminous (blue) oxidising flame for accurate flame test observation.',
    ],
    obsHeaders: ['S.No', 'Sample', 'Flame', 'Gas/Anion', 'Confirmatory PPT'],
    vivaProcedure: [
      { q: 'Why do we use conc. HCl to make the paste for the flame test?', a: 'Metal chlorides are much more volatile than sulphates or carbonates, producing brighter flame colours.' },
      { q: 'Why should we use a blue non-luminous flame?', a: 'A yellow luminous flame masks the characteristic emission colour of the cation.' },
    ],
    vivaConcept: [
      { q: 'What is the chemistry behind the brown ring test for NO₃⁻?', a: 'Formation of the brown nitroso-ferrous sulphate complex [Fe(H₂O)₅NO]²⁺ at the junction of two liquids.' },
      { q: 'Why is BaSO₄ white precipitate insoluble in conc. HCl?', a: 'Its lattice enthalpy is very high and it is the salt of a strong acid (H₂SO₄).' },
    ],
  },
  {
    id: 'ohms-law',
    subject: 'physics-exp',
    subjectLabel: 'Physics (042) · Sec A',
    title: 'Ohm’s Law — Resistivity of Wire (V–I)',
    aim: 'To determine resistivity of a given wire by plotting a graph for potential difference versus current.',
    leastCount: '0.05 V / 0.05 A',
    trueValueLabel: 'ρ ≈ 4.9×10⁻⁷ Ω·m',
    trueValue: 4.9,
    apparatus: ['Battery eliminator', 'Rheostat', 'Ammeter & Voltmeter', 'Resistance wire (Manganin)', 'Screw gauge', 'One-way key'],
    procedure: [
      'Measure zero error and least count of ammeter, voltmeter, and screw gauge.',
      'Connect ammeter in series and voltmeter in parallel across the resistance wire.',
      'Close the key, adjust the rheostat, and record 5 pairs of V and I readings.',
      'Measure diameter d of the wire at three mutually perpendicular places.',
      'Plot V vs I graph; slope gives resistance R and compute resistivity ρ.',
    ],
    formulas: [
      { name: 'Ohm’s Law', eq: 'R = V / I = slope', unit: 'Ω', note: 'Keep temperature constant by opening key between readings.' },
      { name: 'Resistivity', eq: 'ρ = (R × πd²) / (4L)', unit: 'Ω·m', note: 'Convert d from mm to m and L from cm to m.' },
    ],
    shortNotes: [
      'V–I graph is a straight line passing through the origin for ohmic conductors.',
      'Slope of V vs I gives R; slope of I vs V gives 1/R (conductance).',
      'Always use low current to avoid Joule heating changing resistance.',
    ],
    tips: [
      'Check for zero error in both ammeter and voltmeter before switching on power.',
      'Never leave the key plugged in continuously.',
    ],
    obsHeaders: ['S.No', 'V (V)', 'I (A)', 'R = V/I (Ω)', 'Remark'],
    vivaProcedure: [
      { q: 'Why is the ammeter connected in series and voltmeter in parallel?', a: 'Ammeter has very low resistance (measures current in line); voltmeter has very high resistance (measures potential drop across load).' },
    ],
    vivaConcept: [
      { q: 'What are non-ohmic conductors? Give an example.', a: 'Devices that do not obey V ∝ I, such as a p-n junction diode or LED.' },
    ],
  },
  {
    id: 'concave-mirror',
    subject: 'physics-exp',
    subjectLabel: 'Physics (042) · Sec B',
    title: 'Concave Mirror — u–v & Focal Length',
    aim: 'To find the value of v for different values of u in case of a concave mirror and find its focal length.',
    leastCount: '0.1 cm',
    trueValueLabel: 'f ≈ -15.0 cm',
    trueValue: -15.0,
    apparatus: ['Optical bench', 'Concave mirror & holder', 'Object & image needles', 'Metre scale'],
    procedure: [
      'Find rough focal length by focusing a distant tree/window onto a wall.',
      'Mount mirror at the 0 cm mark and object needle beyond C (u > 2f).',
      'Adjust image needle until tip-to-tip parallax with the inverted image vanishes.',
      'Record 5 pairs of (u, v) and compute focal length using mirror formula.',
    ],
    formulas: [
      { name: 'Mirror Formula', eq: '1/f = 1/v + 1/u', unit: 'cm⁻¹', note: 'For concave mirror, u, v, and f are all negative for real images.' },
    ],
    shortNotes: [
      'Real inverted image forms when object is beyond focus F.',
      'Virtual erect magnified image forms when object is between P and F.',
    ],
    tips: [
      'Keep principal axis of mirror strictly parallel to the optical bench rail.',
    ],
    obsHeaders: ['S.No', 'u (cm)', 'v (cm)', '1/u (cm⁻¹)', 'f (cm)'],
    vivaProcedure: [
      { q: 'Why is the index correction applied?', a: 'To correct the offset between the optical bench pointer mark and the actual pole of the mirror.' },
    ],
    vivaConcept: [
      { q: 'Why are concave mirrors used as shaving mirrors?', a: 'When face is within focus, they produce an erect, magnified virtual image.' },
    ],
  },
  {
    id: 'glass-prism',
    subject: 'physics-exp',
    subjectLabel: 'Physics (042) · Sec B',
    title: 'Glass Prism — Angle of Minimum Deviation',
    aim: 'To determine angle of minimum deviation for a given prism by plotting a graph between i and δ.',
    leastCount: '0.5°',
    trueValueLabel: 'δm ≈ 37° (A = 60°)',
    trueValue: 37,
    apparatus: ['Equilateral glass prism', 'Drawing board', 'White sheet', 'Pins & protractor'],
    procedure: [
      'Trace prism boundary ABC and draw normal at angle of incidence i = 35°.',
      'Fix two pins P, Q on the incident ray and view their images through the other face.',
      'Fix pins R, S in line with the images, remove prism, and measure deviation angle δ.',
      'Repeat for i = 40°, 45°, 50°, 55° and plot i vs δ to find δm.',
    ],
    formulas: [
      { name: 'Refractive Index', eq: 'μ = sin[(A + δm)/2] / sin(A/2)', unit: 'unitless', note: 'For equilateral prism, A = 60°.' },
    ],
    shortNotes: [
      'At minimum deviation, i = e and r₁ = r₂ = A/2.',
      'The i–δ curve is a U-shaped parabola with minimum at δm.',
    ],
    tips: [
      'Place pins at least 5 cm apart for accurate ray alignment.',
    ],
    obsHeaders: ['S.No', 'i (°)', 'e (°)', 'δ (°)', 'State'],
    vivaProcedure: [
      { q: 'Why should we keep pins far apart?', a: 'Greater separation reduces angular error in tracing the straight ray path.' },
    ],
    vivaConcept: [
      { q: 'Which colour deviates the most in a glass prism?', a: 'Violet light deviates the most because it has the shortest wavelength and highest refractive index.' },
    ],
  },
  {
    id: 'sonometer',
    subject: 'physics-exp',
    subjectLabel: 'Physics (042) · Sec A',
    title: 'Sonometer — AC Mains Frequency',
    aim: 'To find the frequency of AC mains with a sonometer.',
    leastCount: '0.1 cm',
    trueValueLabel: 'f ≈ 50 Hz',
    trueValue: 50,
    apparatus: ['Sonometer box', 'Electromagnet', 'Step-down transformer', 'Slotted weights', 'Paper rider'],
    procedure: [
      'Hang a known mass M (e.g., 1.5 kg) and place a small V-shaped paper rider at center.',
      'Power the electromagnet with AC mains and hold just above the wire.',
      'Slide wooden bridges symmetrically until the paper rider vibrates violently and falls off.',
      'Record resonating length l and compute frequency f.',
    ],
    formulas: [
      { name: 'Fundamental Freq.', eq: 'n = (1 / 2l) √(T / m)', unit: 'Hz', note: 'AC mains frequency f = n / 2 (two peaks per cycle).' },
    ],
    shortNotes: [
      'Wire undergoes two forced vibrations per AC cycle, so f_mains = n / 2.',
      'Resonance occurs when natural frequency matches forced electromagnet frequency.',
    ],
    tips: [
      'Place the paper rider exactly midway between the two knife-edge bridges.',
    ],
    obsHeaders: ['S.No', 'Mass (kg)', 'T (N)', 'l (cm)', 'f (Hz)'],
    vivaProcedure: [
      { q: 'Why do we use a step-down transformer?', a: 'To reduce 220 V AC mains to safe low voltage (6–12 V) for the electromagnet coil.' },
    ],
    vivaConcept: [
      { q: 'Why is a hollow wooden box used in a sonometer?', a: 'It acts as a resonating soundbox to increase the amplitude and audibility of vibrations.' },
    ],
  },
  {
    id: 'ph-equilibrium',
    subject: 'chemistry',
    subjectLabel: 'Chemistry (043) · Eq.',
    title: 'pH Paper & Ionic Equilibrium Shift',
    aim: 'To determine pH of solutions using universal indicator and study common-ion shift in Fe³⁺/SCN⁻.',
    leastCount: '0.5 pH',
    trueValueLabel: 'Blood-red complex',
    trueValue: 7.0,
    apparatus: ['pH paper / indicator', 'Test tubes', 'FeCl₃ & KSCN solutions', 'HCl / NaOH'],
    procedure: [
      'Add a drop of test solution onto universal pH paper and match colour with standard chart.',
      'Mix FeCl₃ and KSCN to form blood-red [Fe(SCN)]²⁺ complex.',
      'Split into 3 test tubes and add excess Fe³⁺, SCN⁻, or KCl to observe Le Chatelier shift.',
    ],
    formulas: [
      { name: 'pH Definition', eq: 'pH = -log₁₀[H⁺]', unit: 'unitless', note: 'At 25°C, pH < 7 acidic, = 7 neutral, > 7 basic.' },
    ],
    shortNotes: [
      'Adding Fe³⁺ or SCN⁻ deepens the blood-red colour (forward shift).',
      'Le Chatelier’s principle predicts the direction of equilibrium shift.',
    ],
    tips: [
      'Always use a clean glass rod to transfer drops onto pH paper.',
    ],
    obsHeaders: ['S.No', 'Solution', 'Colour', 'pH', 'Shift'],
    vivaProcedure: [
      { q: 'Why shouldn’t we dip the pH paper strip directly into the stock bottle?', a: 'To prevent contaminating the stock solution with indicator dyes.' },
    ],
    vivaConcept: [
      { q: 'State Le Chatelier’s principle.', a: 'If a system at equilibrium is disturbed, it shifts in the direction that counteracts the change.' },
    ],
  },
  {
    id: 'chemical-kinetics',
    subject: 'chemistry',
    subjectLabel: 'Chemistry (043) · Kin.',
    title: 'Chemical Kinetics — Na₂S₂O₃ + HCl Rate',
    aim: 'To study the effect of concentration on the rate of reaction between sodium thiosulphate and HCl.',
    leastCount: '1 s',
    trueValueLabel: 'Rate ∝ [S₂O₃²⁻]',
    trueValue: 1,
    apparatus: ['Conical flasks', 'Stopwatch', 'Tile with X mark', '0.1 M Na₂S₂O₃', '1 M HCl'],
    procedure: [
      'Place a conical flask containing Na₂S₂O₃ over a white tile marked with a black X.',
      'Add HCl and immediately start the stopwatch while swirling gently.',
      'Stop the watch the instant the black X mark disappears under yellow sulphur turbidity.',
      'Repeat with varying water dilutions and plot Rate (1/t) vs Concentration.',
    ],
    formulas: [
      { name: 'Average Rate', eq: 'Rate ∝ 1 / t', unit: 's⁻¹', note: 'Same amount of S precipitates before X vanishes.' },
    ],
    shortNotes: [
      'Reaction: Na₂S₂O₃ + 2HCl → 2NaCl + SO₂ + S↓ + H₂O.',
      'Colloidal sulphur causes the solution to turn milky yellow.',
    ],
    tips: [
      'View the X mark vertically from straight above through the flask neck.',
    ],
    obsHeaders: ['S.No', '[S₂O₃²⁻] (M)', 'Time t (s)', '1/t (s⁻¹)', 'Temp (°C)'],
    vivaProcedure: [
      { q: 'Why do we stop the watch when the cross X disappears?', a: 'That indicates a fixed quantity of colloidal sulphur has formed in every trial.' },
    ],
    vivaConcept: [
      { q: 'Why does reaction rate increase with temperature?', a: 'More molecules possess energy ≥ activation energy (Ea), increasing effective collisions.' },
    ],
  },
  {
    id: 'electrochemistry',
    subject: 'chemistry',
    subjectLabel: 'Chemistry (043) · Elec.',
    title: 'Electrochemistry — Daniell Cell EMF',
    aim: 'To study the variation of cell potential in Zn/Zn²⁺ || Cu²⁺/Cu with change in electrolyte concentration.',
    leastCount: '0.01 V',
    trueValueLabel: 'E°cell = 1.10 V',
    trueValue: 1.1,
    apparatus: ['Zn & Cu electrodes', 'Salt bridge (KCl)', 'Voltmeter', 'ZnSO₄ & CuSO₄ solutions'],
    procedure: [
      'Clean Zn and Cu strips with sandpaper and dip in ZnSO₄ and CuSO₄ beakers.',
      'Connect both half-cells with an agar-KCl salt bridge.',
      'Connect Zn to -ve (anode) and Cu to +ve (cathode) of voltmeter and record EMF.',
      'Dilute ZnSO₄ or CuSO₄ and observe EMF shift via Nernst equation.',
    ],
    formulas: [
      { name: 'Nernst Equation', eq: 'E = E° - (0.0591/2) log([Zn²⁺]/[Cu²⁺])', unit: 'V', note: 'At 298 K, E° = 1.10 V.' },
    ],
    shortNotes: [
      'Anode (oxidation): Zn → Zn²⁺ + 2e⁻.',
      'Cathode (reduction): Cu²⁺ + 2e⁻ → Cu.',
    ],
    tips: [
      'Always remove air bubbles from the inverted salt bridge.',
    ],
    obsHeaders: ['S.No', '[Zn²⁺] (M)', '[Cu²⁺] (M)', 'Ecell (V)', 'Shift'],
    vivaProcedure: [
      { q: 'What is the function of the salt bridge?', a: 'It completes the internal circuit and maintains electrical neutrality in both half-cells.' },
    ],
    vivaConcept: [
      { q: 'Why is KCl used in salt bridges?', a: 'K⁺ and Cl⁻ have almost equal ionic mobilities and do not react with the cell electrolytes.' },
    ],
  },
  {
    id: 'metre-bridge-combo',
    subject: 'physics-exp',
    subjectLabel: 'Physics (042) · Sec A',
    title: 'Metre Bridge — Series & Parallel Laws',
    aim: 'To verify the laws of combination (series and parallel) of resistances using a metre bridge.',
    leastCount: '0.1 cm',
    trueValueLabel: 'Rs = r₁ + r₂',
    trueValue: 10.0,
    apparatus: ['Metre bridge', 'Two resistance coils r₁, r₂', 'Resistance box', 'Galvanometer', 'Jockey'],
    procedure: [
      'Find individual resistances r₁ and r₂ using the metre bridge.',
      'Connect r₁ and r₂ in series in the right gap and find balancing length l.',
      'Connect r₁ and r₂ in parallel and repeat to verify 1/Rp = 1/r₁ + 1/r₂.',
    ],
    formulas: [
      { name: 'Series Law', eq: 'Rs = r₁ + r₂', unit: 'Ω', note: 'Equivalent resistance increases in series.' },
      { name: 'Parallel Law', eq: 'Rp = (r₁ × r₂) / (r₁ + r₂)', unit: 'Ω', note: 'Equivalent resistance is less than the smallest resistor.' },
    ],
    shortNotes: ['In series, current is same across both resistors.', 'In parallel, potential difference is same across both resistors.'],
    tips: ['Keep balancing length near 40–60 cm for each combination.'],
    obsHeaders: ['S.No', 'Combo', 'R (Ω)', 'l (cm)', 'Req (Ω)'],
    vivaProcedure: [{ q: 'Why do we measure r₁ and r₂ separately first?', a: 'To compare theoretical series/parallel values with experimental ones.' }],
    vivaConcept: [{ q: 'How are household appliances connected?', a: 'In parallel, so each gets full 220 V and works independently.' }],
  },
  {
    id: 'galv-half-deflection',
    subject: 'physics-exp',
    subjectLabel: 'Physics (042) · Sec A',
    title: 'Galvanometer — Half-Deflection & Merit',
    aim: 'To determine resistance of a galvanometer by half-deflection method and find its figure of merit.',
    leastCount: '1 div',
    trueValueLabel: 'G ≈ 100 Ω',
    trueValue: 100.0,
    apparatus: ['Weston galvanometer', 'High resistance box (R)', 'Low resistance box (S)', 'Two keys', 'Battery'],
    procedure: [
      'Connect high resistance R in series with battery and galvanometer; note deflection θ.',
      'Close shunt key K₂ and adjust low resistance S until deflection drops to exactly θ/2.',
      'Calculate G = (R·S)/(R-S) and figure of merit k = E / [(R+G)θ].',
    ],
    formulas: [
      { name: 'Galvanometer Res.', eq: 'G = (R × S) / (R - S)', unit: 'Ω', note: 'If R >> S, G ≈ S.' },
      { name: 'Figure of Merit', eq: 'k = E / [(R + G) × θ]', unit: 'A/div', note: 'Current required for 1 division deflection.' },
    ],
    shortNotes: ['Half-deflection works accurately only when R is very large compared to S.'],
    tips: ['Choose an even deflection θ (e.g., 20 or 26 divisions) so θ/2 is exact.'],
    obsHeaders: ['S.No', 'R (Ω)', 'θ (div)', 'S (Ω)', 'G (Ω)'],
    vivaProcedure: [{ q: 'Why is a high resistance box R connected in series?', a: 'To protect the delicate galvanometer coil from burning out and keep current constant.' }],
    vivaConcept: [{ q: 'Define figure of merit of a galvanometer.', a: 'The current required to produce a deflection of one scale division.' }],
  },
  {
    id: 'galv-conversion',
    subject: 'physics-exp',
    subjectLabel: 'Physics (042) · Sec A',
    title: 'Convert Galvanometer to Voltmeter/Ammeter',
    aim: 'To convert a given galvanometer into a voltmeter and an ammeter of desired range and verify it.',
    leastCount: '0.1 V / 0.1 A',
    trueValueLabel: 'Ig = n·k',
    trueValue: 1.0,
    apparatus: ['Galvanometer', 'Resistance box', 'Shunt wire', 'Battery', 'Rheostat', 'Standard voltmeter/ammeter'],
    procedure: [
      'Calculate full-scale deflection current Ig = n·k.',
      'For voltmeter: connect high resistance R = (V/Ig) - G in series.',
      'For ammeter: connect low shunt resistance S = (Ig·G)/(I - Ig) in parallel.',
    ],
    formulas: [
      { name: 'Voltmeter Series R', eq: 'R = (V / Ig) - G', unit: 'Ω', note: 'Ideal voltmeter has infinite resistance.' },
      { name: 'Ammeter Shunt S', eq: 'S = (Ig × G) / (I - Ig)', unit: 'Ω', note: 'Ideal ammeter has zero resistance.' },
    ],
    shortNotes: ['Voltmeter is always connected in parallel; ammeter in series.'],
    tips: ['Double-check unit conversion from mA to A before calculating S or R.'],
    obsHeaders: ['S.No', 'Type', 'Range', 'Calculated R/S', 'Error (%)'],
    vivaProcedure: [{ q: 'Why is shunt resistance very small?', a: 'So that most of the circuit current bypasses the galvanometer coil.' }],
    vivaConcept: [{ q: 'What is the resistance of an ideal ammeter?', a: 'Zero.' }],
  },
  {
    id: 'convex-mirror',
    subject: 'physics-exp',
    subjectLabel: 'Physics (042) · Sec B',
    title: 'Convex Mirror — Focal Length (with Lens)',
    aim: 'To find the focal length of a convex mirror using a convex lens.',
    leastCount: '0.1 cm',
    trueValueLabel: 'f = R / 2',
    trueValue: 15.0,
    apparatus: ['Optical bench', 'Convex mirror', 'Convex lens', 'Object needle', 'Image needle'],
    procedure: [
      'Form a real inverted image of object needle O using the convex lens.',
      'Insert convex mirror between lens and image needle and adjust until image coincides with O.',
      'Measure distance between mirror and image needle (radius of curvature R) and compute f = R/2.',
    ],
    formulas: [{ name: 'Focal Length', eq: 'f = R / 2', unit: 'cm', note: 'Convex mirror always has positive focal length.' }],
    shortNotes: ['Rays hit the convex mirror normally and retrace their path back to O.'],
    tips: ['Remove parallax between object needle tip and its inverted image at O.'],
    obsHeaders: ['S.No', 'Mirror Pos', 'Needle Pos', 'R (cm)', 'f (cm)'],
    vivaProcedure: [{ q: 'Why can’t we find focal length of a convex mirror directly on a screen?', a: 'Because it always forms a virtual, erect, and diminished image.' }],
    vivaConcept: [{ q: 'Why are convex mirrors used as rear-view mirrors?', a: 'They give a wider field of view and always form an erect image.' }],
  },
  {
    id: 'concave-lens',
    subject: 'physics-exp',
    subjectLabel: 'Physics (042) · Sec B',
    title: 'Concave Lens — Focal Length (with Convex)',
    aim: 'To find the focal length of a concave lens using a convex lens in contact/separation.',
    leastCount: '0.1 cm',
    trueValueLabel: 'f < 0 (diverging)',
    trueValue: -15.0,
    apparatus: ['Optical bench', 'Concave lens', 'Convex lens', 'Object & image needles'],
    procedure: [
      'Form a real image I₁ of object O using the convex lens alone.',
      'Place concave lens L₂ between convex lens and I₁; shift screen/needle to sharp image I₂.',
      'Calculate f₂ using u = L₂I₁ and v = L₂I₂ in the lens formula.',
    ],
    formulas: [{ name: 'Lens Formula', eq: '1/f = 1/v - 1/u', unit: 'cm⁻¹', note: 'I₁ acts as a virtual object (+u) for the concave lens.' }],
    shortNotes: ['Focal length of a concave lens is always negative.'],
    tips: ['Ensure the convex lens is strong enough to produce a real image first.'],
    obsHeaders: ['S.No', 'u (cm)', 'v (cm)', '1/v - 1/u', 'f (cm)'],
    vivaProcedure: [{ q: 'What acts as the object for the concave lens here?', a: 'The real image I₁ formed by the convex lens acts as a virtual object.' }],
    vivaConcept: [{ q: 'Which lens is used to correct myopia (nearsightedness)?', a: 'Concave lens.' }],
  },
  {
    id: 'glass-slab-tm',
    subject: 'physics-exp',
    subjectLabel: 'Physics (042) · Sec B',
    title: 'Refractive Index of Glass Slab (Microscope)',
    aim: 'To determine refractive index of a glass slab using a travelling microscope.',
    leastCount: '0.001 cm',
    trueValueLabel: 'μ ≈ 1.50',
    trueValue: 1.5,
    apparatus: ['Travelling microscope', 'Glass slab', 'White paper with ink cross', 'Lycopodium powder'],
    procedure: [
      'Focus microscope directly on the ink cross and record reading R₁.',
      'Place glass slab over the cross, raise microscope until cross is sharp again; record R₂.',
      'Sprinkle lycopodium powder on top surface of slab, focus and record R₃.',
    ],
    formulas: [{ name: 'Refractive Index', eq: 'μ = (R₃ - R₁) / (R₃ - R₂)', unit: 'unitless', note: 'Real depth / Apparent depth.' }],
    shortNotes: ['Glass appears raised when viewed from above due to refraction.'],
    tips: ['Always move the microscope screw in one direction only to avoid backlash error.'],
    obsHeaders: ['S.No', 'R₁ (cm)', 'R₂ (cm)', 'R₃ (cm)', 'μ'],
    vivaProcedure: [{ q: 'Why do we sprinkle lycopodium powder on top of the glass slab?', a: 'To focus accurately on the upper surface of the transparent glass slab.' }],
    vivaConcept: [{ q: 'What is normal shift?', a: 'The apparent upward displacement of an object viewed through a denser slab (R₂ - R₁).' }],
  },
  {
    id: 'liquid-ri-lens',
    subject: 'physics-exp',
    subjectLabel: 'Physics (042) · Sec B',
    title: 'Refractive Index of Liquid (Lens + Mirror)',
    aim: 'To find the refractive index of a liquid using a convex lens and a plane mirror.',
    leastCount: '0.1 cm',
    trueValueLabel: 'μ_water ≈ 1.33',
    trueValue: 1.33,
    apparatus: ['Convex lens', 'Plane mirror', 'Retort stand', 'Optical needle', 'Test liquid (water)'],
    procedure: [
      'Place convex lens on plane mirror; find focal length f₁ of lens alone by parallax removal.',
      'Put a few drops of liquid under the lens to form a plano-concave liquid lens; find combined focal length F.',
      'Calculate liquid focal length f₂ and μ = 1 + (R / |f₂|).',
    ],
    formulas: [{ name: 'Combination', eq: '1/F = 1/f₁ + 1/f₂', unit: 'cm⁻¹', note: 'Use spherometer to get R of lower lens surface.' }],
    shortNotes: ['Liquid forms a plano-concave lens between the convex lens and plane mirror.'],
    tips: ['Use only a few drops of liquid so the lens floats evenly without bubbles.'],
    obsHeaders: ['S.No', 'f₁ (cm)', 'F (cm)', 'f₂ (cm)', 'μ'],
    vivaProcedure: [{ q: 'What shape does the liquid layer take?', a: 'Plano-concave lens.' }],
    vivaConcept: [{ q: 'Does refractive index depend on temperature?', a: 'Yes, it decreases as temperature increases because liquid density drops.' }],
  },
  {
    id: 'chromatography',
    subject: 'chemistry',
    subjectLabel: 'Chemistry (043) · Sep.',
    title: 'Paper Chromatography — Rf Value',
    aim: 'To separate pigments present in ink/leaf extract by ascending paper chromatography and calculate Rf values.',
    leastCount: '0.1 cm',
    trueValueLabel: '0 < Rf < 1',
    trueValue: 0.65,
    apparatus: ['Whatman No. 1 filter paper', 'Gas jar', 'Capillary tube', 'Solvent (ethanol + water)'],
    procedure: [
      'Draw a pencil baseline 2 cm from the bottom of the filter paper strip.',
      'Spot the ink extract on the baseline using a capillary tube and let it dry.',
      'Suspend the strip so the bottom edge dips into solvent (keep spot above liquid level).',
      'Remove strip when solvent front climbs ~12 cm, mark distances, and compute Rf.',
    ],
    formulas: [{ name: 'Retention Factor', eq: 'Rf = Distance by pigment / Distance by solvent', unit: 'unitless', note: 'Rf is always less than 1.' }],
    shortNotes: ['Stationary phase is water trapped in cellulose fibres; mobile phase is the organic solvent.'],
    tips: ['Never draw the baseline with a pen — ink dyes will dissolve and smudge!'],
    obsHeaders: ['S.No', 'Pigment', 'Solute (cm)', 'Solvent (cm)', 'Rf'],
    vivaProcedure: [{ q: 'Why do we draw the baseline with a pencil instead of a pen?', a: 'Pencil graphite is insoluble in the mobile solvent, whereas pen ink would run.' }],
    vivaConcept: [{ q: 'What is the principle of paper chromatography?', a: 'Partition chromatography based on differential solubility in stationary and mobile phases.' }],
  },
  {
    id: 'organic-functional',
    subject: 'chemistry',
    subjectLabel: 'Chemistry (043) · Org.',
    title: 'Organic Functional Group Identification',
    aim: 'To identify the functional group present in the given organic compound (alcohol, phenol, aldehyde, ketone, acid, amine).',
    leastCount: 'Visual / PPT',
    trueValueLabel: 'Confirm via reagent',
    trueValue: 1,
    apparatus: ['Test tubes', 'Water bath', 'FeCl₃', 'Tollens’ / Fehling’s', 'NaHCO₃', '2,4-DNP'],
    procedure: [
      'Test for carboxylic acid using NaHCO₃ (brisk effervescence of CO₂).',
      'Test for phenol with neutral FeCl₃ (violet/blue colouration).',
      'Test for aldehyde/ketone with 2,4-DNP (yellow/orange ppt) and distinguish using Tollens’ reagent.',
      'Test for primary amine using carbylamine reaction (foul smell).',
    ],
    formulas: [{ name: 'Tollens’ Test', eq: 'RCHO + 2[Ag(NH₃)₂]⁺ → 2Ag↓ (mirror)', unit: 'ppt', note: 'Only aldehydes give silver mirror; ketones do not.' }],
    shortNotes: ['Fehling’s test gives brick-red Cu₂O ppt with aliphatic aldehydes.'],
    tips: ['Use a warm water bath (never direct flame) when heating organic solvents.'],
    obsHeaders: ['S.No', 'Reagent', 'Observation', 'Group', 'Confirm'],
    vivaProcedure: [{ q: 'Why should organic liquids be heated on a water bath?', a: 'They are highly inflammable and can catch fire on direct Bunsen flame.' }],
    vivaConcept: [{ q: 'Which test distinguishes between aldehydes and ketones?', a: 'Tollens’ reagent test (silver mirror) or Fehling’s solution test.' }],
  },
  {
    id: 'surface-chemistry',
    subject: 'chemistry',
    subjectLabel: 'Chemistry (043) · Surf.',
    title: 'Surface Chemistry — Lyophilic & Lyophobic Sols',
    aim: 'To prepare lyophilic (starch/gum) and lyophobic (Fe(OH)₃) colloidal sols and study dialysis/emulsions.',
    leastCount: 'Visual',
    trueValueLabel: 'Tyndall Effect +ve',
    trueValue: 1,
    apparatus: ['Beakers', 'Glass rod', 'Parchment paper', 'Starch', 'FeCl₃ solution'],
    procedure: [
      'Prepare starch paste and pour into boiling distilled water with constant stirring.',
      'Prepare Fe(OH)₃ sol by adding freshly prepared FeCl₃ solution dropwise to boiling water.',
      'Shine a laser beam to observe the Tyndall effect scattering.',
    ],
    formulas: [{ name: 'Coagulation', eq: 'Hardy-Schulze Rule: Higher valency = more power', unit: 'rule', note: 'Al³⁺ > Ba²⁺ > Na⁺ for negative sols.' }],
    shortNotes: ['Lyophilic sols are reversible and stable; lyophobic sols are irreversible.'],
    tips: ['Always use distilled water to prevent accidental electrolyte coagulation.'],
    obsHeaders: ['S.No', 'Sol Type', 'Appearance', 'Tyndall', 'Stability'],
    vivaProcedure: [{ q: 'Why must glassware be thoroughly cleaned before preparing Fe(OH)₃ sol?', a: 'Traces of ionic impurities can coagulate the lyophobic sol immediately.' }],
    vivaConcept: [{ q: 'What is Brownian motion?', a: 'Random zig-zag motion of colloidal particles caused by unequal bombardment by solvent molecules.' }],
  },
  {
    id: 'preparations-alum',
    subject: 'chemistry',
    subjectLabel: 'Chemistry (043) · Prep.',
    title: 'Preparation of Mohr’s Salt / Potash Alum',
    aim: 'To prepare pure crystals of Mohr’s salt (FeSO₄·(NH₄)₂SO₄·6H₂O) or potash alum.',
    leastCount: '0.01 g',
    trueValueLabel: 'Light green crystals',
    trueValue: 1,
    apparatus: ['Beakers', 'China dish', 'Tripod & wire gauze', 'Filter paper', 'FeSO₄', '(NH₄)₂SO₄'],
    procedure: [
      'Dissolve equimolar FeSO₄·7H₂O and (NH₄)₂SO₄ in minimum warm water with 2 mL dil. H₂SO₄.',
      'Filter the solution and heat gently in a china dish up to the crystallisation point.',
      'Allow to cool undisturbed overnight to obtain light-green monoclinic crystals.',
    ],
    formulas: [{ name: 'Mohr’s Salt', eq: 'FeSO₄·(NH₄)₂SO₄·6H₂O', unit: 'double salt', note: 'Molar mass = 392 g/mol.' }],
    shortNotes: ['Dil. H₂SO₄ prevents hydrolysis of Fe²⁺ ions.'],
    tips: ['Do not evaporate to dryness — stop heating the moment crystals appear on a glass rod dipped in the solution.'],
    obsHeaders: ['S.No', 'Salt', 'Colour', 'Shape', 'Yield (g)'],
    vivaProcedure: [{ q: 'Why is dil. H₂SO₄ added while dissolving Mohr’s salt?', a: 'To prevent the hydrolysis of ferrous sulphate in water.' }],
    vivaConcept: [{ q: 'What is the difference between a double salt and a complex salt?', a: 'Double salts completely dissociate into simple ions in water; complex salts retain their complex ion.' }],
  },
];

// ============================================================================
// HIGH-RES PROCEDURAL CANVAS TEXTURES (Scales, Lab Manual Pages)
// ============================================================================
function createTextLabelSprite(THREE, text, bgColor = 'rgba(15, 23, 42, 0.85)', textColor = '#f8fafc') {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 96;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = bgColor;
  ctx.roundRect ? ctx.roundRect(8, 12, 496, 72, 16) : ctx.fillRect(8, 12, 496, 72);
  ctx.fill();
  ctx.strokeStyle = '#38bdf8';
  ctx.lineWidth = 4;
  ctx.stroke();
  ctx.fillStyle = textColor;
  ctx.font = 'bold 30px sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, 256, 48);
  const tex = new THREE.CanvasTexture(canvas);
  const mat = new THREE.SpriteMaterial({ map: tex, transparent: true, depthTest: false });
  const sprite = new THREE.Sprite(mat);
  sprite.scale.set(22, 4.2, 1);
  return sprite;
}

function createScaleTexture(THREE, minVal, maxVal, unit, lengthPx = 1024) {
  const canvas = document.createElement('canvas');
  canvas.width = lengthPx;
  canvas.height = 96;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#fefce8';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.strokeStyle = '#0f172a';
  ctx.fillStyle = '#0f172a';
  ctx.font = 'bold 20px monospace';
  ctx.textAlign = 'center';

  const span = maxVal - minVal;
  for (let i = 0; i <= span; i++) {
    const x = (i / span) * (canvas.width - 40) + 20;
    const isMajor = i % 10 === 0;
    const isMid = i % 5 === 0;
    const tickH = isMajor ? 42 : isMid ? 28 : 16;
    ctx.lineWidth = isMajor ? 2.5 : 1.2;
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, tickH);
    ctx.stroke();
    if (isMajor) {
      ctx.fillText(`${minVal + i}`, x, 72);
    }
  }
  ctx.fillStyle = '#b45309';
  ctx.font = 'bold 16px sans-serif';
  ctx.textAlign = 'right';
  ctx.fillText(unit, canvas.width - 14, 20);
  const tex = new THREE.CanvasTexture(canvas);
  tex.anisotropy = 4;
  return tex;
}

function createLabManualTexture(THREE, lab, checkedCount, lastReading) {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 640;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = '#f8f5ec';
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  const grad = ctx.createLinearGradient(492, 0, 532, 0);
  grad.addColorStop(0, 'rgba(15,23,42,0.02)');
  grad.addColorStop(0.5, 'rgba(15,23,42,0.22)');
  grad.addColorStop(1, 'rgba(15,23,42,0.02)');
  ctx.fillStyle = grad;
  ctx.fillRect(492, 0, 40, 640);

  ctx.strokeStyle = '#334155';
  ctx.lineWidth = 4;
  for (let y = 36; y < 620; y += 34) {
    ctx.beginPath();
    ctx.arc(512, y, 12, Math.PI * 0.15, Math.PI * 0.85);
    ctx.stroke();
  }

  ctx.fillStyle = '#0f172a';
  ctx.font = 'bold 20px sans-serif';
  ctx.fillText('CBSE CLASS 12 LAB MANUAL', 36, 48);
  ctx.fillStyle = '#0369a1';
  ctx.font = 'bold 15px monospace';
  ctx.fillText(lab.subjectLabel.toUpperCase(), 36, 74);

  ctx.strokeStyle = '#cbd5e1';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(36, 88);
  ctx.lineTo(476, 88);
  ctx.stroke();

  ctx.fillStyle = '#1e293b';
  ctx.font = 'bold 17px sans-serif';
  ctx.fillText('AIM:', 36, 122);
  ctx.font = '15px sans-serif';
  const aimWords = (lab.aim || '').split(' ');
  let line = '';
  let y = 146;
  for (const w of aimWords) {
    const test = line + w + ' ';
    if (ctx.measureText(test).width > 435) {
      ctx.fillText(line, 36, y);
      line = w + ' ';
      y += 22;
    } else line = test;
  }
  ctx.fillText(line, 36, y);

  y += 38;
  ctx.fillStyle = '#0f172a';
  ctx.font = 'bold 17px sans-serif';
  ctx.fillText('KEY FORMULAS:', 36, y);
  y += 28;
  (lab.formulas || []).slice(0, 2).forEach((f) => {
    ctx.fillStyle = '#0f766e';
    ctx.font = 'bold 16px monospace';
    ctx.fillText(`${f.name}: ${f.eq}`, 36, y);
    y += 26;
  });

  ctx.fillStyle = '#475569';
  ctx.font = 'bold 15px monospace';
  ctx.fillText(`Least Count: ${lab.leastCount}`, 36, 560);
  ctx.fillText(`Checklist: ${checkedCount}/${(lab.procedure || []).length} done`, 36, 588);

  ctx.fillStyle = '#0f172a';
  ctx.font = 'bold 20px sans-serif';
  ctx.fillText('OBSERVATION & VIVA LOG', 556, 48);
  ctx.beginPath();
  ctx.moveTo(556, 88);
  ctx.lineTo(988, 88);
  ctx.stroke();

  ctx.fillStyle = '#334155';
  ctx.font = 'bold 15px monospace';
  ctx.fillText(`Target / Ref: ${lab.trueValueLabel}`, 556, 126);

  ctx.fillStyle = '#0f172a';
  ctx.font = 'bold 16px sans-serif';
  ctx.fillText('Latest Logged Reading:', 556, 174);
  ctx.fillStyle = '#1d4ed8';
  ctx.font = '15px monospace';
  if (lastReading) {
    const summary = [lastReading.c1, lastReading.c2, lastReading.c3, lastReading.c4].filter(Boolean).join(' | ');
    ctx.fillText(summary.slice(0, 46), 556, 204);
  } else {
    ctx.fillStyle = '#64748b';
    ctx.fillText('No reading logged yet.', 556, 204);
  }

  ctx.fillStyle = '#0f172a';
  ctx.font = 'bold 16px sans-serif';
  ctx.fillText('Exam Precaution:', 556, 268);
  ctx.fillStyle = '#334155';
  ctx.font = '15px sans-serif';
  const tip = (lab.tips && lab.tips[0]) || 'Remove parallax and tap gently.';
  const tipWords = tip.split(' ');
  let tline = '';
  let ty = 296;
  for (const w of tipWords) {
    const test = tline + w + ' ';
    if (ctx.measureText(test).width > 425) {
      ctx.fillText(tline, 556, ty);
      tline = w + ' ';
      ty += 22;
    } else tline = test;
  }
  ctx.fillText(tline, 556, ty);

  ctx.fillStyle = '#991b1b';
  ctx.font = 'italic 14px serif';
  ctx.fillText('Click book in 3D to jump to Procedure & Checklist', 556, 588);

  const tex = new THREE.CanvasTexture(canvas);
  tex.anisotropy = 4;
  return tex;
}

// ============================================================================
// 3D LAB STUDIO CANVAS (Three.js r128 + Hands + Lab Manual + Examiner)
// ============================================================================
function LabStudio3D({
  activeLabId,
  activeLab,
  checkedCount,
  lastReading,
  darkMode,
  cameraPreset,
  locked,
  highQuality,
  examinerMode,
  showHands,
  showLabels,
  wiresConnected,
  simState,
  onManualClick,
}) {
  const mountRef = useRef(null);
  const threeReady = useThreeLoader();
  const sceneRef = useRef(null);
  const appGroupRef = useRef(null);
  const avatarGroupRef = useRef(null);
  const handsGroupRef = useRef(null);
  const manualMeshRef = useRef(null);
  const cameraRef = useRef(null);
  const controlsRef = useRef({
    theta: 0.0,
    phi: 1.16,
    radius: 138,
    target: { x: 0, y: 12, z: 2 },
    isDragging: false,
    lastX: 0,
    lastY: 0,
  });

  useEffect(() => {
    const c = controlsRef.current;
    if (cameraPreset === 'bench') {
      c.theta = 0.0; c.phi = 1.16; c.radius = 138; c.target = { x: 0, y: 12, z: 2 };
    } else if (cameraPreset === 'closeup') {
      c.theta = 0.12; c.phi = 1.28; c.radius = 66; c.target = { x: 0, y: 14, z: 3 };
    } else if (cameraPreset === 'topdown') {
      c.theta = 0.0; c.phi = 0.28; c.radius = 132; c.target = { x: 0, y: 4, z: 2 };
    } else if (cameraPreset === 'examiner') {
      c.theta = 0.0; c.phi = 1.32; c.radius = 105; c.target = { x: 0, y: 38, z: -45 };
    }
  }, [cameraPreset]);

  useEffect(() => {
    if (!threeReady || !mountRef.current) return;
    const THREE = window.THREE;
    const container = mountRef.current;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(darkMode ? 0x0b1220 : 0xe2e8f0);
    scene.fog = new THREE.Fog(darkMode ? 0x0b1220 : 0xe2e8f0, 185, 430);
    sceneRef.current = scene;

    const camera = new THREE.PerspectiveCamera(42, container.clientWidth / Math.max(container.clientHeight, 1), 1, 1000);
    cameraRef.current = camera;

    const renderer = new THREE.WebGLRenderer({ antialias: highQuality, powerPreference: 'high-performance' });
    renderer.setPixelRatio(highQuality ? Math.min(window.devicePixelRatio || 1, 2) : 1);
    renderer.setSize(container.clientWidth, container.clientHeight);
    renderer.shadowMap.enabled = highQuality;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    const hemiLight = new THREE.HemisphereLight(0xffffff, darkMode ? 0x1e293b : 0x64748b, darkMode ? 0.8 : 1.05);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xfffbeb, 1.2);
    keyLight.position.set(60, 145, 85);
    keyLight.castShadow = highQuality;
    keyLight.shadow.mapSize.width = 1024;
    keyLight.shadow.mapSize.height = 1024;
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0x38bdf8, 0.45);
    rimLight.position.set(-80, 65, -70);
    scene.add(rimLight);

    const benchCanvas = document.createElement('canvas');
    benchCanvas.width = 512; benchCanvas.height = 512;
    const bctx = benchCanvas.getContext('2d');
    bctx.fillStyle = darkMode ? '#4a3525' : '#b88a5a';
    bctx.fillRect(0, 0, 512, 512);
    for (let i = 0; i < 220; i++) {
      bctx.fillStyle = i % 2 === 0 ? 'rgba(0,0,0,0.07)' : 'rgba(255,255,255,0.04)';
      bctx.fillRect(0, Math.random() * 512, 512, 1 + Math.random() * 3);
    }
    const benchTex = new THREE.CanvasTexture(benchCanvas);
    benchTex.wrapS = benchTex.wrapT = THREE.RepeatWrapping;

    const bench = new THREE.Mesh(
      new THREE.BoxGeometry(200, 6, 86),
      new THREE.MeshStandardMaterial({ map: benchTex, bumpMap: benchTex, bumpScale: 0.35, roughness: 0.62, metalness: 0.08 })
    );
    bench.position.set(0, -3, 2);
    bench.receiveShadow = true;
    scene.add(bench);

    const tileCanvas = document.createElement('canvas');
    tileCanvas.width = 256; tileCanvas.height = 256;
    const tctx = tileCanvas.getContext('2d');
    tctx.fillStyle = darkMode ? '#1e293b' : '#f1f5f9';
    tctx.fillRect(0, 0, 256, 256);
    tctx.strokeStyle = darkMode ? '#334155' : '#cbd5e1';
    tctx.lineWidth = 3;
    tctx.strokeRect(0, 0, 128, 128);
    tctx.strokeRect(128, 0, 128, 128);
    tctx.strokeRect(0, 128, 128, 128);
    tctx.strokeRect(128, 128, 128, 128);
    const tileTex = new THREE.CanvasTexture(tileCanvas);
    tileTex.wrapS = tileTex.wrapT = THREE.RepeatWrapping;
    tileTex.repeat.set(4, 2);
    const wall = new THREE.Mesh(
      new THREE.PlaneGeometry(380, 200),
      new THREE.MeshStandardMaterial({ map: tileTex, roughness: 0.85 })
    );
    wall.position.set(0, 70, -105);
    scene.add(wall);

    const avatar = new THREE.Group();
    avatar.position.set(0, 0, -54);
    const skinMat = new THREE.MeshStandardMaterial({ color: 0xd9a787, roughness: 0.68 });
    const coatMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.85 });
    const shirtMat = new THREE.MeshStandardMaterial({ color: 0x1d4ed8, roughness: 0.7 });
    const hairMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.9 });

    const torso = new THREE.Mesh(new THREE.BoxGeometry(22, 34, 12), coatMat);
    torso.position.set(0, 22, 0);
    torso.castShadow = true;
    avatar.add(torso);

    const collar = new THREE.Mesh(new THREE.BoxGeometry(7, 10, 12.6), shirtMat);
    collar.position.set(0, 32, 0);
    avatar.add(collar);

    const headGroup = new THREE.Group();
    headGroup.position.set(0, 46, 0);
    const head = new THREE.Mesh(new THREE.SphereGeometry(7.2, 24, 24), skinMat);
    head.castShadow = true;
    headGroup.add(head);
    const hair = new THREE.Mesh(new THREE.SphereGeometry(7.4, 20, 14, 0, Math.PI * 2, 0, Math.PI * 0.55), hairMat);
    hair.position.set(0, 0.8, -0.5);
    headGroup.add(hair);
    const glasses = new THREE.Mesh(new THREE.BoxGeometry(9.5, 1.4, 1.2), new THREE.MeshStandardMaterial({ color: 0x0f172a, metalness: 0.8, roughness: 0.2 }));
    glasses.position.set(0, 0.5, 6.8);
    headGroup.add(glasses);
    avatar.add(headGroup);
    avatar.userData.headGroup = headGroup;

    const leftArm = new THREE.Mesh(new THREE.CylinderGeometry(2.8, 2.4, 24, 12), coatMat);
    leftArm.position.set(-13.5, 22, 4);
    leftArm.rotation.x = -0.35;
    avatar.add(leftArm);

    const rightArm = new THREE.Mesh(new THREE.CylinderGeometry(2.8, 2.4, 24, 12), coatMat);
    rightArm.position.set(13.5, 22, 7);
    rightArm.rotation.x = -0.75;
    avatar.add(rightArm);

    const clipboard = new THREE.Mesh(new THREE.BoxGeometry(10, 13, 0.8), new THREE.MeshStandardMaterial({ color: 0x92400e, roughness: 0.6 }));
    clipboard.position.set(13, 21, 16);
    clipboard.rotation.set(-0.5, -0.25, 0);
    avatar.add(clipboard);

    const paper = new THREE.Mesh(new THREE.BoxGeometry(8.6, 11.2, 0.2), new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.9 }));
    paper.position.set(13, 21.1, 16.45);
    paper.rotation.set(-0.5, -0.25, 0);
    avatar.add(paper);

    scene.add(avatar);
    avatarGroupRef.current = avatar;

    const manualGroup = new THREE.Group();
    manualGroup.position.set(66, 0.8, 24);
    manualGroup.rotation.y = -0.24;
    const cover = new THREE.Mesh(new THREE.BoxGeometry(36, 1.2, 24), new THREE.MeshStandardMaterial({ color: 0x1e3a8a, roughness: 0.6 }));
    cover.castShadow = true;
    manualGroup.add(cover);
    const pagesMesh = new THREE.Mesh(
      new THREE.BoxGeometry(34, 1.4, 22),
      new THREE.MeshStandardMaterial({ roughness: 0.85 })
    );
    pagesMesh.position.set(0, 0.4, 0);
    manualGroup.add(pagesMesh);
    manualMeshRef.current = pagesMesh;
    scene.add(manualGroup);

    const handsRig = new THREE.Group();
    const handSkin = new THREE.MeshStandardMaterial({ color: 0xe2b49a, roughness: 0.62, metalness: 0.02 });
    const sleeveMat = new THREE.MeshStandardMaterial({ color: 0xf1f5f9, roughness: 0.85 });

    const buildHand = (side) => {
      const hg = new THREE.Group();
      const forearm = new THREE.Mesh(new THREE.CylinderGeometry(3.4, 2.9, 28, 14), sleeveMat);
      forearm.rotation.x = Math.PI / 2;
      forearm.position.set(0, 0, 14);
      hg.add(forearm);
      const palm = new THREE.Mesh(new THREE.BoxGeometry(7.2, 2.4, 7.6), handSkin);
      palm.castShadow = true;
      hg.add(palm);
      for (let f = 0; f < 4; f++) {
        const finger = new THREE.Mesh(new THREE.CylinderGeometry(0.85, 0.72, 4.6, 10), handSkin);
        finger.rotation.x = Math.PI / 2.4;
        finger.position.set((f - 1.5) * 1.85, -0.4, -5.2);
        hg.add(finger);
      }
      const thumb = new THREE.Mesh(new THREE.CylinderGeometry(0.95, 0.8, 3.8, 10), handSkin);
      thumb.rotation.z = side * 0.7;
      thumb.rotation.x = Math.PI / 3;
      thumb.position.set(side * 4.2, -0.3, -1.8);
      hg.add(thumb);
      return hg;
    };

    const leftHand = buildHand(1);
    const rightHand = buildHand(-1);
    handsRig.add(leftHand);
    handsRig.add(rightHand);
    handsRig.userData.leftHand = leftHand;
    handsRig.userData.rightHand = rightHand;
    scene.add(handsRig);
    handsGroupRef.current = handsRig;

    const appGroup = new THREE.Group();
    scene.add(appGroup);
    appGroupRef.current = appGroup;

    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2();

    const el = renderer.domElement;
    const onDown = (e) => {
      const clientX = e.clientX || (e.touches && e.touches[0].clientX) || 0;
      const clientY = e.clientY || (e.touches && e.touches[0].clientY) || 0;
      const rect = el.getBoundingClientRect();
      pointer.x = ((clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(pointer, camera);
      const hits = raycaster.intersectObjects(manualGroup.children, true);
      if (hits.length > 0 && onManualClick) {
        labAudio.playPageFlip();
        onManualClick();
        return;
      }
      if (locked) return;
      controlsRef.current.isDragging = true;
      controlsRef.current.lastX = clientX;
      controlsRef.current.lastY = clientY;
    };
    const onMove = (e) => {
      if (locked || !controlsRef.current.isDragging) return;
      const x = e.clientX || (e.touches && e.touches[0].clientX) || 0;
      const y = e.clientY || (e.touches && e.touches[0].clientY) || 0;
      const dx = x - controlsRef.current.lastX;
      const dy = y - controlsRef.current.lastY;
      controlsRef.current.theta -= dx * 0.0065;
      controlsRef.current.phi = Math.max(0.22, Math.min(1.48, controlsRef.current.phi - dy * 0.0065));
      controlsRef.current.lastX = x;
      controlsRef.current.lastY = y;
    };
    const onUp = () => { controlsRef.current.isDragging = false; };
    const onWheel = (e) => {
      if (locked) return;
      controlsRef.current.radius = Math.max(45, Math.min(210, controlsRef.current.radius + e.deltaY * 0.08));
    };

    el.addEventListener('mousedown', onDown);
    window.addEventListener('mousemove', onMove);
    window.addEventListener('mouseup', onUp);
    el.addEventListener('wheel', onWheel, { passive: true });
    el.addEventListener('touchstart', onDown, { passive: true });
    window.addEventListener('touchmove', onMove, { passive: true });
    window.addEventListener('touchend', onUp);

    const onResize = () => {
      if (!container) return;
      const w = container.clientWidth;
      const h = Math.max(container.clientHeight, 1);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener('resize', onResize);

    let rafId;
    const clock = new THREE.Clock();
    const animate = () => {
      rafId = requestAnimationFrame(animate);
      const t = clock.getElapsedTime();

      if (avatarGroupRef.current) {
        avatarGroupRef.current.visible = examinerMode !== 'hidden';
        avatarGroupRef.current.position.y = Math.sin(t * 1.6) * 0.45;
        const hg = avatarGroupRef.current.userData.headGroup;
        if (hg) {
          hg.rotation.x = examinerMode === 'viva' ? Math.sin(t * 3.2) * 0.12 : Math.sin(t * 0.9) * 0.04;
          hg.rotation.y = Math.sin(t * 0.6) * 0.08;
        }
      }

      if (handsGroupRef.current) {
        const visible = showHands && cameraPreset !== 'examiner';
        handsGroupRef.current.visible = visible;
        const lh = handsGroupRef.current.userData.leftHand;
        const rh = handsGroupRef.current.userData.rightHand;
        if (visible && lh && rh) {
          if (activeLabId === 'metre-bridge') {
            const jx = (simState.jockeyPos - 50);
            rh.position.lerp(new THREE.Vector3(jx, 16.5, 16), 0.14);
            rh.rotation.set(0.35, 0, Math.sin(t * 6) * 0.04);
            lh.position.lerp(new THREE.Vector3(-34, 12, 26), 0.1);
            lh.rotation.set(0.25, 0.2, 0);
          } else if (activeLabId === 'convex-lens') {
            const sx = Math.min(62, Math.max(12, simState.screenPos * 0.85));
            rh.position.lerp(new THREE.Vector3(sx, 14, 13), 0.14);
            rh.rotation.set(0.2, -0.2, 0);
            const ox = -Math.min(62, Math.max(12, simState.objU * 0.85));
            lh.position.lerp(new THREE.Vector3(ox, 13, 13), 0.14);
            lh.rotation.set(0.2, 0.2, 0);
          } else if (activeLabId === 'kmno4-titration') {
            rh.position.lerp(new THREE.Vector3(4 + Math.cos(t * 5) * 2.2, 11, 8 + Math.sin(t * 5) * 2.2), 0.18);
            rh.rotation.set(0.15, Math.sin(t * 5) * 0.15, 0);
            lh.position.lerp(new THREE.Vector3(4, 24, 9), 0.12);
            lh.rotation.set(0.3, 0, 0);
          } else if (activeLabId === 'salt-analysis') {
            rh.position.lerp(new THREE.Vector3(-12 + Math.sin(t * 2.5) * 2, 23, 11), 0.12);
            rh.rotation.set(0.25, 0.1, 0);
            lh.position.lerp(new THREE.Vector3(16, 14, 14), 0.12);
            lh.rotation.set(0.25, -0.1, 0);
          } else {
            rh.position.lerp(new THREE.Vector3(24, 14, 22), 0.12);
            lh.position.lerp(new THREE.Vector3(-24, 14, 22), 0.12);
          }
        }
      }

      const c = controlsRef.current;
      const x = c.target.x + c.radius * Math.sin(c.phi) * Math.sin(c.theta);
      const y = c.target.y + c.radius * Math.cos(c.phi);
      const z = c.target.z + c.radius * Math.sin(c.phi) * Math.cos(c.theta);
      camera.position.lerp(new THREE.Vector3(x, y, z), 0.14);
      camera.lookAt(c.target.x, c.target.y, c.target.z);

      renderer.render(scene, camera);
    };
    animate();

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('mousemove', onMove);
      window.removeEventListener('mouseup', onUp);
      window.removeEventListener('touchmove', onMove);
      window.removeEventListener('touchend', onUp);
      window.removeEventListener('resize', onResize);
      renderer.dispose();
    };
  }, [threeReady, darkMode, highQuality, locked, examinerMode, showHands, cameraPreset, activeLabId]);

  useEffect(() => {
    if (!threeReady || !manualMeshRef.current) return;
    const THREE = window.THREE;
    const tex = createLabManualTexture(THREE, activeLab, checkedCount, lastReading);
    manualMeshRef.current.material.map = tex;
    manualMeshRef.current.material.needsUpdate = true;
  }, [threeReady, activeLab, checkedCount, lastReading]);

  useEffect(() => {
    if (!threeReady || !appGroupRef.current) return;
    const THREE = window.THREE;
    const group = appGroupRef.current;
    while (group.children.length > 0) group.remove(group.children[0]);

    const brassMat = new THREE.MeshStandardMaterial({ color: 0xd4a017, metalness: 0.82, roughness: 0.25 });
    const darkMetal = new THREE.MeshStandardMaterial({ color: 0x334155, metalness: 0.65, roughness: 0.35 });
    const glassMat = new THREE.MeshPhysicalMaterial({ color: 0xe0f2fe, transparent: true, opacity: 0.44, roughness: 0.08, metalness: 0.05 });

    const addCable = (p1, p2, sag = -6, color = 0xdc2626) => {
      if (!wiresConnected) return;
      const mid = new THREE.Vector3((p1[0] + p2[0]) / 2, Math.min(p1[1], p2[1]) + sag, (p1[2] + p2[2]) / 2 + 5);
      const curve = new THREE.CatmullRomCurve3([new THREE.Vector3(...p1), mid, new THREE.Vector3(...p2)]);
      const cable = new THREE.Mesh(new THREE.TubeGeometry(curve, 20, 0.42, 8, false), new THREE.MeshStandardMaterial({ color, roughness: 0.55 }));
      group.add(cable);
    };

    const addLabel = (text, x, y, z) => {
      if (!showLabels) return;
      const sp = createTextLabelSprite(THREE, text);
      sp.position.set(x, y, z);
      group.add(sp);
    };

    if (activeLabId === 'metre-bridge') {
      const base = new THREE.Mesh(new THREE.BoxGeometry(108, 2.5, 18), new THREE.MeshStandardMaterial({ color: 0x78350f, roughness: 0.7 }));
      base.position.set(0, 1.25, 6); base.castShadow = true; group.add(base);
      const scaleTex = createScaleTexture(THREE, 0, 100, 'cm', 1024);
      const scaleStrip = new THREE.Mesh(new THREE.PlaneGeometry(100, 5.2), new THREE.MeshBasicMaterial({ map: scaleTex }));
      scaleStrip.rotation.x = -Math.PI / 2; scaleStrip.position.set(0, 2.6, 12.2); group.add(scaleStrip);
      const wire = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, 100, 12), new THREE.MeshStandardMaterial({ color: 0x94a3b8, metalness: 0.9, roughness: 0.2 }));
      wire.rotation.z = Math.PI / 2; wire.position.set(0, 2.8, 9.5); group.add(wire);
      [-51, 0, 51].forEach((px) => {
        const strip = new THREE.Mesh(new THREE.BoxGeometry(px === 0 ? 18 : 6, 0.8, 10), brassMat);
        strip.position.set(px, 2.9, 5); group.add(strip);
      });
      const rBox = new THREE.Mesh(new THREE.BoxGeometry(20, 9, 14), new THREE.MeshStandardMaterial({ color: 0x451a03, roughness: 0.6 }));
      rBox.position.set(-28, 4.5, -14); rBox.castShadow = true; group.add(rBox);
      const galv = new THREE.Mesh(new THREE.BoxGeometry(16, 16, 10), new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.5 }));
      galv.position.set(0, 8, -16); galv.castShadow = true; group.add(galv);
      const dial = new THREE.Mesh(new THREE.CircleGeometry(6, 24), new THREE.MeshStandardMaterial({ color: 0xf8fafc }));
      dial.position.set(0, 9, -10.8); group.add(dial);
      const deflection = Math.max(-1, Math.min(1, simState.galvDeflection / 30));
      const needle = new THREE.Mesh(new THREE.BoxGeometry(0.45, 5, 0.3), new THREE.MeshStandardMaterial({ color: 0xdc2626 }));
      needle.position.set(0, 9, -10.5); needle.rotation.z = -deflection * 0.85; group.add(needle);
      const jx = (simState.jockeyPos - 50);
      const jockey = new THREE.Mesh(new THREE.ConeGeometry(1.4, 8, 12), brassMat);
      jockey.position.set(jx, 7.2, 9.5); jockey.rotation.x = Math.PI; group.add(jockey);
      const handle = new THREE.Mesh(new THREE.CylinderGeometry(1.1, 1.1, 7, 12), new THREE.MeshStandardMaterial({ color: 0xdc2626 }));
      handle.position.set(jx, 13.5, 9.5); group.add(handle);
      addCable([-28, 8, -14], [-51, 3.2, 5], -5, 0xdc2626);
      addCable([0, 6, -12], [jx, 14, 9.5], -7, 0x2563eb);
      addLabel('Metre Bridge (100 cm)', 0, 6, 16);
      addLabel('Resistance Box (R)', -28, 15, -14);
      addLabel('Galvanometer (0-Center)', 0, 22, -16);
      addLabel('Jockey', jx, 21, 9.5);
    } else if (activeLabId === 'convex-lens') {
      const rail = new THREE.Mesh(new THREE.BoxGeometry(144, 2.5, 8), darkMetal);
      rail.position.set(0, 1.25, 0); rail.castShadow = true; group.add(rail);
      const benchTex = createScaleTexture(THREE, 0, 150, 'cm', 1024);
      const railScale = new THREE.Mesh(new THREE.PlaneGeometry(140, 3.2), new THREE.MeshBasicMaterial({ map: benchTex }));
      railScale.rotation.x = -Math.PI / 2; railScale.position.set(0, 2.55, 2.2); group.add(railScale);
      const lensHolder = new THREE.Mesh(new THREE.BoxGeometry(2, 18, 2), brassMat);
      lensHolder.position.set(0, 10, 0); group.add(lensHolder);
      const lens = new THREE.Mesh(new THREE.SphereGeometry(7.5, 24, 24), glassMat);
      lens.scale.set(0.22, 1, 1); lens.position.set(0, 20, 0); group.add(lens);
      const ox = -Math.min(62, Math.max(12, simState.objU * 0.85));
      const candle = new THREE.Mesh(new THREE.CylinderGeometry(1.2, 1.4, 12, 14), new THREE.MeshStandardMaterial({ color: 0xfef3c7 }));
      candle.position.set(ox, 10, 0); group.add(candle);
      const flame = new THREE.Mesh(new THREE.ConeGeometry(1.0, 4, 12), new THREE.MeshBasicMaterial({ color: 0xf97316 }));
      flame.position.set(ox, 18.5, 0); group.add(flame);
      const sx = Math.min(62, Math.max(12, simState.screenPos * 0.85));
      const screen = new THREE.Mesh(new THREE.BoxGeometry(1.2, 22, 18), new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.9 }));
      screen.position.set(sx, 14, 0); screen.castShadow = true; group.add(screen);
      const sharpFactor = Math.max(0.15, 1 - Math.abs(simState.screenPos - simState.idealV) / 18);
      const spot = new THREE.Mesh(
        new THREE.CircleGeometry(1.5 + (1 - sharpFactor) * 4.5, 20),
        new THREE.MeshBasicMaterial({ color: 0xfb923c, transparent: true, opacity: 0.25 + sharpFactor * 0.7 })
      );
      spot.rotation.y = -Math.PI / 2; spot.position.set(sx - 0.68, 17, 0); group.add(spot);
      const rayPts = [
        new THREE.Vector3(ox, 18.5, 0),
        new THREE.Vector3(0, 18.5, 0),
        new THREE.Vector3(sx - 0.7, 14, 0),
      ];
      group.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(rayPts), new THREE.LineBasicMaterial({ color: 0xfde047 })));
      addLabel('Convex Lens', 0, 31, 0);
      addLabel('Object Needle / Candle', ox, 25, 0);
      addLabel('White Screen', sx, 29, 0);
    } else if (activeLabId === 'pn-diode') {
      const board = new THREE.Mesh(new THREE.BoxGeometry(64, 3, 40), new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.8 }));
      board.position.set(0, 1.5, 4); board.castShadow = true; group.add(board);
      const diode = new THREE.Mesh(new THREE.CylinderGeometry(2.5, 2.5, 11, 16), darkMetal);
      diode.rotation.z = Math.PI / 2; diode.position.set(0, 6.5, 8); group.add(diode);
      const band = new THREE.Mesh(new THREE.CylinderGeometry(2.58, 2.58, 1.8, 16), new THREE.MeshStandardMaterial({ color: 0xe2e8f0 }));
      band.rotation.z = Math.PI / 2; band.position.set(3.2, 6.5, 8); group.add(band);
      [-20, 20].forEach((px, idx) => {
        const meter = new THREE.Mesh(new THREE.BoxGeometry(18, 16, 12), new THREE.MeshStandardMaterial({ color: idx === 0 ? 0x1e3a8a : 0x7f1d1d }));
        meter.position.set(px, 8, -10); meter.castShadow = true; group.add(meter);
      });
      addCable([-20, 8, -4], [-5.5, 6.5, 8], -4, 0xef4444);
      addCable([20, 8, -4], [5.5, 6.5, 8], -4, 0x0f172a);
      addLabel('p-n Junction Diode', 0, 12, 8);
      addLabel('Voltmeter (V)', -20, 20, -10);
      addLabel('Ammeter (mA/µA)', 20, 20, -10);
    } else if (activeLabId === 'kmno4-titration') {
      const standBase = new THREE.Mesh(new THREE.BoxGeometry(26, 2, 18), darkMetal);
      standBase.position.set(0, 1, -2); group.add(standBase);
      const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.9, 0.9, 68, 14), brassMat);
      rod.position.set(-8, 35, -8); group.add(rod);
      const tile = new THREE.Mesh(new THREE.BoxGeometry(18, 0.6, 18), new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.3 }));
      tile.position.set(4, 2.2, 0); group.add(tile);
      const ratio = Math.min(1, simState.buretteVol / 20.0);
      const flaskColor = ratio < 0.96 ? 0xf8fafc : (ratio <= 1.04 ? 0xfbcfe8 : 0xbe185d);
      const flask = new THREE.Mesh(new THREE.ConeGeometry(8.5, 16, 24), new THREE.MeshPhysicalMaterial({ color: flaskColor, transparent: true, opacity: 0.68, roughness: 0.1 }));
      flask.position.set(4, 10.5, 0); flask.castShadow = true; group.add(flask);
      const burette = new THREE.Mesh(new THREE.CylinderGeometry(1.6, 1.6, 40, 18), glassMat);
      burette.position.set(4, 42, 0); group.add(burette);
      const fillFrac = Math.max(0.05, 1 - simState.buretteVol / 50);
      const liqH = 36 * fillFrac;
      const liq = new THREE.Mesh(new THREE.CylinderGeometry(1.38, 1.38, liqH, 16), new THREE.MeshStandardMaterial({ color: 0x701a75, roughness: 0.2 }));
      liq.position.set(4, 24 + liqH / 2, 0); group.add(liq);
      addLabel('Burette (KMnO₄)', 4, 65, 0);
      addLabel('Conical Flask', 4, 21, 8);
      addLabel('Retort Stand', -8, 42, -8);
    } else if (activeLabId === 'salt-analysis') {
      const bBase = new THREE.Mesh(new THREE.CylinderGeometry(6, 7.5, 2.5, 20), darkMetal);
      bBase.position.set(-18, 1.25, 4); group.add(bBase);
      const tube = new THREE.Mesh(new THREE.CylinderGeometry(1.5, 1.5, 16, 16), brassMat);
      tube.position.set(-18, 10, 4); group.add(tube);
      const sample = SALT_SAMPLES.find((s) => s.id === simState.saltSampleId) || SALT_SAMPLES[0];
      const flame = new THREE.Mesh(new THREE.ConeGeometry(2.6, 11, 16), new THREE.MeshBasicMaterial({ color: new THREE.Color(sample.color), transparent: true, opacity: 0.85 }));
      flame.position.set(-18, 23, 4); group.add(flame);
      const rack = new THREE.Mesh(new THREE.BoxGeometry(36, 3, 12), new THREE.MeshStandardMaterial({ color: 0x92400e }));
      rack.position.set(16, 1.5, 2); group.add(rack);
      [6, 16, 26].forEach((tx, idx) => {
        const tt = new THREE.Mesh(new THREE.CylinderGeometry(2.2, 2.2, 20, 16), glassMat);
        tt.position.set(tx, 12, 2); group.add(tt);
        const sol = new THREE.Mesh(new THREE.CylinderGeometry(1.9, 1.9, 7, 14), new THREE.MeshStandardMaterial({ color: idx === 0 ? new THREE.Color(sample.color) : 0x38bdf8, transparent: true, opacity: 0.72 }));
        sol.position.set(tx, 6.5, 2); group.add(sol);
      });
      addLabel('Bunsen Burner', -18, 32, 4);
      addLabel('Test Tube Rack', 16, 26, 2);
    }
    addLabel('3D Lab Manual (Click)', 66, 8, 24);
  }, [threeReady, activeLabId, simState, showLabels, wiresConnected]);

  return (
    <div ref={mountRef} className="w-full h-full relative cursor-grab active:cursor-grabbing select-none">
      {!threeReady && (
        <div className="absolute inset-0 flex flex-col items-center justify-center bg-slate-900 text-slate-200 gap-2">
          <div className="w-8 h-8 border-2 border-cyan-400 border-t-transparent rounded-full animate-spin" />
          <p className="text-xs font-mono">Initializing 1:1 Scale 3D Lab Studio...</p>
        </div>
      )}
    </div>
  );
}

// ============================================================================
// MAIN APP COMPONENT
// ============================================================================
export default function App() {
  const [darkMode, setDarkMode] = useState(true);
  const [subjectFilter, setSubjectFilter] = useState('all');
  const [activeLabId, setActiveLabId] = useState('metre-bridge');
  const [activeTab, setActiveTab] = useState('observations');

  // 3D Viewport Controls
  const [cameraPreset, setCameraPreset] = useState('bench');
  const [viewportLocked, setViewportLocked] = useState(false);
  const [highQuality, setHighQuality] = useState(true);
  const [examinerMode, setExaminerMode] = useState('guide');
  const [showHands, setShowHands] = useState(true);
  const [showLabels, setShowLabels] = useState(true);
  const [wiresConnected, setWiresConnected] = useState(true);
  const [soundEnabled, setSoundEnabled] = useState(true);

  // Interactive Simulation States
  const [knownR, setKnownR] = useState(5);
  const [jockeyPos, setJockeyPos] = useState(50);
  const [objU, setObjU] = useState(35);
  const [screenPos, setScreenPos] = useState(26);
  const [diodeBias, setDiodeBias] = useState('forward');
  const [diodeV, setDiodeV] = useState(0.75);
  const [buretteVol, setBuretteVol] = useState(12.0);
  const [saltSampleId, setSaltSampleId] = useState('cu-so4');

  // Checklists & Observations (localStorage synced)
  const [checklistState, setChecklistState] = useState(() => {
    try { return JSON.parse(localStorage.getItem('cbse_lab_checklist') || '{}'); } catch { return {}; }
  });
  const [obsLogs, setObsLogs] = useState(() => {
    try { return JSON.parse(localStorage.getItem('cbse_lab_logs') || '{}'); } catch { return {}; }
  });
  const [vivaQuizActive, setVivaQuizActive] = useState(false);
  const [vivaQuizIdx, setVivaQuizIdx] = useState(0);
  const [vivaReveal, setVivaReveal] = useState(false);

  useEffect(() => {
    localStorage.setItem('cbse_lab_checklist', JSON.stringify(checklistState));
  }, [checklistState]);

  useEffect(() => {
    localStorage.setItem('cbse_lab_logs', JSON.stringify(obsLogs));
  }, [obsLogs]);

  useEffect(() => {
    labAudio.enabled = soundEnabled;
    if (!soundEnabled) {
      labAudio.stopAll();
      return;
    }
    labAudio.setBurnerActive(activeLabId === 'salt-analysis');
    return () => labAudio.setBurnerActive(false);
  }, [soundEnabled, activeLabId]);

  const activeLab = useMemo(() => LABS.find((l) => l.id === activeLabId) || LABS[0], [activeLabId]);
  const filteredLabs = useMemo(() => LABS.filter((l) => subjectFilter === 'all' || l.subject === subjectFilter), [subjectFilter]);
  const currentLogs = obsLogs[activeLabId] || [];

  // Physics / Chemistry Solvers
  const nullPointL = useMemo(() => (knownR / (knownR + 5.0)) * 100, [knownR]);
  const galvDeflection = useMemo(() => (jockeyPos - nullPointL) * 1.4, [jockeyPos, nullPointL]);
  const idealV = useMemo(() => (objU * 15.0) / Math.max(1, objU - 15.0), [objU]);
  const diodeI = useMemo(() => {
    if (diodeBias === 'forward') return Math.min(45, 0.02 * (Math.exp(diodeV / 0.12) - 1));
    return -Math.min(18, 0.4 + diodeV * 0.6);
  }, [diodeBias, diodeV]);

  const simState = {
    knownR, jockeyPos, galvDeflection, objU, screenPos, idealV,
    diodeBias, diodeV, diodeI, buretteVol, saltSampleId,
  };

  // Live Graph Data
  const graphData = useMemo(() => {
    if (activeLabId === 'metre-bridge') {
      return Array.from({ length: 11 }, (_, i) => {
        const l = 10 + i * 8;
        return { x: l, y: +((l - nullPointL) * 1.4).toFixed(1) };
      });
    }
    if (activeLabId === 'convex-lens') {
      return [20, 25, 30, 35, 40, 45, 50].map((u) => {
        const v = (u * 15) / (u - 15);
        return { x: +(1 / u).toFixed(3), y: +(1 / v).toFixed(3) };
      });
    }
    if (activeLabId === 'pn-diode') {
      return [0, 0.2, 0.4, 0.55, 0.65, 0.72, 0.8, 0.85, 0.9].map((v) => ({
        x: v,
        y: +Math.min(45, 0.02 * (Math.exp(v / 0.12) - 1)).toFixed(2),
      }));
    }
    if (activeLabId === 'kmno4-titration') {
      return [0, 5, 10, 15, 18, 19.5, 20, 20.5, 22, 25].map((vol) => ({
        x: vol,
        y: +(vol < 20 ? 1.2 + vol * 0.04 : 6.8 + (vol - 20) * 0.5).toFixed(2),
      }));
    }
    return [1, 2, 3, 4].map((step) => ({ x: step, y: step * 25 }));
  }, [activeLabId, nullPointL]);

  const handleLogReading = () => {
    const idx = currentLogs.length + 1;
    let row = null;
    if (activeLabId === 'metre-bridge') {
      const sVal = (knownR * (100 - jockeyPos)) / Math.max(1, jockeyPos);
      row = { c1: idx, c2: `${knownR}`, c3: jockeyPos.toFixed(1), c4: (100 - jockeyPos).toFixed(1), c5: sVal.toFixed(2) };
    } else if (activeLabId === 'convex-lens') {
      const fCalc = (objU * screenPos) / (objU + screenPos);
      row = { c1: idx, c2: `-${objU}`, c3: `+${screenPos.toFixed(1)}`, c4: (1 / objU).toFixed(3), c5: fCalc.toFixed(2) };
    } else if (activeLabId === 'pn-diode') {
      row = { c1: idx, c2: diodeBias, c3: diodeV.toFixed(2), c4: diodeI.toFixed(2), c5: diodeBias === 'forward' ? 'Conducting' : 'Reverse Leak' };
    } else if (activeLabId === 'kmno4-titration') {
      const status = buretteVol < 19.6 ? 'Colourless' : (buretteVol <= 20.4 ? 'Faint Pink (EP)' : 'Dark Pink');
      row = { c1: idx, c2: '0.0', c3: buretteVol.toFixed(1), c4: buretteVol.toFixed(1), c5: status };
    } else if (activeLabId === 'salt-analysis') {
      const sample = SALT_SAMPLES.find((s) => s.id === saltSampleId) || SALT_SAMPLES[0];
      row = { c1: idx, c2: sample.label, c3: sample.flame, c4: sample.anion, c5: sample.ppt.slice(0, 26) };
    }
    if (row) {
      setObsLogs((prev) => ({ ...prev, [activeLabId]: [...currentLogs, row] }));
      labAudio.playLogConfirm();
    }
  };

  const handleExportJson = () => {
    const payload = {
      exportedAt: new Date().toISOString(),
      labId: activeLabId,
      title: activeLab.title,
      observations: currentLogs,
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${activeLabId}-lab-record.json`;
    a.click();
    URL.revokeObjectURL(url);
    labAudio.playLogConfirm();
  };

  const clearLogs = () => {
    setObsLogs((prev) => ({ ...prev, [activeLabId]: [] }));
    labAudio.playClick(420, 0.08, 0.15);
  };

  const checkedCount = (activeLab.procedure || []).filter((_, i) => !!checklistState[`${activeLabId}-${i}`]).length;
  const activeSalt = SALT_SAMPLES.find((s) => s.id === saltSampleId) || SALT_SAMPLES[0];

  // Live Examiner Coaching Hint
  const examinerHint = useMemo(() => {
    if (!wiresConnected && (activeLabId === 'metre-bridge' || activeLabId === 'pn-diode')) {
      return 'Examiner: Connect the jumper wires first before taking any reading!';
    }
    if (examinerMode === 'viva') {
      return 'Examiner (Viva Mode): Ready? Open the Viva Voce tab and start the Mock Viva Quiz.';
    }
    if (activeLabId === 'metre-bridge') {
      if (Math.abs(jockeyPos - nullPointL) < 1.2) return 'Examiner: Spot on! You found the null point (IG = 0). Click Log Reading.';
      return `Examiner: Gently tap the jockey near ${nullPointL.toFixed(0)} cm to find zero deflection.`;
    }
    if (activeLabId === 'convex-lens') {
      if (Math.abs(screenPos - idealV) < 1.5) return 'Examiner: Sharp inverted image! Confirm zero parallax and log reading.';
      return 'Examiner: Slide the screen slowly until the orange image spot is sharpest.';
    }
    if (activeLabId === 'kmno4-titration') {
      if (buretteVol >= 19.6 && buretteVol <= 20.4) return 'Examiner: Faint permanent pink end-point reached! Record the upper meniscus.';
      if (buretteVol > 20.4) return 'Examiner: Over-titrated! Dark pink means you passed the equivalence point.';
      return 'Examiner: Add KMnO₄ dropwise while swirling the conical flask.';
    }
    return 'Examiner: Follow the checklist in the 3D Lab Manual on your right.';
  }, [wiresConnected, activeLabId, examinerMode, jockeyPos, nullPointL, screenPos, idealV, buretteVol]);

  // Auto-calculated Mean & % Error for numeric labs
  const obsStats = useMemo(() => {
    if (currentLogs.length === 0) return null;
    const nums = currentLogs.map((r) => parseFloat(r.c5)).filter((n) => !Number.isNaN(n));
    if (nums.length === 0) return null;
    const mean = nums.reduce((a, b) => a + b, 0) / nums.length;
    const pctError = activeLab.trueValue ? Math.abs(((mean - activeLab.trueValue) / activeLab.trueValue) * 100) : 0;
    return { mean, pctError };
  }, [currentLogs, activeLab.trueValue]);

  const allVivaQuestions = useMemo(
    () => [...(activeLab.vivaProcedure || []), ...(activeLab.vivaConcept || [])],
    [activeLab]
  );

  return (
    <div className={`min-h-screen flex flex-col transition-colors ${darkMode ? 'bg-slate-950 text-slate-100' : 'bg-slate-100 text-slate-900'}`}>
      {/* Top Header Bar */}
      <header className={`sticky top-0 z-30 flex items-center justify-between px-4 py-2.5 border-b backdrop-blur-md print:hidden ${darkMode ? 'bg-slate-900/90 border-slate-800' : 'bg-white/90 border-slate-200'}`}>
        <div className="flex items-center gap-2.5">
          <div className="p-1.5 rounded-lg bg-gradient-to-br from-cyan-500 to-blue-600 text-white">
            <FlaskConical size={18} />
          </div>
          <div>
            <h1 className="text-sm font-bold leading-tight">CBSE Class 12 3D Virtual Lab</h1>
            <p className="text-[11px] opacity-65 font-mono">Physics (042) & Chemistry (043) · 1:1 Scale Studio</p>
          </div>
        </div>

        <div className="flex items-center gap-1.5">
          <button
            onClick={() => setSoundEnabled((s) => !s)}
            className={`flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-medium border transition ${
              soundEnabled ? 'bg-cyan-500/15 border-cyan-500/40 text-cyan-300' : 'border-slate-500/30 opacity-70'
            }`}
            title="Toggle Procedural Lab Foley Audio"
          >
            {soundEnabled ? <Volume2 size={14} /> : <VolumeX size={14} />}
            <span className="hidden md:inline">{soundEnabled ? 'Foley On' : 'Muted'}</span>
          </button>
          <button
            onClick={handleExportJson}
            className="hidden sm:flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium border border-slate-500/30 hover:bg-slate-500/15 transition"
            title="Export Observations as JSON"
          >
            <Download size={14} /> JSON
          </button>
          <button
            onClick={() => window.print()}
            className="hidden sm:flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium bg-emerald-600 hover:bg-emerald-500 text-white transition"
          >
            <Printer size={14} /> Lab Record
          </button>
          <button
            onClick={() => setDarkMode((d) => !d)}
            className="p-2 rounded-lg hover:bg-slate-500/15 transition"
            title="Toggle Dark / Light Shell"
          >
            {darkMode ? <Sun size={17} className="text-amber-400" /> : <Moon size={17} className="text-slate-700" />}
          </button>
        </div>
      </header>

      <div className="flex-1 flex flex-col lg:flex-row">
        {/* Sidebar: CBSE Syllabus Filter */}
        <aside className={`w-full lg:w-64 border-b lg:border-b-0 lg:border-r p-3 space-y-3 print:hidden ${darkMode ? 'bg-slate-900/50 border-slate-800' : 'bg-white border-slate-200'}`}>
          <div className="flex gap-1 text-[11px] font-medium">
            {[
              { id: 'all', label: 'All' },
              { id: 'physics-exp', label: 'Physics' },
              { id: 'chemistry', label: 'Chem' },
            ].map((f) => (
              <button
                key={f.id}
                onClick={() => setSubjectFilter(f.id)}
                className={`flex-1 py-1 rounded-md border transition ${subjectFilter === f.id ? 'bg-cyan-600 border-cyan-500 text-white' : 'border-slate-500/20 hover:bg-slate-500/10'}`}
              >
                {f.label}
              </button>
            ))}
          </div>

          <div className="space-y-1.5">
            {filteredLabs.map((lab) => (
              <button
                key={lab.id}
                onClick={() => { setActiveLabId(lab.id); labAudio.playClick(820, 0.04, 0.14); }}
                className={`w-full text-left p-2.5 rounded-xl border transition ${
                  activeLabId === lab.id
                    ? 'bg-cyan-500/15 border-cyan-500/50 text-cyan-200'
                    : (darkMode ? 'border-slate-800 hover:bg-slate-800/70' : 'border-slate-200 hover:bg-slate-50')
                }`}
              >
                <div className="text-[10px] font-mono opacity-65">{lab.subjectLabel}</div>
                <div className="text-xs font-semibold mt-0.5 leading-snug">{lab.title}</div>
              </button>
            ))}
          </div>

          {/* Examiner Avatar Mode */}
          <div className={`p-2.5 rounded-xl border space-y-1.5 ${darkMode ? 'border-slate-800 bg-slate-900' : 'border-slate-200 bg-slate-50'}`}>
            <div className="flex items-center gap-1.5 text-[11px] font-bold">
              <UserCheck size={13} className="text-emerald-400" /> External Examiner
            </div>
            <div className="grid grid-cols-3 gap-1 text-[10px]">
              {['guide', 'viva', 'hidden'].map((m) => (
                <button
                  key={m}
                  onClick={() => { setExaminerMode(m); if (m === 'viva') setCameraPreset('examiner'); }}
                  className={`py-1 rounded border capitalize transition ${examinerMode === m ? 'bg-emerald-600 border-emerald-400 text-white' : 'border-slate-500/20'}`}
                >
                  {m}
                </button>
              ))}
            </div>
          </div>
        </aside>

        {/* Main Workspace */}
        <main className="flex-1 flex flex-col min-w-0">
          {/* 3D Studio Stage + Live Side-by-Side Graph */}
          <div className="grid grid-cols-1 lg:grid-cols-12 border-b border-slate-800 print:hidden">
            {/* 3D Viewport */}
            <div className="lg:col-span-8 relative h-[360px] sm:h-[420px] bg-slate-900">
              <LabStudio3D
                activeLabId={activeLabId}
                activeLab={activeLab}
                checkedCount={checkedCount}
                lastReading={currentLogs[currentLogs.length - 1] || null}
                darkMode={darkMode}
                cameraPreset={cameraPreset}
                locked={viewportLocked}
                highQuality={highQuality}
                examinerMode={examinerMode}
                showHands={showHands}
                showLabels={showLabels}
                wiresConnected={wiresConnected}
                simState={simState}
                onManualClick={() => setActiveTab('procedure')}
              />

              {/* Camera Presets HUD */}
              <div className="absolute top-3 left-3 flex flex-wrap gap-1">
                {[
                  { id: 'bench', label: 'Bench' },
                  { id: 'closeup', label: 'Close-Up' },
                  { id: 'topdown', label: 'Top-Down' },
                  { id: 'examiner', label: 'Examiner' },
                ].map((cam) => (
                  <button
                    key={cam.id}
                    onClick={() => setCameraPreset(cam.id)}
                    className={`px-2 py-1 rounded-md text-[11px] font-medium backdrop-blur-md border transition ${
                      cameraPreset === cam.id ? 'bg-cyan-600/90 border-cyan-400 text-white' : 'bg-slate-900/70 border-slate-700 text-slate-200 hover:bg-slate-800'
                    }`}
                  >
                    {cam.label}
                  </button>
                ))}
              </div>

              {/* Viewport HUD: Lock, Hands & Performance */}
              <div className="absolute top-3 right-3 flex items-center gap-1.5">
                <button
                  onClick={() => { setShowLabels((l) => !l); labAudio.playClick(980, 0.04, 0.14); }}
                  className={`px-2 py-1 rounded-md text-[11px] font-medium backdrop-blur-md border ${
                    showLabels ? 'bg-cyan-600/85 border-cyan-400 text-white' : 'bg-slate-900/70 border-slate-700 text-slate-300'
                  }`}
                  title="Toggle 3D Tool Labels"
                >
                  {showLabels ? 'Labels ON' : 'Labels OFF'}
                </button>
                <button
                  onClick={() => { setWiresConnected((w) => !w); labAudio.playClick(wiresConnected ? 420 : 1280, 0.06, 0.2); }}
                  className={`px-2 py-1 rounded-md text-[11px] font-medium backdrop-blur-md border ${
                    wiresConnected ? 'bg-amber-600/85 border-amber-400 text-white' : 'bg-rose-600/85 border-rose-400 text-white'
                  }`}
                  title="Connect or Disconnect Jumper Wires"
                >
                  {wiresConnected ? 'Wires OK' : 'Connect Wires'}
                </button>
                <button
                  onClick={() => { setShowHands((h) => !h); labAudio.playClick(920, 0.04, 0.16); }}
                  className={`px-2.5 py-1 rounded-md text-[11px] font-medium backdrop-blur-md border flex items-center gap-1 ${
                    showHands ? 'bg-emerald-600/85 border-emerald-400 text-white' : 'bg-slate-900/70 border-slate-700 text-slate-300'
                  }`}
                  title="Toggle First-Person Student Hands"
                >
                  <Hand size={12} /> {showHands ? 'Hands' : 'No Hands'}
                </button>
                <button
                  onClick={() => setViewportLocked((l) => !l)}
                  className={`px-2.5 py-1 rounded-md text-[11px] font-medium backdrop-blur-md border flex items-center gap-1 ${
                    viewportLocked ? 'bg-amber-600/90 border-amber-400 text-white' : 'bg-slate-900/70 border-slate-700 text-slate-200'
                  }`}
                >
                  {viewportLocked ? <Lock size={12} /> : <Unlock size={12} />}
                  {viewportLocked ? 'Locked' : 'Take Control'}
                </button>
                <button
                  onClick={() => setHighQuality((q) => !q)}
                  className="px-2 py-1 rounded-md text-[11px] font-mono backdrop-blur-md bg-slate-900/70 border border-slate-700 text-slate-200"
                  title="Toggle Shadows & DPR"
                >
                  {highQuality ? 'HQ' : 'FAST'}
                </button>
              </div>

              {/* Live Examiner Coaching Banner */}
              {examinerMode !== 'hidden' && (
                <div className="absolute bottom-[74px] left-3 right-3 sm:right-auto max-w-md px-3 py-1.5 rounded-lg backdrop-blur-md bg-emerald-950/85 border border-emerald-500/40 text-emerald-100 text-[11px] flex items-center gap-2 shadow-lg pointer-events-none">
                  <UserCheck size={14} className="text-emerald-400 shrink-0" />
                  <span>{examinerHint}</span>
                </div>
              )}

              {/* Bottom Interactive Controls Bar */}
              <div className="absolute bottom-3 left-3 right-3 p-2.5 rounded-xl backdrop-blur-md bg-slate-900/80 border border-slate-700/80 text-white flex flex-wrap items-center gap-3">
                {activeLabId === 'metre-bridge' && (
                  <>
                    <div className="flex-1 min-w-[140px]">
                      <div className="flex justify-between text-[10px] font-mono mb-0.5">
                        <span>Jockey l: {jockeyPos.toFixed(1)} cm</span>
                        <span className="text-amber-300">Defl: {galvDeflection.toFixed(1)}</span>
                      </div>
                      <input type="range" min="5" max="95" step="0.2" value={jockeyPos} onChange={(e) => {
                        const val = +e.target.value;
                        setJockeyPos(val);
                        labAudio.playJockeyTap(Math.abs(val - nullPointL) < 1.2);
                      }} className="w-full accent-amber-500" />
                    </div>
                    <div className="w-28">
                      <div className="text-[10px] font-mono mb-0.5">Known R: {knownR} Ω</div>
                      <input type="range" min="1" max="15" step="1" value={knownR} onChange={(e) => setKnownR(+e.target.value)} className="w-full accent-cyan-500" />
                    </div>
                  </>
                )}

                {activeLabId === 'convex-lens' && (
                  <>
                    <div className="flex-1 min-w-[130px]">
                      <div className="text-[10px] font-mono mb-0.5">Object u: -{objU} cm</div>
                      <input type="range" min="20" max="55" step="1" value={objU} onChange={(e) => { setObjU(+e.target.value); labAudio.playCarriageSlide(); }} className="w-full accent-amber-500" />
                    </div>
                    <div className="flex-1 min-w-[130px]">
                      <div className="text-[10px] font-mono mb-0.5">Screen v: +{screenPos.toFixed(1)} cm (Ideal: {idealV.toFixed(1)})</div>
                      <input type="range" min="16" max="80" step="0.2" value={screenPos} onChange={(e) => { setScreenPos(+e.target.value); labAudio.playCarriageSlide(); }} className="w-full accent-cyan-500" />
                    </div>
                  </>
                )}

                {activeLabId === 'pn-diode' && (
                  <>
                    <button
                      onClick={() => setDiodeBias((b) => b === 'forward' ? 'reverse' : 'forward')}
                      className="px-2.5 py-1 rounded-md text-[11px] font-semibold bg-cyan-600"
                    >
                      {diodeBias === 'forward' ? 'Forward Bias' : 'Reverse Bias'}
                    </button>
                    <div className="flex-1 min-w-[140px]">
                      <div className="text-[10px] font-mono mb-0.5">Voltage: {diodeV.toFixed(2)} V · I: {diodeI.toFixed(2)} {diodeBias === 'forward' ? 'mA' : 'µA'}</div>
                      <input type="range" min="0" max="1.0" step="0.02" value={diodeV} onChange={(e) => setDiodeV(+e.target.value)} className="w-full accent-cyan-500" />
                    </div>
                  </>
                )}

                {activeLabId === 'kmno4-titration' && (
                  <div className="flex-1 min-w-[180px]">
                    <div className="flex justify-between text-[10px] font-mono mb-0.5">
                      <span>Burette KMnO₄: {buretteVol.toFixed(1)} mL</span>
                      <span className={buretteVol >= 19.6 && buretteVol <= 20.4 ? 'text-pink-300 font-bold' : ''}>
                        {buretteVol < 19.6 ? 'Colourless' : buretteVol <= 20.4 ? 'END POINT!' : 'Over-titrated'}
                      </span>
                    </div>
                    <input type="range" min="0" max="35" step="0.1" value={buretteVol} onChange={(e) => {
                      const val = +e.target.value;
                      if (val > buretteVol) labAudio.playStopcockTurn();
                      setBuretteVol(val);
                    }} className="w-full accent-fuchsia-500" />
                  </div>
                )}

                {activeLabId === 'salt-analysis' && (
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5 flex-1">
                    {SALT_SAMPLES.map((s) => (
                      <button
                        key={s.id}
                        onClick={() => { setSaltSampleId(s.id); labAudio.playClick(760, 0.05, 0.2); }}
                        className={`px-2 py-1.5 rounded-lg text-[10px] font-semibold border transition ${
                          saltSampleId === s.id ? 'bg-emerald-600 border-emerald-400 text-white' : 'border-slate-600 hover:bg-slate-800'
                        }`}
                      >
                        {s.label}
                      </button>
                    ))}
                  </div>
                )}

                <button
                  onClick={handleLogReading}
                  className="flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-semibold bg-emerald-600 hover:bg-emerald-500 transition shrink-0"
                >
                  <Plus size={14} /> Log Reading
                </button>
              </div>
            </div>

            {/* Live Side-by-Side Graph */}
            <div className={`lg:col-span-4 p-3 flex flex-col justify-between ${darkMode ? 'bg-slate-900' : 'bg-white'}`}>
              <div className="flex items-center justify-between mb-2">
                <h2 className="text-xs font-bold flex items-center gap-1.5">
                  <BarChart3 size={14} className="text-cyan-400" /> Live Simulation Plot
                </h2>
                <span className="text-[10px] font-mono opacity-60">{activeLab.trueValueLabel}</span>
              </div>
              <div className="h-[230px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={graphData} margin={{ top: 8, right: 12, left: -16, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke={darkMode ? '#334155' : '#e2e8f0'} />
                    <XAxis dataKey="x" stroke={darkMode ? '#94a3b8' : '#475569'} fontSize={10} />
                    <YAxis stroke={darkMode ? '#94a3b8' : '#475569'} fontSize={10} />
                    <Tooltip contentStyle={{ background: '#0f172a', border: '1px solid #334155', fontSize: '11px' }} />
                    <Line type="monotone" dataKey="y" stroke="#06b6d4" strokeWidth={2.5} dot={{ r: 3 }} />
                  </LineChart>
                </ResponsiveContainer>
              </div>
              {activeLabId === 'salt-analysis' ? (
                <div className={`mt-2 p-2.5 rounded-lg text-[11px] border ${darkMode ? 'bg-slate-800/70 border-slate-700' : 'bg-slate-50 border-slate-200'}`}>
                  <div><strong>Flame:</strong> {activeSalt.flame}</div>
                  <div><strong>Gas:</strong> {activeSalt.gas}</div>
                  <div><strong>PPT:</strong> {activeSalt.ppt}</div>
                </div>
              ) : (
                <div className={`mt-2 p-2 rounded-lg text-[11px] font-mono border ${darkMode ? 'bg-slate-800/70 border-slate-700' : 'bg-slate-50 border-slate-200'}`}>
                  Least Count: {activeLab.leastCount} · Logged: {currentLogs.length}
                </div>
              )}
            </div>
          </div>

          {/* 7 Companion Exam UI Tabs */}
          <div className="p-4 flex-1">
            {/* Required Apparatus / Tools Bar */}
            <div className="flex flex-wrap items-center gap-1.5 mb-3">
              <span className="text-[11px] font-bold opacity-70 mr-1">Apparatus & Tools:</span>
              {(activeLab.apparatus || []).map((tool, i) => (
                <span key={i} className={`px-2 py-0.5 rounded-full text-[10px] font-medium border ${darkMode ? 'bg-slate-900 border-slate-700 text-cyan-200' : 'bg-white border-slate-300 text-slate-700'}`}>
                  {tool}
                </span>
              ))}
            </div>

            <div className="flex flex-wrap gap-1.5 mb-4 border-b border-slate-800 pb-2 print:hidden">
              {[
                { id: 'procedure', label: '1. Procedure', icon: CheckSquare },
                { id: 'observations', label: '2. Observations', icon: BarChart3 },
                { id: 'short', label: '3. Short Notes', icon: BookOpen },
                { id: 'formulas', label: '4. Formulas', icon: Zap },
                { id: 'tips', label: '5. Tips & Tricks', icon: Lightbulb },
                { id: 'viva', label: '6. Viva Voce', icon: HelpCircle },
              ].map((tab) => {
                const Icon = tab.icon;
                return (
                  <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id)}
                    className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium border transition ${
                      activeTab === tab.id ? 'bg-cyan-600 border-cyan-500 text-white' : (darkMode ? 'border-slate-800 hover:bg-slate-800' : 'border-slate-200 hover:bg-slate-200')
                    }`}
                  >
                    <Icon size={13} /> {tab.label}
                  </button>
                );
              })}
            </div>

            {activeTab === 'procedure' && (
              <div className="space-y-2 max-w-3xl">
                <p className="text-xs opacity-75 mb-2"><strong>Aim:</strong> {activeLab.aim}</p>
                {activeLab.procedure.map((step, i) => {
                  const key = `${activeLabId}-${i}`;
                  const checked = !!checklistState[key];
                  return (
                    <label key={i} className={`flex items-start gap-2.5 p-2.5 rounded-xl border cursor-pointer transition ${darkMode ? 'border-slate-800 hover:bg-slate-900' : 'border-slate-200 bg-white'}`}>
                      <input type="checkbox" checked={checked} onChange={() => setChecklistState((p) => ({ ...p, [key]: !checked }))} className="mt-0.5 accent-emerald-500" />
                      <span className={`text-xs ${checked ? 'line-through opacity-50' : ''}`}>{step}</span>
                    </label>
                  );
                })}
              </div>
            )}

            {activeTab === 'observations' && (
              <div className="space-y-3">
                <div className="flex flex-wrap justify-between items-center gap-2">
                  <h3 className="text-xs font-bold">Observation Table — {activeLab.title}</h3>
                  <div className="flex items-center gap-3">
                    {obsStats && (
                      <div className="flex items-center gap-2 text-[11px] font-mono bg-cyan-500/10 border border-cyan-500/30 text-cyan-300 px-2.5 py-1 rounded-lg">
                        <span>Mean: <strong>{obsStats.mean.toFixed(2)}</strong></span>
                        <span>|</span>
                        <span>Error: <strong>{obsStats.pctError.toFixed(1)}%</strong></span>
                      </div>
                    )}
                    <button onClick={clearLogs} className="text-xs text-rose-400 hover:underline flex items-center gap-1 print:hidden">
                      <Trash2 size={12} /> Clear
                    </button>
                  </div>
                </div>
                <div className="overflow-x-auto rounded-xl border border-slate-700/60">
                  <table className="w-full text-xs text-left">
                    <thead className={darkMode ? 'bg-slate-900' : 'bg-slate-100'}>
                      <tr>{activeLab.obsHeaders.map((h) => <th key={h} className="px-3 py-2 font-mono">{h}</th>)}</tr>
                    </thead>
                    <tbody>
                      {currentLogs.length === 0 ? (
                        <tr><td colSpan={5} className="px-3 py-6 text-center opacity-50">Adjust controls above and click "Log Reading".</td></tr>
                      ) : currentLogs.map((r, i) => (
                        <tr key={i} className="border-t border-slate-800">
                          <td className="px-3 py-2 font-mono">{r.c1}</td>
                          <td className="px-3 py-2 font-mono">{r.c2}</td>
                          <td className="px-3 py-2 font-mono">{r.c3}</td>
                          <td className="px-3 py-2 font-mono">{r.c4}</td>
                          <td className="px-3 py-2 font-mono font-semibold text-cyan-400">{r.c5}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {activeTab === 'short' && (
              <ul className="space-y-2 max-w-3xl text-xs list-disc pl-5">
                {activeLab.shortNotes.map((n, i) => <li key={i} className="leading-relaxed">{n}</li>)}
              </ul>
            )}

            {activeTab === 'formulas' && (
              <div className="grid sm:grid-cols-2 gap-3 max-w-3xl">
                {activeLab.formulas.map((f, i) => (
                  <div key={i} className={`p-3 rounded-xl border ${darkMode ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200'}`}>
                    <div className="text-[11px] font-bold text-cyan-400">{f.name}</div>
                    <div className="text-sm font-mono font-bold my-1">{f.eq} <span className="text-[11px] opacity-60">({f.unit})</span></div>
                    <p className="text-[11px] opacity-75">{f.note}</p>
                  </div>
                ))}
              </div>
            )}

            {activeTab === 'tips' && (
              <div className="space-y-2 max-w-3xl">
                {activeLab.tips.map((t, i) => (
                  <div key={i} className={`p-3 rounded-xl border text-xs flex gap-2 ${darkMode ? 'bg-amber-500/10 border-amber-500/30 text-amber-200' : 'bg-amber-50 border-amber-200 text-amber-900'}`}>
                    <Lightbulb size={15} className="shrink-0 mt-0.5" /> <span>{t}</span>
                  </div>
                ))}
              </div>
            )}

            {activeTab === 'viva' && (
              <div className="space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="text-xs opacity-75">Practice examiner-style questions or run a live Mock Viva Quiz.</p>
                  <button
                    onClick={() => {
                      setVivaQuizActive((a) => !a);
                      setVivaQuizIdx(0);
                      setVivaReveal(false);
                      labAudio.playClick(980, 0.05, 0.18);
                    }}
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition ${
                      vivaQuizActive ? 'bg-rose-600 hover:bg-rose-500 text-white' : 'bg-emerald-600 hover:bg-emerald-500 text-white'
                    }`}
                  >
                    {vivaQuizActive ? 'Exit Mock Viva' : 'Start Mock Viva Quiz'}
                  </button>
                </div>

                {vivaQuizActive && allVivaQuestions.length > 0 ? (
                  <div className={`p-4 rounded-xl border max-w-2xl space-y-3 ${darkMode ? 'bg-slate-900 border-emerald-500/40' : 'bg-white border-emerald-300'}`}>
                    <div className="flex justify-between text-[11px] font-mono opacity-70">
                      <span>Question {vivaQuizIdx + 1} of {allVivaQuestions.length}</span>
                      <span className="text-emerald-400">Examiner Mode</span>
                    </div>
                    <div className="text-sm font-semibold">{allVivaQuestions[vivaQuizIdx].q}</div>
                    {vivaReveal ? (
                      <div className="p-3 rounded-lg bg-emerald-500/10 border border-emerald-500/30 text-xs">
                        <strong>Model Answer:</strong> {allVivaQuestions[vivaQuizIdx].a}
                      </div>
                    ) : null}
                    <div className="flex gap-2">
                      <button
                        onClick={() => { setVivaReveal((r) => !r); labAudio.playClick(760, 0.04, 0.15); }}
                        className="px-3 py-1.5 rounded-lg text-xs font-medium bg-cyan-600 hover:bg-cyan-500 text-white"
                      >
                        {vivaReveal ? 'Hide Answer' : 'Reveal Answer'}
                      </button>
                      <button
                        onClick={() => {
                          setVivaQuizIdx((i) => (i + 1) % allVivaQuestions.length);
                          setVivaReveal(false);
                          labAudio.playLogConfirm();
                        }}
                        className="px-3 py-1.5 rounded-lg text-xs font-medium border border-slate-500/40 hover:bg-slate-500/15"
                      >
                        Next Question →
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="grid md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <h3 className="text-xs font-bold text-emerald-400">Viva Procedure Questions</h3>
                      {activeLab.vivaProcedure.map((v, i) => (
                        <div key={i} className={`p-3 rounded-xl border text-xs ${darkMode ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200'}`}>
                          <div className="font-semibold mb-1">Q: {v.q}</div>
                          <div className="opacity-75">A: {v.a}</div>
                        </div>
                      ))}
                    </div>
                    <div className="space-y-2">
                      <h3 className="text-xs font-bold text-cyan-400">Viva Concept Questions</h3>
                      {activeLab.vivaConcept.map((v, i) => (
                        <div key={i} className={`p-3 rounded-xl border text-xs ${darkMode ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200'}`}>
                          <div className="font-semibold mb-1">Q: {v.q}</div>
                          <div className="opacity-75">A: {v.a}</div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        </main>
      </div>
    </div>
  );
}
