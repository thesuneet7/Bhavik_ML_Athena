import React, { useState, useEffect } from 'react';
import { Book, Calculator, Brain, Home, ChevronRight, Info, ArrowRight, Check, X, RefreshCw, Scroll, Globe, Lightbulb } from 'lucide-react';

/**
 * DATA & CONFIGURATION
 */

const SYSTEMS = {
  roman: {
    id: 'roman',
    name: 'Roman Numerals',
    origin: 'Ancient Rome',
    base: 'Base-10 (Sub-base 5)',
    description: 'A non-positional additive (and subtractive) system using letters from the Latin alphabet.',
    history: 'Dominant in Europe for nearly 2,000 years. It originated from Etruscan numerals and was used throughout the Roman Empire.',
    rules: [
      'Additive: Symbols are generally written largest to smallest (VI = 5 + 1 = 6).',
      'Subtractive: A smaller symbol before a larger one subtracts (IV = 5 - 1 = 4).',
      'No Zero: The Romans had no specific symbol for zero.',
      'Max 3: You generally do not repeat a symbol more than 3 times (use IV instead of IIII).'
    ],
    features: ['Additive/Subtractive Logic', 'Latin Alphabet Symbols', 'No Zero Concept']
  },
  chinese: {
    id: 'chinese',
    name: 'Chinese Numerals',
    origin: 'Ancient China',
    base: 'Base-10',
    description: 'A positional decimal system using characters for digits and multipliers (10, 100, 1000).',
    history: 'Developed around the 4th century BC. It uses characters for 1-9 and specific characters for powers of 10 (ten, hundred, thousand, etc.).',
    rules: [
      'Multiplicative Grouping: Values are stated as pairs of (digit) × (power). E.g., 200 is "Two Hundred".',
      'Zero (Ling): Used to indicate missing inner powers (e.g., 105 is "One Hundred Zero Five").',
      'Reading Direction: Left to right, largest power to smallest.'
    ],
    features: ['Multiplicative Structure', 'Character-based', 'Explicit Powers of 10']
  },
  mayan: {
    id: 'mayan',
    name: 'Mayan Numerals',
    origin: 'Mesoamerica (Maya Civilization)',
    base: 'Base-20 (Vigesimal)',
    description: 'A positional vigesimal system using three symbols: a shell (0), a dot (1), and a bar (5).',
    history: 'One of the earliest systems to develop a concept of Zero. Essential for their complex calendar systems.',
    rules: [
      'Vertical Place Value: Powers of 20 grow from bottom to top (1s, 20s, 400s...).',
      'Additive Digits: Within a place, dots (1) and bars (5) are added together.',
      'The Shell: Represents zero, acting as a placeholder for empty positions.'
    ],
    features: ['Vertical Orientation', 'Concept of Zero', 'Base-20 Structure']
  },
  babylonian: {
    id: 'babylonian',
    name: 'Babylonian Cuneiform',
    origin: 'Mesopotamia',
    base: 'Base-60 (Sexagesimal)',
    description: 'The oldest known positional system, using wedge-shaped marks on clay tablets.',
    history: 'Used by Babylonians around 2000 BC. The base-60 system is why we still have 60 seconds in a minute and 360 degrees in a circle.',
    rules: [
      'Two Symbols: A pin (1) and a chevron (10).',
      'Base-60 Grouping: Numbers up to 59 are additive. At 60, a new "place" is started to the left.',
      'Ambiguity: Early versions lacked a zero, making spacing crucial for interpretation.'
    ],
    features: ['Sexagesimal (Base-60)', 'Cuneiform Script', 'Positional System']
  }
};

/**
 * CONVERSION LOGIC
 */

