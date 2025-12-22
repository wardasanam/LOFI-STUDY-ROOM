import React, { useState, useEffect, useRef } from 'react';
import { 
  Play, Pause, RotateCcw, Check, Plus, Trash2, Moon, Sun, 
  Volume2, VolumeX, Music, CloudRain, Wind, Zap, Radio,
  Settings, Image as ImageIcon, Building2, TrainFront, Monitor, AlertCircle
} from 'lucide-react';

/* Lo-Fi Study Room / Pomodoro Timer v4.0 (Canvas Edition)
  - VISUAL ENGINE REWRITE: Replaced CSS DOM nodes with a high-performance HTML5 Canvas Renderer.
  - Features:
    1. Particle System: Real rain, snow, and star fields.
    2. Parallax: Moving train backgrounds.
    3. Performance: Single canvas element handles all visuals smoothly.
*/

// --- Assets & Constants ---

const STREAMS = {
  lofi: { id: "jfKfPfyJRdk", label: "Lofi Girl" },
  synth: { id: "4xDzrJKXOOY", label: "Synthwave" },
  piano: { id: "rMT8DBb9qjA", label: "Calm Piano" }
};

const BACKGROUNDS = {
  window: { label: "Pixel Window", type: 'canvas', icon: Monitor },
  neon: { label: "Neon City", type: 'canvas', icon: Building2 },
  train: { label: "Night Train", type: 'canvas', icon: TrainFront },
  minimal: { label: "Zen Mode", type: 'canvas', icon: Moon }
};

// --- Generative Audio Engine (Web Audio API) ---

class AudioEngine {
  constructor(context) {
    this.context = context;
    this.nodes = {}; 
  }

  createWhiteNoiseBuffer() {
    const bufferSize = 2 * this.context.sampleRate;
    const buffer = this.context.createBuffer(1, bufferSize, this.context.sampleRate);
    const output = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      output[i] = Math.random() * 2 - 1;
    }
    return buffer;
  }

  createBrownNoiseBuffer() {
    const bufferSize = 2 * this.context.sampleRate;
    const buffer = this.context.createBuffer(1, bufferSize, this.context.sampleRate);
    const output = buffer.getChannelData(0);
    let lastOut = 0.0;
    for (let i = 0; i < bufferSize; i++) {
      const white = Math.random() * 2 - 1;
      output[i] = (lastOut + (0.02 * white)) / 1.02;
      lastOut = output[i];
      output[i] *= 3.5; 
    }
    return buffer;
  }

  setupRain() {
    if (this.nodes['rain']) return;
    const buffer = this.createBrownNoiseBuffer();
    const source = this.context.createBufferSource();
    source.buffer = buffer;
    source.loop = true;
    const filter = this.context.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 800;
    const gainNode = this.context.createGain();
    gainNode.gain.value = 0;
    source.connect(filter);
    filter.connect(gainNode);
    gainNode.connect(this.context.destination);
    source.start();
    this.nodes['rain'] = gainNode;
  }

  setupWind() {
    if (this.nodes['wind']) return;
    const buffer = this.createWhiteNoiseBuffer();
    const source = this.context.createBufferSource();
    source.buffer = buffer;
    source.loop = true;
    const filter = this.context.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 400;
    const gainNode = this.context.createGain();
    gainNode.gain.value = 0;
    source.connect(filter);
    filter.connect(gainNode);
    gainNode.connect(this.context.destination);
    source.start();
    this.nodes['wind'] = gainNode;
  }

  setupDrone() {
    if (this.nodes['drone']) return;
    const osc1 = this.context.createOscillator();
    const osc2 = this.context.createOscillator();
    osc1.type = 'sawtooth'; 
    osc2.type = 'sawtooth';
    osc1.frequency.value = 196;
    osc2.frequency.value = 198; 
    const masterGain = this.context.createGain();
    masterGain.gain.value = 0;
    const filter = this.context.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 400; 
    const oscGain = this.context.createGain();
    oscGain.gain.value = 0.1; 
    osc1.connect(oscGain);
    osc2.connect(oscGain);
    oscGain.connect(filter);
    filter.connect(masterGain);
    masterGain.connect(this.context.destination);
    osc1.start();
    osc2.start();
    this.nodes['drone'] = masterGain;
  }

  setVolume(type, volume) {
    if (!this.context) return;
    if (!this.nodes[type]) {
       if (type === 'rain') this.setupRain();
       if (type === 'wind') this.setupWind();
       if (type === 'drone') this.setupDrone();
    }
    if (this.context.state === 'suspended' && volume > 0) {
      this.context.resume();
    }
    if (this.nodes[type]) {
      this.nodes[type].gain.setTargetAtTime(volume * 0.5, this.context.currentTime, 0.1);
    }
  }
}