const toRoman = (num) => {
  if (num <= 0 || num >= 4000) return { value: 'N/A (1-3999)', steps: ['Roman numerals traditionally support 1-3999.'] };
  
  const map = [
    [1000, 'M'], [900, 'CM'], [500, 'D'], [400, 'CD'],
    [100, 'C'], [90, 'XC'], [50, 'L'], [40, 'XL'],
    [10, 'X'], [9, 'IX'], [5, 'V'], [4, 'IV'], [1, 'I']
  ];

  let result = '';
  let n = num;
  const steps = [];

  for (const [val, symbol] of map) {
    while (n >= val) {
      result += symbol;
      n -= val;
      steps.push(`Add ${symbol} (value ${val}), remaining: ${n}`);
    }
  }
  
  return { value: result, steps };
};

const toChinese = (num) => {
    if (num === 0) return { value: '零', steps: ['Zero is 零 (líng)'] };
    if (num > 99999) return { value: 'Too Large', steps: ['Demo limited to 99,999'] };

    const digits = ['零', '一', '二', '三', '四', '五', '六', '七', '八', '九'];
    const units = ['', '十', '百', '千', '万'];
    
    let n = num;
    let str = '';
    let unitPos = 0;
    let zeroFlag = false; // To handle inner zeros
    const steps = [];

    while (n > 0) {
        const digit = n % 10;
        if (digit === 0) {
            if (!zeroFlag && unitPos > 0) {
                zeroFlag = true;
                str = digits[0] + str;
                steps.unshift(`Place 0 (placeholder) at 10^${unitPos} position`);
            }
        } else {
            zeroFlag = false;
            let segment = digits[digit] + (unitPos > 0 ? units[unitPos] : '');
            str = segment + str;
            steps.unshift(`Digit ${digit} at 10^${unitPos} (${units[unitPos] || 'ones'}) -> ${segment}`);
        }
        n = Math.floor(n / 10);
        unitPos++;
    }

    if (str.startsWith('零')) str = str.substring(1);

    return { value: str, steps };
};

// Mayan is Vigesimal (Base 20). Returns array of digits (top to bottom)
const toMayan = (num) => {
  if (num === 0) return { value: [0], steps: ['Zero is represented by a shell.'] };
  
  const digits = [];
  let n = num;
  const steps = [];

  // 1. Calculate places
  let power = 0;
  while (Math.pow(20, power + 1) <= n) {
    power++;
  }

  steps.push(`Determine places: Highest power of 20 fitting in ${num} is 20^${power} (${Math.pow(20, power)})`);

  for (let p = power; p >= 0; p--) {
    const placeValue = Math.pow(20, p);
    const digit = Math.floor(n / placeValue);
    n %= placeValue;
    digits.push(digit);
    steps.push(`Place 20^${p} (${placeValue}): Fits ${digit} times. Remainder: ${n}`);
  }

  return { value: digits, steps };
};

// Babylonian is Sexagesimal (Base 60). Returns array of digits.
const toBabylonian = (num) => {
    if (num === 0) return { value: [0], steps: ['No generic zero symbol existed initially, but later a placeholder was used.'] };
    
    const digits = [];
    let n = num;
    const steps = [];

    // Base 60 decomposition
    let power = 0;
    while(Math.pow(60, power + 1) <= n) {
        power++;
    }

    steps.push(`Determine places: Highest power of 60 fitting in ${num} is 60^${power} (${Math.pow(60, power)})`);

    for (let p = power; p >= 0; p--) {
        const placeValue = Math.pow(60, p);
        const digit = Math.floor(n / placeValue);
        n %= placeValue;
        digits.push(digit);
        steps.push(`Place 60^${p} (${placeValue}): Fits ${digit} times. Remainder: ${n}`);
    }

    return { value: digits, steps };
};

/**
 * COMPONENTS
 */

// 1. Mayan Number Renderer (SVG)
const MayanDigit = ({ value, size = 60 }) => {
    // A Mayan digit is composed of bars (5) and dots (1).
    const isZero = value === 0;
    const bars = Math.floor(value / 5);
    const dots = value % 5;
    
    const scale = size / 100;

    return (
        <div className="flex flex-col items-center justify-center border border-stone-300 bg-stone-100 rounded p-2 m-1 shadow-sm" style={{ width: size, height: size }}>
            {isZero ? (
                <svg width={80 * scale} height={50 * scale} viewBox="0 0 100 60">
                    <path d="M50 5 C80 5 95 20 95 35 C95 55 50 55 50 55 C50 55 5 55 5 35 C5 20 20 5 50 5 Z" fill="#D97706" stroke="#92400E" strokeWidth="4" />
                    <path d="M50 5 L50 55 M25 10 L25 50 M75 10 L75 50" stroke="#92400E" strokeWidth="3" fill="none" />
                </svg>
            ) : (
                <div className="flex flex-col gap-1 items-center">
                    {/* Dots Row */}
                    <div className="flex gap-2 mb-1">
                        {Array.from({ length: dots }).map((_, i) => (
                            <div key={i} className="rounded-full bg-stone-800" style={{ width: 12 * (size/60), height: 12 * (size/60) }}></div>
                        ))}
                    </div>
                    {/* Bars Stack */}
                    <div className="flex flex-col gap-1">
                        {Array.from({ length: bars }).map((_, i) => (
                            <div key={i} className="bg-stone-800 rounded-sm" style={{ width: 40 * (size/60), height: 8 * (size/60) }}></div>
                        ))}
                    </div>
                </div>
            )}
        </div>
    );
};

// 2. Babylonian Number Renderer (SVG)
const BabylonianDigit = ({ value, size = 60 }) => {
    // Value 0-59.
    const tens = Math.floor(value / 10);
    const ones = value % 10;
    
    return (
        <div className="flex items-center justify-center border border-slate-300 bg-slate-50 p-2 m-1 rounded shadow-sm gap-2" style={{ minWidth: size, height: size }}>
            {value === 0 && <span className="text-slate-400 italic text-xs">placeholder</span>}
            
            {/* Tens Group */}
            {tens > 0 && (
                <div className="flex flex-wrap gap-1" style={{ maxWidth: size/2 }}>
                    {Array.from({ length: tens }).map((_, i) => (
                         <svg key={`t-${i}`} width="12" height="12" viewBox="0 0 20 20">
                             {/* Chevron Shape (Ten) */}
                             <path d="M15 5 L5 10 L15 15 L12 10 Z" fill="#334155" /> 
                         </svg>
                    ))}
                </div>
            )}

            {/* Ones Group */}
            {ones > 0 && (
                <div className="flex flex-wrap gap-1" style={{ maxWidth: size/2 }}>
                    {Array.from({ length: ones }).map((_, i) => (
                         <svg key={`o-${i}`} width="8" height="16" viewBox="0 0 10 30">
                             {/* Pin Shape (One) */}
                             <path d="M5 0 L10 10 L5 30 L0 10 Z" fill="#334155" /> 
                         </svg>
                    ))}
                </div>
            )}
        </div>
    );
};


/**
 * MAIN APP
 */