// --- CANVAS RENDERER COMPONENT ---

const CanvasScene = ({ mode, theme }) => {
  const canvasRef = useRef(null);
  const requestRef = useRef(null);
  const frameCountRef = useRef(0);
  
  // Particle Systems State
  const particles = useRef([]);
  const stars = useRef([]);
  
  // Initialize Stars once
  useEffect(() => {
    stars.current = Array.from({ length: 100 }, () => ({
      x: Math.random() * 800,
      y: Math.random() * 600,
      size: Math.random() * 2,
      speed: Math.random() * 0.5 + 0.1
    }));
    
    // Initialize Rain/Snow
    particles.current = Array.from({ length: 150 }, () => ({
      x: Math.random() * 800,
      y: Math.random() * 600,
      speed: Math.random() * 5 + 2,
      length: Math.random() * 20 + 10
    }));
  }, []);

  const drawWindow = (ctx, width, height, time) => {
    // Sky
    const gradient = ctx.createLinearGradient(0, 0, 0, height);
    if (theme === 'day') {
      gradient.addColorStop(0, '#7dd3fc'); // Sky Blue
      gradient.addColorStop(1, '#f0f9ff');
    } else {
      gradient.addColorStop(0, '#0f172a'); // Slate 900
      gradient.addColorStop(1, '#334155');
    }
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, width, height);

    // Sun/Moon
    const orbY = height * 0.2 + Math.sin(time * 0.001) * 10; // Floating effect
    ctx.beginPath();
    ctx.arc(width * 0.8, orbY, 40, 0, Math.PI * 2);
    ctx.fillStyle = theme === 'day' ? '#facc15' : '#e2e8f0';
    ctx.shadowBlur = 30;
    ctx.shadowColor = theme === 'day' ? 'rgba(250, 204, 21, 0.5)' : 'rgba(255, 255, 255, 0.3)';
    ctx.fill();
    ctx.shadowBlur = 0; // Reset shadow

    // Moon Craters
    if (theme === 'night') {
      ctx.fillStyle = '#cbd5e1';
      ctx.beginPath(); ctx.arc(width * 0.8 - 15, orbY - 10, 8, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(width * 0.8 + 10, orbY + 15, 6, 0, Math.PI * 2); ctx.fill();
    }

    // Clouds (Simple)
    if (theme === 'day') {
      ctx.fillStyle = 'rgba(255, 255, 255, 0.8)';
      const cloudX = (time * 0.02) % (width + 200) - 100;
      ctx.beginPath();
      ctx.arc(cloudX, height * 0.3, 30, 0, Math.PI * 2);
      ctx.arc(cloudX + 40, height * 0.3, 40, 0, Math.PI * 2);
      ctx.arc(cloudX + 80, height * 0.3, 30, 0, Math.PI * 2);
      ctx.fill();
    } else {
      // Stars
      ctx.fillStyle = '#fff';
      stars.current.forEach(star => {
        ctx.fillRect(star.x, star.y, star.size, star.size);
      });
    }

    // Mountains/Cityscape
    ctx.fillStyle = theme === 'day' ? '#059669' : '#1e293b';
    ctx.beginPath();
    ctx.moveTo(0, height);
    ctx.lineTo(0, height - 100);
    ctx.lineTo(width * 0.3, height - 150);
    ctx.lineTo(width * 0.6, height - 80);
    ctx.lineTo(width, height - 120);
    ctx.lineTo(width, height);
    ctx.fill();

    // Window Frame
    ctx.strokeStyle = '#292524';
    ctx.lineWidth = 20;
    ctx.strokeRect(0, 0, width, height);
    ctx.beginPath();
    ctx.moveTo(width / 2, 0);
    ctx.lineTo(width / 2, height);
    ctx.stroke();
  };

  const drawNeonCity = (ctx, width, height, time) => {
    // Background
    ctx.fillStyle = '#050505';
    ctx.fillRect(0, 0, width, height);

    // Rain
    ctx.strokeStyle = 'rgba(173, 216, 230, 0.5)';
    ctx.lineWidth = 1;
    particles.current.forEach(p => {
      p.y += p.speed;
      if (p.y > height) p.y = -20;
      ctx.beginPath();
      ctx.moveTo(p.x, p.y);
      ctx.lineTo(p.x, p.y + p.length);
      ctx.stroke();
    });

    // Buildings
    ctx.fillStyle = '#111';
    ctx.fillRect(50, height - 300, 100, 300);
    ctx.fillRect(width - 150, height - 400, 120, 400);
    
    // Windows
    ctx.fillStyle = '#222';
    for(let i=0; i<5; i++) {
        ctx.fillRect(60, height - 280 + (i*50), 20, 30);
        ctx.fillRect(90, height - 280 + (i*50), 20, 30);
    }

    // Neon Sign
    const flicker = Math.random() > 0.95 ? 0.2 : 1;
    ctx.shadowBlur = 20 * flicker;
    ctx.shadowColor = '#ec4899';
    ctx.fillStyle = `rgba(236, 72, 153, ${flicker})`;
    ctx.font = 'bold 40px "VT323", monospace';
    ctx.fillText("OPEN", width - 130, height - 350);
    ctx.shadowBlur = 0;

    // Street Light glow
    const grad = ctx.createLinearGradient(0, height, 0, height - 100);
    grad.addColorStop(0, 'rgba(147, 51, 234, 0.2)');
    grad.addColorStop(1, 'transparent');
    ctx.fillStyle = grad;
    ctx.fillRect(0, height - 100, width, 100);
  };

  const drawTrain = (ctx, width, height, time) => {
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(0, 0, width, height);

    // Moving Stars/Lights (Parallax)
    ctx.fillStyle = '#fff';
    stars.current.forEach((star, i) => {
      star.x -= star.speed * 2; // Move left
      if (star.x < 0) star.x = width;
      ctx.fillRect(star.x, star.y, star.size, star.size);
    });

    // Passing Poles
    const poleX = (3000 - (time * 0.5) % 3000); // Slow pole movement
    if (poleX < width + 50 && poleX > -50) {
       ctx.fillStyle = '#000';
       ctx.fillRect(poleX, 0, 20, height);
    }

    // Train Interior
    ctx.fillStyle = '#1e293b';
    ctx.fillRect(0, 0, width, 40); // Top frame
    ctx.fillRect(0, height - 40, width, 40); // Bottom frame
    ctx.fillRect(0, 0, 40, height); // Left frame
    ctx.fillRect(width - 40, 0, 40, height); // Right frame
    ctx.fillRect(width * 0.3, 0, 20, height); // Vertical bar

    // Reflection
    ctx.fillStyle = 'rgba(255, 255, 255, 0.05)';
    ctx.beginPath();
    ctx.moveTo(width - 40, 40);
    ctx.lineTo(width - 100, 40);
    ctx.lineTo(width - 40, 200);
    ctx.fill();
  };

  const drawZen = (ctx, width, height, time) => {
    ctx.fillStyle = theme === 'day' ? '#ffedd5' : '#0f172a';
    ctx.fillRect(0, 0, width, height);

    // Breathing Math
    const breath = (Math.sin(time * 0.002) + 1) / 2; // 0 to 1
    const size = 100 + (breath * 40); // 100 to 140px radius
    
    ctx.beginPath();
    ctx.arc(width / 2, height / 2, size, 0, Math.PI * 2);
    ctx.fillStyle = theme === 'day' ? '#fdba74' : '#4338ca';
    ctx.globalAlpha = 0.5 + (breath * 0.3);
    ctx.fill();
    ctx.globalAlpha = 1.0;

    // Text
    ctx.fillStyle = theme === 'day' ? '#9a3412' : '#a5b4fc';
    ctx.font = '24px "VT323", monospace';
    ctx.textAlign = 'center';
    const text = breath < 0.5 ? "Exhale..." : "Inhale...";
    ctx.fillText(text, width / 2, height / 2 + 180);
  };

  const render = (time) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const { width, height } = canvas.getBoundingClientRect();
    
    // Resize handling to keep crisp
    canvas.width = width;
    canvas.height = height;

    if (mode === 'window') drawWindow(ctx, width, height, time);
    if (mode === 'neon') drawNeonCity(ctx, width, height, time);
    if (mode === 'train') drawTrain(ctx, width, height, time);
    if (mode === 'minimal') drawZen(ctx, width, height, time);

    requestRef.current = requestAnimationFrame(render);
  };

  useEffect(() => {
    requestRef.current = requestAnimationFrame(render);
    return () => cancelAnimationFrame(requestRef.current);
  }, [mode, theme]);

  return <canvas ref={canvasRef} className="w-full h-full rounded-xl" />;
};