export default function App() {
  const [activeTab, setActiveTab] = useState('home');
  const [selectedSystem, setSelectedSystem] = useState('roman');
  
  // Converter State
  const [inputNum, setInputNum] = useState(2024);
  const [conversionResult, setConversionResult] = useState(null);

  // Practice State
  const [drillScore, setDrillScore] = useState(0);
  const [drillQuestion, setDrillQuestion] = useState(null);
  const [drillInput, setDrillInput] = useState('');
  const [drillFeedback, setDrillFeedback] = useState(null);

  // Navigation Logic
  const renderContent = () => {
    switch(activeTab) {
      case 'home': return <HomeView onChangeTab={setActiveTab} />;
      case 'library': return <LibraryView system={selectedSystem} setSystem={setSelectedSystem} />;
      case 'converter': return <ConverterView 
                                  input={inputNum} 
                                  setInput={setInputNum} 
                                  system={selectedSystem} 
                                  setSystem={setSelectedSystem} 
                                  result={conversionResult}
                                  setResult={setConversionResult}
                                />;
      case 'practice': return <PracticeView />;
      default: return <HomeView onChangeTab={setActiveTab} />;
    }
  };

  return (
    <div className="flex h-screen w-full bg-slate-50 font-sans text-slate-900 overflow-hidden">
      {/* Sidebar */}
      <aside className="w-64 bg-slate-900 text-white flex flex-col shadow-xl z-20">
        <div className="p-6 border-b border-slate-700">
          <h1 className="text-xl font-bold flex items-center gap-2">
            <Globe className="w-6 h-6 text-emerald-400" />
            <span className="tracking-tight">NumeraLinguist</span>
          </h1>
          <p className="text-xs text-slate-400 mt-1">Cultural Numeral Explorer</p>
        </div>
        
        <nav className="flex-1 p-4 space-y-2">
          <NavButton active={activeTab === 'home'} onClick={() => setActiveTab('home')} icon={<Home size={18} />} label="Overview" />
          <NavButton active={activeTab === 'library'} onClick={() => setActiveTab('library')} icon={<Book size={18} />} label="System Library" />
          <NavButton active={activeTab === 'converter'} onClick={() => setActiveTab('converter')} icon={<Calculator size={18} />} label="Smart Converter" />
          <NavButton active={activeTab === 'practice'} onClick={() => setActiveTab('practice')} icon={<Brain size={18} />} label="Olympiad Zone" />
        </nav>

        <div className="p-4 bg-slate-800 text-xs text-slate-400 m-4 rounded-lg">
          <p className="mb-2 font-semibold text-slate-300">Daily Fact:</p>
          The Babylonians didn't have a true zero for over 1000 years, using a space instead!
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 overflow-auto bg-slate-50 relative">
        {renderContent()}
      </main>
    </div>
  );
}

// --- Sub Components ---