// --- Main App Component ---

// ... Helper Components ...
const PixelCard = ({ children, className = "" }) => (
  <div className={`bg-stone-100 border-4 border-stone-800 shadow-[8px_8px_0_0_rgba(28,25,23,1)] p-4 ${className}`}>
    {children}
  </div>
);

const RetroButton = ({ onClick, children, active = false, className = "", disabled = false, title="" }) => (
  <button
    onClick={onClick}
    disabled={disabled}
    title={title}
    className={`
      px-4 py-2 font-['VT323'] text-xl uppercase tracking-wider
      border-2 border-stone-800 transition-all duration-75
      disabled:opacity-50 disabled:cursor-not-allowed
      ${active 
        ? 'bg-stone-800 text-stone-100 translate-y-1 shadow-none' 
        : 'bg-orange-100 text-stone-800 shadow-[4px_4px_0_0_rgba(28,25,23,1)] hover:-translate-y-0.5 hover:shadow-[5px_5px_0_0_rgba(28,25,23,1)] active:translate-y-0.5 active:shadow-[2px_2px_0_0_rgba(28,25,23,1)]'
      }
      ${className}
    `}
  >
    {children}
  </button>
);

const RangeSlider = ({ value, onChange, icon: Icon, label }) => (
  <div className="flex items-center gap-3 mb-2 font-['VT323']">
    <div className="w-8 text-stone-600">
      <Icon size={20} />
    </div>
    <div className="flex-1 flex flex-col">
       <span className="text-sm text-stone-500 mb-[-4px] flex justify-between">
         {label}
       </span>
      <input
        type="range"
        min="0"
        max="1"
        step="0.01"
        value={value}
        onChange={(e) => onChange(parseFloat(e.target.value))}
        className="w-full h-2 rounded-lg appearance-none cursor-pointer bg-stone-300 accent-stone-800"
      />
    </div>
  </div>
);

export default function App() {
  const [theme, setTheme] = useState('day');
  
  const [timerMode, setTimerMode] = useState('focus');
  const [modes, setModes] = useState({
    focus: { time: 25, label: 'Focus' },
    shortBreak: { time: 5, label: 'Short' },
    longBreak: { time: 15, label: 'Long' },
  });
  const [timeLeft, setTimeLeft] = useState(25 * 60);
  const [isRunning, setIsRunning] = useState(false);
  const [isEditingTimer, setIsEditingTimer] = useState(false);

  const [tasks, setTasks] = useState([{ id: 1, text: "Check emails", completed: false }, { id: 2, text: "Study React hooks", completed: true }]);
  const [newTask, setNewTask] = useState("");
  
  const [backgroundMode, setBackgroundMode] = useState('window'); 

  const [activeStreamKey, setActiveStreamKey] = useState('lofi');
  const [isPlayingRadio, setIsPlayingRadio] = useState(false);
  const [volumeRain, setVolumeRain] = useState(0); 
  const [volumeWind, setVolumeWind] = useState(0); 
  const [volumeDrone, setVolumeDrone] = useState(0); 
  
  const audioContextRef = useRef(null);
  const engineRef = useRef(null);
  const timerRef = useRef(null);

  useEffect(() => {
    const AudioContext = window.AudioContext || window.webkitAudioContext;
    if (AudioContext) {
      const ctx = new AudioContext();
      audioContextRef.current = ctx;
      engineRef.current = new AudioEngine(ctx);
    }
    return () => {
      if (audioContextRef.current) audioContextRef.current.close();
    };
  }, []);

  useEffect(() => {
    if (isRunning && timeLeft > 0) {
      timerRef.current = setInterval(() => {
        setTimeLeft((prev) => prev - 1);
      }, 1000);
    } else if (timeLeft === 0) {
      setIsRunning(false);
    }
    return () => clearInterval(timerRef.current);
  }, [isRunning, timeLeft]);

  useEffect(() => {
    if (engineRef.current) engineRef.current.setVolume('rain', volumeRain);
  }, [volumeRain]);

  useEffect(() => {
    if (engineRef.current) engineRef.current.setVolume('wind', volumeWind);
  }, [volumeWind]);

  useEffect(() => {
    if (engineRef.current) engineRef.current.setVolume('drone', volumeDrone);
  }, [volumeDrone]);

  const toggleTimer = () => setIsRunning(!isRunning);
  const resetTimer = () => { setIsRunning(false); setTimeLeft(modes[timerMode].time * 60); };
  const changeMode = (mode) => { setTimerMode(mode); setIsRunning(false); setTimeLeft(modes[mode].time * 60); };
  const updateCustomTime = (mode, minutes) => {
    const val = parseInt(minutes);
    if (!isNaN(val) && val > 0 && val <= 180) {
      setModes(prev => ({ ...prev, [mode]: { ...prev[mode], time: val } }));
      if (timerMode === mode && !isRunning) setTimeLeft(val * 60);
    }
  };
  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };
  const toggleTask = (id) => setTasks(tasks.map(t => t.id === id ? { ...t, completed: !t.completed } : t));
  const addTask = (e) => { e.preventDefault(); if (!newTask.trim()) return; setTasks([...tasks, { id: Date.now(), text: newTask, completed: false }]); setNewTask(""); };
  const removeTask = (id) => setTasks(tasks.filter(t => t.id !== id));

  return (
    <div className={`min-h-screen font-sans transition-colors duration-1000 flex flex-col p-4 md:p-8 ${theme === 'day' ? 'bg-orange-50' : 'bg-slate-800'}`}>
      <style>{`@import url('https://fonts.googleapis.com/css2?family=VT323&display=swap');`}</style>

      <header className="flex justify-between items-center mb-8 max-w-6xl mx-auto w-full">
        <h1 className={`text-4xl md:text-5xl font-['VT323'] ${theme === 'day' ? 'text-stone-800' : 'text-stone-100'}`}>
          Study Room <span className="text-sm align-middle opacity-50">v4.0</span>
        </h1>
        <div className="flex gap-4 items-center">
          <div className={`flex items-center gap-2 px-3 py-1 rounded-full text-xs font-['VT323'] transition-colors ${isPlayingRadio ? 'bg-green-600 text-white' : 'bg-stone-800 text-stone-100'}`}>
             <Radio size={14} className={isPlayingRadio ? "animate-pulse" : "text-stone-400"} />
             <select 
               value={activeStreamKey} 
               onChange={(e) => setActiveStreamKey(e.target.value)} 
               className="bg-transparent border-none focus:ring-0 cursor-pointer text-center appearance-none outline-none"
             >
                {Object.keys(STREAMS).map(key => (<option key={key} value={key} className="bg-stone-800">{STREAMS[key].label}</option>))}
             </select>
             <button onClick={() => setIsPlayingRadio(!isPlayingRadio)} className="font-bold hover:underline">
               {isPlayingRadio ? "ON" : "OFF"}
             </button>
          </div>
          <button 
            onClick={() => setTheme(theme === 'day' ? 'night' : 'day')}
            className="p-3 bg-stone-800 text-stone-100 rounded-full hover:scale-110 transition-transform shadow-lg border-2 border-white/20"
          >
            {theme === 'day' ? <Moon size={24} /> : <Sun size={24} />}
          </button>
        </div>
      </header>

      <div className="max-w-6xl mx-auto w-full grid grid-cols-1 md:grid-cols-12 gap-6 md:gap-8 flex-1">
        <div className="md:col-span-4 flex flex-col gap-6">
          <PixelCard className="flex flex-col items-center gap-4 bg-orange-100 relative">
             <div className="flex justify-between w-full items-center mb-2">
               <h2 className="font-['VT323'] text-2xl text-stone-800">Timer</h2>
               <button onClick={() => setIsEditingTimer(!isEditingTimer)} className={`p-1 rounded hover:bg-stone-300 transition-colors ${isEditingTimer ? 'bg-stone-300' : ''}`}><Settings size={20} className="text-stone-600" /></button>
             </div>
             {isEditingTimer ? (
               <div className="w-full bg-stone-200 p-4 rounded border-2 border-stone-400 mb-2 font-['VT323']">
                  <div className="space-y-2">
                    {Object.keys(modes).map(m => (
                      <div key={m} className="flex justify-between items-center">
                        <label className="capitalize">{modes[m].label}:</label>
                        <input type="number" min="1" max="180" value={modes[m].time} onChange={(e) => updateCustomTime(m, e.target.value)} className="w-16 p-1 text-center border border-stone-500 rounded" />
                      </div>
                    ))}
                  </div>
                  <button onClick={() => setIsEditingTimer(false)} className="w-full mt-3 bg-stone-800 text-white py-1 rounded hover:bg-stone-700">Done</button>
               </div>
             ) : (
               <>
                <div className="flex gap-2 w-full justify-center">
                    {Object.keys(modes).map((mode) => (
                      <button key={mode} onClick={() => changeMode(mode)} className={`font-['VT323'] text-lg px-2 py-1 rounded transition-colors ${timerMode === mode ? 'bg-stone-800 text-white' : 'text-stone-600 hover:bg-stone-200'}`}>{modes[mode].label}</button>
                    ))}
                </div>
                <div className={`text-8xl font-['VT323'] tracking-widest text-stone-800 bg-stone-200 px-6 py-2 rounded border-inner shadow-[inset_4px_4px_8px_rgba(0,0,0,0.1)]`}>{formatTime(timeLeft)}</div>
                <div className="flex gap-4 w-full">
                  <RetroButton onClick={toggleTimer} className="flex-1 flex justify-center items-center gap-2">
                    {isRunning ? <><Pause size={20} /> Pause</> : <><Play size={20} /> Start</>}
                  </RetroButton>
                  <RetroButton onClick={resetTimer} className="bg-stone-300"><RotateCcw size={20} /></RetroButton>
                </div>
               </>
             )}
          </PixelCard>

          <PixelCard className="flex-1 flex flex-col min-h-[300px] relative overflow-hidden">
            <div className="flex items-center gap-2 mb-4 pb-2 border-b-2 border-stone-200">
               <h2 className="font-['VT323'] text-2xl text-stone-800">Tasks</h2>
               <span className="text-xs font-['VT323'] bg-stone-800 text-white px-2 py-0.5 rounded-full">{tasks.filter(t => t.completed).length}/{tasks.length}</span>
            </div>
            <div className="flex-1 overflow-y-auto space-y-2 pr-2 mb-4 scrollbar-thin scrollbar-thumb-stone-800 scrollbar-track-transparent">
              {tasks.length === 0 && <div className="text-center font-['VT323'] text-stone-400 mt-10">No tasks...</div>}
              {tasks.map(task => (
                <div key={task.id} className={`group flex items-center gap-3 p-2 rounded border-2 border-transparent hover:border-stone-200 transition-all ${task.completed ? 'opacity-50' : 'opacity-100'}`}>
                  <button onClick={() => toggleTask(task.id)} className={`w-6 h-6 rounded border-2 flex items-center justify-center transition-colors ${task.completed ? 'bg-green-500 border-green-500 text-white' : 'border-stone-400 hover:border-stone-800'}`}>
                    {task.completed && <Check size={14} strokeWidth={4} />}
                  </button>
                  <span className={`font-['VT323'] text-xl flex-1 ${task.completed ? 'line-through decoration-2' : ''}`}>{task.text}</span>
                  <button onClick={() => removeTask(task.id)} className="opacity-0 group-hover:opacity-100 text-red-500 hover:bg-red-50 p-1 rounded"><Trash2 size={16} /></button>
                </div>
              ))}
            </div>
            <form onSubmit={addTask} className="flex gap-2 mt-auto">
              <input type="text" value={newTask} onChange={(e) => setNewTask(e.target.value)} placeholder="New Task..." className="flex-1 bg-white border-2 border-stone-300 px-3 py-1 font-['VT323'] text-xl focus:outline-none focus:border-stone-800" />
              <button type="submit" className="bg-stone-800 text-white p-2 hover:bg-stone-700 transition-colors"><Plus size={20} /></button>
            </form>
          </PixelCard>
        </div>

        <div className="md:col-span-8 flex flex-col gap-6">
          <div className="flex-1 min-h-[300px] md:min-h-[400px] relative rounded-xl shadow-[12px_12px_0_0_rgba(0,0,0,0.2)] bg-stone-900 border-8 border-stone-800 overflow-hidden group">
             {/* CANVAS RENDERER */}
             <CanvasScene mode={backgroundMode} theme={theme} />

             <div className="absolute top-0 left-0 right-0 p-4 flex justify-between items-start bg-gradient-to-b from-black/50 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 z-50">
               <div className="bg-black/60 backdrop-blur-sm p-2 rounded-lg border border-white/10 flex flex-col gap-2">
                 <div className="text-white font-['VT323'] text-sm flex items-center gap-2 border-b border-white/20 pb-1 mb-1"><ImageIcon size={14} /> Scene</div>
                 <div className="flex gap-2">
                   {Object.keys(BACKGROUNDS).map(bgKey => {
                     const Icon = BACKGROUNDS[bgKey].icon;
                     return (
                       <button key={bgKey} onClick={() => setBackgroundMode(bgKey)} className={`w-8 h-8 flex items-center justify-center rounded border-2 transition-all ${backgroundMode === bgKey ? 'border-white bg-white/20 text-white' : 'border-white/30 text-white/50 hover:border-white hover:text-white'}`} title={BACKGROUNDS[bgKey].label}>
                         <Icon size={16} />
                       </button>
                     );
                   })}
                 </div>
               </div>
             </div>
          </div>

          <PixelCard className="bg-stone-100">
            <h3 className="font-['VT323'] text-2xl text-stone-800 mb-4 flex items-center gap-2"> Generative Mixer</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-2">
              <RangeSlider icon={CloudRain} label="Soft Rain" value={volumeRain} onChange={setVolumeRain} />
              <RangeSlider icon={Wind} label="Wind & Air" value={volumeWind} onChange={setVolumeWind} />
              <RangeSlider icon={Zap} label="Focus Drone" value={volumeDrone} onChange={setVolumeDrone} />
            </div>
          </PixelCard>
        </div>
      </div>

      {/* Hidden YouTube Player (Fixed Position) */}
      {isPlayingRadio && (
        <iframe 
          key={activeStreamKey}
          className="fixed bottom-0 right-0 w-px h-px opacity-1 pointer-events-none"
          src={`https://www.youtube.com/embed/${STREAMS[activeStreamKey].id}?autoplay=1&controls=0&loop=1&playlist=${STREAMS[activeStreamKey].id}&allow=autoplay`} 
          title="Stream Player" 
          allow="autoplay; encrypted-media"
        ></iframe>
      )}
    </div>
  );
}