const NavButton = ({ active, onClick, icon, label }) => (
  <button 
    onClick={onClick}
    className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-all duration-200 ${
      active 
        ? 'bg-emerald-600 text-white shadow-md transform translate-x-1' 
        : 'text-slate-400 hover:bg-slate-800 hover:text-white'
    }`}
  >
    {icon}
    <span className="font-medium">{label}</span>
    {active && <ChevronRight className="ml-auto w-4 h-4 opacity-75" />}
  </button>
);

const HomeView = ({ onChangeTab }) => (
  <div className="p-8 max-w-5xl mx-auto space-y-8 animate-fade-in">
    <header className="space-y-4">
      <h2 className="text-4xl font-extrabold text-slate-800">Explore the Language of Numbers</h2>
      <p className="text-lg text-slate-600 max-w-2xl">
        Bridge the gap between linguistics and mathematics. Discover how ancient civilizations conceptualized counting through patterns, symbols, and logic.
      </p>
    </header>

    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
      <DashboardCard 
        title="Interactive Library" 
        desc="Explore Roman, Chinese, Mayan, and Babylonian systems with deep cultural context."
        icon={<Book className="w-8 h-8 text-blue-500" />}
        onClick={() => onChangeTab('library')}
        color="bg-blue-50 hover:bg-blue-100"
      />
      <DashboardCard 
        title="Logic Converter" 
        desc="Translate numbers and see the step-by-step mathematical reasoning behind them."
        icon={<Calculator className="w-8 h-8 text-emerald-500" />}
        onClick={() => onChangeTab('converter')}
        color="bg-emerald-50 hover:bg-emerald-100"
      />
      <DashboardCard 
        title="Olympiad Puzzles" 
        desc="Solve linguistic patterns and challenges modeled after Linguistics Olympiads."
        icon={<Brain className="w-8 h-8 text-purple-500" />}
        onClick={() => onChangeTab('practice')}
        color="bg-purple-50 hover:bg-purple-100"
      />
    </div>

    <section className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200">
      <h3 className="font-bold text-lg mb-4 flex items-center gap-2">
        <Lightbulb className="w-5 h-5 text-amber-500" />
        Why learn this?
      </h3>
      <div className="grid md:grid-cols-2 gap-4 text-slate-600 text-sm">
        <p>• <strong className="text-slate-800">Cognitive Flexibility:</strong> Learning Base-20 (Mayan) or Base-60 (Babylonian) breaks reliance on decimal thinking.</p>
        <p>• <strong className="text-slate-800">Cultural Insight:</strong> Understand how environment and tools (fingers, clay, shells) shaped abstract thought.</p>
        <p>• <strong className="text-slate-800">Pattern Recognition:</strong> Essential skill for computer science, linguistics, and advanced mathematics.</p>
      </div>
    </section>
  </div>
);

const DashboardCard = ({ title, desc, icon, onClick, color }) => (
  <button onClick={onClick} className={`text-left p-6 rounded-2xl border border-transparent transition-all duration-300 ${color} shadow-sm hover:shadow-md group`}>
    <div className="mb-4 bg-white w-12 h-12 rounded-xl flex items-center justify-center shadow-sm group-hover:scale-110 transition-transform">
      {icon}
    </div>
    <h3 className="text-xl font-bold text-slate-800 mb-2">{title}</h3>
    <p className="text-slate-600 text-sm leading-relaxed">{desc}</p>
    <div className="mt-4 flex items-center text-sm font-semibold opacity-60 group-hover:opacity-100 transition-opacity">
      Start Exploring <ArrowRight className="w-4 h-4 ml-1" />
    </div>
  </button>
);

const LibraryView = ({ system, setSystem }) => {
  const data = SYSTEMS[system];
  
  return (
    <div className="flex h-full">
      {/* List */}
      <div className="w-64 border-r border-slate-200 bg-white p-4 overflow-y-auto">
        <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-4">Select System</h3>
        <div className="space-y-2">
          {Object.values(SYSTEMS).map((s) => (
            <button
              key={s.id}
              onClick={() => setSystem(s.id)}
              className={`w-full text-left px-4 py-3 rounded-lg text-sm transition-colors ${
                system === s.id ? 'bg-slate-900 text-white' : 'hover:bg-slate-100 text-slate-700'
              }`}
            >
              <div className="font-bold">{s.name}</div>
              <div className="text-xs opacity-75">{s.origin}</div>
            </button>
          ))}
        </div>
      </div>

      {/* Detail */}
      <div className="flex-1 overflow-y-auto p-8 bg-slate-50">
        <div className="max-w-3xl mx-auto space-y-8 animate-slide-up">
          <header>
            <div className="flex items-center gap-3 mb-2">
               <span className="px-3 py-1 bg-emerald-100 text-emerald-800 text-xs font-bold rounded-full uppercase tracking-wider">{data.base}</span>
            </div>
            <h2 className="text-4xl font-extrabold text-slate-900 mb-2">{data.name}</h2>
            <p className="text-xl text-slate-600">{data.description}</p>
          </header>

          <section className="grid md:grid-cols-2 gap-6">
            <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
               <h4 className="font-bold text-slate-900 mb-3 flex items-center gap-2"><Scroll className="w-4 h-4" /> History & Origin</h4>
               <p className="text-slate-600 text-sm leading-relaxed">{data.history}</p>
            </div>
            <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
               <h4 className="font-bold text-slate-900 mb-3 flex items-center gap-2"><Info className="w-4 h-4" /> Key Features</h4>
               <ul className="space-y-2">
                 {data.features.map((f, i) => (
                   <li key={i} className="flex items-start gap-2 text-sm text-slate-600">
                     <Check className="w-4 h-4 text-emerald-500 mt-0.5" />
                     {f}
                   </li>
                 ))}
               </ul>
            </div>
          </section>

          <section className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
             <h4 className="font-bold text-slate-900 mb-4 text-lg">Morphology & Rules</h4>
             <div className="space-y-3">
               {data.rules.map((rule, i) => (
                 <div key={i} className="flex gap-4 p-3 bg-slate-50 rounded border border-slate-100">
                   <span className="font-mono font-bold text-slate-400">0{i+1}</span>
                   <p className="text-slate-700 text-sm">{rule}</p>
                 </div>
               ))}
             </div>
          </section>
        </div>
      </div>
    </div>
  );
};

const ConverterView = ({ input, setInput, system, setSystem, result, setResult }) => {
  
  useEffect(() => {
    // Auto-convert on change
    if (input === '' || isNaN(Number(input))) {
      setResult(null);
      return;
    }
    const n = Number(input);
    let res = null;
    switch(system) {
      case 'roman': res = toRoman(n); break;
      case 'chinese': res = toChinese(n); break;
      case 'mayan': res = toMayan(n); break;
      case 'babylonian': res = toBabylonian(n); break;
    }
    setResult(res);
  }, [input, system]);

  return (
    <div className="h-full flex flex-col md:flex-row p-6 gap-6 max-w-6xl mx-auto">
      {/* Controls */}
      <div className="w-full md:w-1/3 space-y-6">
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200 space-y-6">
          <div>
             <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Input (Arabic Numeral)</label>
             <input 
               type="number" 
               value={input}
               onChange={(e) => setInput(e.target.value)}
               className="w-full text-3xl font-mono p-4 border border-slate-300 rounded-lg focus:ring-2 focus:ring-emerald-500 outline-none transition-all"
               placeholder="123"
             />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Target System</label>
            <div className="grid grid-cols-2 gap-2">
              {Object.values(SYSTEMS).map(s => (
                <button 
                  key={s.id}
                  onClick={() => setSystem(s.id)}
                  className={`p-3 text-sm font-semibold rounded-lg border transition-all ${
                    system === s.id 
                    ? 'bg-emerald-600 border-emerald-600 text-white' 
                    : 'bg-slate-50 border-slate-200 text-slate-600 hover:border-emerald-400'
                  }`}
                >
                  {s.name}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="bg-emerald-50 p-4 rounded-xl border border-emerald-100 text-sm text-emerald-800">
           <p className="font-bold flex items-center gap-2 mb-1"><Info className="w-4 h-4"/> Did you know?</p>
           {SYSTEMS[system].description}
        </div>
      </div>

      {/* Output Stage */}
      <div className="flex-1 flex flex-col gap-6">
        {/* Main Display */}
        <div className="bg-white flex-1 p-8 rounded-2xl shadow-sm border border-slate-200 flex flex-col items-center justify-center min-h-[300px]">
          {result ? (
            <div className="text-center animate-fade-in w-full">
               <h3 className="text-sm font-bold text-slate-400 uppercase tracking-widest mb-6">Converted Result</h3>
               
               {/* RENDER LOGIC SWITCH */}
               <div className="flex flex-col items-center justify-center min-h-[120px]">
                 {system === 'mayan' && Array.isArray(result.value) ? (
                   <div className="flex flex-col gap-4 p-4 bg-stone-50 rounded-xl border border-stone-200">
                     {result.value.map((digit, idx) => (
                       <div key={idx} className="flex items-center gap-4">
                         <span className="text-xs font-mono text-stone-400 w-12 text-right">20^{result.value.length - 1 - idx}</span>
                         <MayanDigit value={digit} size={50} />
                         <span className="text-xs font-mono text-stone-500">= {digit * Math.pow(20, result.value.length - 1 - idx)}</span>
                       </div>
                     ))}
                   </div>
                 ) : system === 'babylonian' && Array.isArray(result.value) ? (
                    <div className="flex gap-4 flex-wrap justify-center items-end p-4 bg-slate-50 rounded-xl border border-slate-200">
                      {result.value.map((digit, idx) => (
                        <div key={idx} className="flex flex-col items-center gap-2">
                           <BabylonianDigit value={digit} size={50} />
                           <span className="text-xs font-mono text-slate-400">60^{result.value.length - 1 - idx}</span>
                        </div>
                      ))}
                    </div>
                 ) : (
                    <div className="text-6xl md:text-8xl font-serif text-slate-800 break-all leading-tight">
                       {result.value}
                    </div>
                 )}
               </div>

            </div>
          ) : (
            <div className="text-slate-300 flex flex-col items-center">
              <RefreshCw className="w-12 h-12 mb-4 animate-spin-slow" />
              <p>Enter a number to convert</p>
            </div>
          )}
        </div>

        {/* Steps */}
        {result && (
          <div className="bg-slate-900 text-slate-300 p-6 rounded-2xl shadow-lg h-64 overflow-y-auto">
            <h4 className="text-white font-bold mb-4 flex items-center gap-2">
              <Calculator className="w-4 h-4 text-emerald-400" /> Calculation Steps
            </h4>
            <div className="space-y-3 font-mono text-sm">
              {result.steps.map((step, i) => (
                <div key={i} className="flex gap-3 border-l-2 border-slate-700 pl-3">
                  <span className="text-slate-500">{i+1}.</span>
                  <span>{step}</span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};


const PracticeView = () => {
    const [mode, setMode] = useState('drill');

    return (
        <div className="max-w-4xl mx-auto p-6 space-y-6">
            <div className="flex justify-center gap-4 mb-8">
                <button onClick={() => setMode('drill')} className={`px-6 py-2 rounded-full font-bold transition-all ${mode === 'drill' ? 'bg-emerald-600 text-white shadow-lg' : 'bg-white text-slate-500 hover:bg-slate-100'}`}>Conversion Drills</button>
                <button onClick={() => setMode('puzzle')} className={`px-6 py-2 rounded-full font-bold transition-all ${mode === 'puzzle' ? 'bg-purple-600 text-white shadow-lg' : 'bg-white text-slate-500 hover:bg-slate-100'}`}>Linguistic Puzzles</button>
            </div>

            {mode === 'drill' ? <DrillZone /> : <PuzzleZone />}
        </div>
    );
};

const DrillZone = () => {
    const [question, setQuestion] = useState(null);
    const [answer, setAnswer] = useState('');
    const [status, setStatus] = useState('idle');
    const [streak, setStreak] = useState(0);

    const generateQuestion = () => {
        const systems = ['roman', 'chinese']; // Text based are easier for typing drills
        const sys = systems[Math.floor(Math.random() * systems.length)];
        const val = Math.floor(Math.random() * 100) + 1;
        
        let prompt = '';
        let expected = '';
        
        // Random direction: Arabic -> System or System -> Arabic
        const direction = Math.random() > 0.5 ? 'to_sys' : 'to_arabic';

        if (direction === 'to_sys') {
            prompt = `Convert ${val} to ${SYSTEMS[sys].name}`;
            expected = sys === 'roman' ? toRoman(val).value : toChinese(val).value;
        } else {
            const res = sys === 'roman' ? toRoman(val) : toChinese(val);
            prompt = `Convert ${res.value} (${SYSTEMS[sys].name}) to Arabic Numerals`;
            expected = val.toString();
        }

        setQuestion({ prompt, expected, sys, direction });
        setAnswer('');
        setStatus('idle');
    };

    useEffect(() => { generateQuestion(); }, []);

    const checkAnswer = () => {
        if (!question) return;
        if (answer.trim().toLowerCase() === question.expected.toLowerCase()) {
            setStatus('success');
            setStreak(s => s + 1);
            setTimeout(generateQuestion, 1500);
        } else {
            setStatus('error');
            setStreak(0);
        }
    };

    return (
        <div className="bg-white p-8 rounded-2xl shadow-sm border border-slate-200 text-center space-y-8">
             <div className="flex justify-between items-center text-xs font-bold text-slate-400 uppercase tracking-widest">
                 <span>Infinite Drill Mode</span>
                 <span className="text-emerald-600">Streak: {streak}</span>
             </div>

             <div className="py-8">
                 <h3 className="text-2xl font-bold text-slate-800 mb-2">{question?.prompt}</h3>
                 <p className="text-slate-400 text-sm">Type your answer below</p>
             </div>

             <div className="max-w-md mx-auto relative">
                 <input 
                    type="text" 
                    value={answer}
                    onChange={(e) => setAnswer(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && checkAnswer()}
                    className={`w-full text-center text-xl p-4 rounded-xl border-2 outline-none transition-all ${
                        status === 'success' ? 'border-emerald-500 bg-emerald-50 text-emerald-800' :
                        status === 'error' ? 'border-red-300 bg-red-50' : 'border-slate-200 focus:border-blue-500'
                    }`}
                    placeholder="?"
                 />
                 {status === 'success' && <div className="absolute right-4 top-4 text-emerald-600 animate-bounce"><Check /></div>}
                 {status === 'error' && <div className="absolute right-4 top-4 text-red-500"><X /></div>}
             </div>

             <div className="flex justify-center gap-4">
                 <button onClick={checkAnswer} className="bg-slate-900 text-white px-8 py-3 rounded-lg font-bold hover:bg-slate-800 transition-colors">Check Answer</button>
                 <button onClick={generateQuestion} className="text-slate-400 hover:text-slate-600 px-4 py-3 font-semibold">Skip</button>
             </div>

             {status === 'error' && (
                 <div className="text-red-500 text-sm bg-red-50 p-2 rounded">
                     Correct answer was: <strong>{question.expected}</strong>
                 </div>
             )}
        </div>
    );
};

const PuzzleZone = () => {
    // Hardcoded linguistic puzzle example
    const [revealed, setRevealed] = useState(false);

    return (
        <div className="space-y-6">
            <div className="bg-white p-8 rounded-2xl shadow-sm border border-slate-200">
                <div className="flex items-center gap-3 mb-6">
                    <div className="p-2 bg-purple-100 text-purple-600 rounded-lg"><Brain size={24} /></div>
                    <div>
                        <h3 className="text-xl font-bold text-slate-800">The "Kulutan" Language</h3>
                        <p className="text-slate-500 text-sm">A Linguistics Olympiad Style Problem</p>
                    </div>
                </div>

                <div className="space-y-6">
                    <p className="text-slate-700 leading-relaxed">
                        Here are some numbers in the fictional Kulutan language, along with their values:
                    </p>
                    
                    <div className="grid grid-cols-2 gap-4 font-mono bg-slate-50 p-6 rounded-xl border border-slate-100">
                        <div>okla = 1</div>
                        <div>okla-tin = 11</div>
                        <div>muna = 2</div>
                        <div>muna-tin = 12</div>
                        <div>pola = 5</div>
                        <div>pola-tin-okla = 16</div>
                    </div>

                    <div className="border-t border-slate-100 pt-6">
                        <h4 className="font-bold text-slate-800 mb-4">Question:</h4>
                        <p className="mb-4 text-slate-600">Based on the pattern above, how would you write <strong className="text-slate-900">17</strong> in Kulutan?</p>
                        
                        {!revealed ? (
                            <button onClick={() => setRevealed(true)} className="text-purple-600 font-semibold text-sm hover:underline">Reveal Solution</button>
                        ) : (
                            <div className="bg-purple-50 p-4 rounded-lg border border-purple-100 animate-fade-in">
                                <p className="font-bold text-purple-900 mb-2">Answer: pola-tin-muna</p>
                                <p className="text-sm text-purple-800 leading-relaxed">
                                    <strong>Logic:</strong> <br/>
                                    1. "tin" acts as an adder for 10. (okla(1) + tin(10) = 11). <br/>
                                    2. "pola" is 5. <br/>
                                    3. 16 is constructed as 5 (pola) + 10 (tin) + 1 (okla). <br/>
                                    4. Therefore, 17 should be 5 + 10 + 2 -&gt; <strong>pola-tin-muna</strong>.
                                </p>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
};