import React from "react";
import { CalculationInputs, CalculationOutputs, PrimaryDevice } from "../types";
import { Gauge, ArrowRight, Zap, Info } from "lucide-react";

interface InteractiveDiagramProps {
  inputs: CalculationInputs;
  outputs: CalculationOutputs;
}

export default function InteractiveDiagram({ inputs, outputs }: InteractiveDiagramProps) {
  const isOrifice = inputs.primaryDevice === PrimaryDevice.Orifice;
  const beta = outputs.betaRatio;
  
  // Calculate visual scaling values
  const pipeRadius = 45; // base pipe display height half
  const throatRadius = pipeRadius * Math.min(0.9, Math.max(0.15, beta));

  // Determine flow speed class based on velocity
  let numParticles = 12;
  let animDuration = 4.5;
  if (outputs.velocityPipeMS > 0) {
    // scale duration: higher velocity has shorter (faster) animation duration
    animDuration = Math.max(0.4, Math.min(8.0, 5.0 / Math.max(0.1, outputs.velocityPipeMS)));
  }

  return (
    <div id="interactive-diagram" className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm flex flex-col justify-between">
      
      {/* Title & Stats */}
      <div className="flex flex-col md:flex-row md:items-center justify-between border-b border-slate-100 pb-4 mb-4 gap-3">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-emerald-50 text-emerald-600 rounded-lg">
            <Gauge className="w-5 h-5 shrink-0" />
          </div>
          <div>
            <h3 className="font-display font-semibold text-slate-800 text-sm">Visualisasi Dinamika Aliran ISO 5167</h3>
            <p className="text-xs text-slate-400 font-sans">Simulasi visual hydraulic gradient & vena contracta effect</p>
          </div>
        </div>
        <div className="flex items-center gap-3 font-mono text-xs">
          <div className="px-3 py-1 bg-slate-50 rounded-lg border border-slate-200 text-slate-750">
            Pipe Vel: <span className="text-blue-600 font-bold">{outputs.velocityPipeMS.toFixed(2)} m/s</span>
          </div>
          <div className="px-3 py-1 bg-slate-50 rounded-lg border border-slate-200 text-slate-750">
            Throat Vel: <span className="text-emerald-600 font-bold">{outputs.velocityOrificeMS.toFixed(2)} m/s</span>
          </div>
        </div>
      </div>

      {/* Interactive SVG Rendering */}
      <div className="relative w-full overflow-x-auto py-2 flex justify-center scrollbar-none">
        <svg 
          width="500" 
          height="190" 
          viewBox="0 0 500 190" 
          className="bg-slate-55/60 rounded-xl border border-slate-150 shadow-inner px-2 pt-3"
          id="fluid-dynamics-svg"
        >
          {/* SVG Definitions for Gradients and Arrows */}
          <defs>
            <linearGradient id="pipe-fluid-grad" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#3b82f6" stopOpacity="0.2" />
              <stop offset="35%" stopColor="#2563eb" stopOpacity="0.32" />
              <stop offset="50%" stopColor="#10b981" stopOpacity="0.45" />
              <stop offset="65%" stopColor="#059669" stopOpacity="0.3" />
              <stop offset="100%" stopColor="#64748b" stopOpacity="0.15" />
            </linearGradient>
            
            <linearGradient id="pressure-curve-grad" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#ef4444" />
              <stop offset="35%" stopColor="#ef4444" />
              <stop offset="50%" stopColor="#10b981" />
              <stop offset="70%" stopColor="#f59e0b" />
              <stop offset="100%" stopColor="#ef4444" stopOpacity="0.8" />
            </linearGradient>

            <pattern id="grid" width="20" height="20" patternUnits="userSpaceOnUse">
              <path d="M 20 0 L 0 0 0 20" fill="none" stroke="#cbd5e1" strokeWidth="0.5" opacity="0.35" />
            </pattern>
          </defs>

          {/* Background Grid */}
          <rect width="500" height="190" fill="url(#grid)" />

          {/* 1. Fluid Volume Stream */}
          {isOrifice ? (
            // Orifice flow profile with vena contracta
            <path 
              d={`M 10,${95 - pipeRadius} 
                  H 240 
                  Q 245,${95 - pipeRadius} 248,${95 - throatRadius}
                  Q 265,${95 - throatRadius + 10} 275,${95 - throatRadius - 4} 
                  Q 295,${95 - pipeRadius} 310,${95 - pipeRadius}
                  H 490
                  V ${95 + pipeRadius}
                  H 310
                  Q 295,${95 + pipeRadius} 275,${95 + throatRadius + 4}
                  Q 265,${95 + throatRadius - 10} 248,${95 + throatRadius}
                  Q 245,${95 + pipeRadius} 240,${95 + pipeRadius}
                  H 10 
                  Z`}
              fill="url(#pipe-fluid-grad)"
              className="transition-all duration-300"
            />
          ) : (
            // Venturi convergent/divergent smooth profiling
            <path 
              d={`M 10,${95 - pipeRadius} 
                  H 160 
                  L 220,${95 - throatRadius} 
                  H 270 
                  L 370,${95 - pipeRadius} 
                  H 490
                  V ${95 + pipeRadius}
                  H 370
                  L 270,${95 + throatRadius}
                  H 220
                  L 160,${95 + pipeRadius}
                  H 10 
                  Z`}
              fill="url(#pipe-fluid-grad)"
              className="transition-all duration-300"
            />
          )}

          {/* 2. Static Pipe Outline */}
          <line x1="10" y1={95 - pipeRadius} x2="490" y2={95 - pipeRadius} stroke="#475569" strokeWidth="2.5" />
          <line x1="10" y1={95 + pipeRadius} x2="490" y2={95 + pipeRadius} stroke="#475569" strokeWidth="2.5" />

          {/* 3. Primary Constraint Device Drawing */}
          {isOrifice ? (
            // Orifice Plate Solid Draw
            <g className="transition-all duration-300">
              <rect x="245" y={95 - pipeRadius - 5} width="6" height={pipeRadius - throatRadius + 5} fill="#64748b" rx="1.5" />
              <rect x="245" y={95 + throatRadius} width="6" height={pipeRadius - throatRadius + 5} fill="#64748b" rx="1.5" strokeLinejoin="miter" />
              <line x1="248" y1={95 - pipeRadius} x2="248" y2={95 + pipeRadius} stroke="#cbd5e1" strokeWidth="1" strokeDasharray="2,2" />
            </g>
          ) : (
            // Venturi Solid convergent profile walls outline
            <g className="transition-all duration-300">
              <path d={`M 160,${95 - pipeRadius} L 220,${95 - throatRadius} H 270 L 370,${95 - pipeRadius}`} stroke="#64748b" strokeWidth="3" fill="none" />
              <path d={`M 160,${95 + pipeRadius} L 220,${95 + throatRadius} H 270 L 370,${95 + pipeRadius}`} stroke="#64748b" strokeWidth="3" fill="none" />
            </g>
          )}

          {/* 4. Measurement DP Tapping Port Tubes */}
          {/* Port P1 (High Pressure Upstream) */}
          <g>
            <rect x="110" y="25" width="6" height="30" fill="#94a3b8" rx="1" />
            <circle cx="113" cy="53" r="3.5" fill="#2563eb" />
            <text x="113" y="18" fill="#1d4ed8" fontSize="9" fontFamily="monospace" textAnchor="middle" fontWeight="bold">P1</text>
          </g>

          {/* Port P2 (Low Pressure Downstream) */}
          <g>
            <rect x={isOrifice ? "272" : "245"} y="25" width="6" height="30" fill="#94a3b8" rx="1" />
            <circle cx={isOrifice ? "275" : "248"} cy="53" r="3.5" fill="#10b981" />
            <text x={isOrifice ? "275" : "248"} y="18" fill="#047857" fontSize="9" fontFamily="monospace" textAnchor="middle" fontWeight="bold">P2</text>
          </g>

          {/* Sensor Transducer Box representation */}
          <rect x="155" y="5" width="70" height="15" fill="#fafafa" stroke="#cbd5e1" rx="3" />
          <text x="190" y="15" fill="#475569" fontSize="8" fontFamily="monospace" textAnchor="middle" fontWeight="bold"> transmitter </text>
          <path d={`M 113,25 Q 113,12 155,12`} fill="none" stroke="#2563eb" strokeDasharray="2,2" strokeWidth="1" />
          <path d={`M ${isOrifice ? 275 : 248},25 Q ${isOrifice ? 275 : 248},12 225,12`} fill="none" stroke="#10b981" strokeDasharray="2,2" strokeWidth="1" />

          {/* 5. Flow Animation Particles */}
          <g>
            {[...Array(numParticles)].map((_, i) => {
              const lag = (i / numParticles) * animDuration;
              return (
                <circle key={i} r="2.8" fill="#3b82f6" opacity="0.9">
                  <animateMotion
                    path={
                      isOrifice
                        ? `M 15,95 H 245 Q 248,95 249,${95} Q 265,95 275,95 H 485`
                        : `M 15,95 H 160 L 220,95 H 270 L 370,95 H 485`
                    }
                    dur={`${animDuration}s`}
                    repeatCount="indefinite"
                    begin={`${lag}s`}
                    keyTimes="0;0.35;0.55;0.75;1"
                    // Particle accelerates heavily through restriction and slows down as recovery occurs
                    keyPoints={isOrifice ? "0;0.45;0.55;0.70;1" : "0;0.32;0.54;0.75;1"}
                  />
                </circle>
              );
            })}
          </g>

          {/* 6. Dynamic Hydraulic Grade Line (HGL) / Pressure Gradient curve */}
          {/* Pressure drop and recovery */}
          <path
            d={
              isOrifice
                ? `M 15,150 L 110,150 C 180,150 230,150 245,155 L 268,178 C 280,178 300,163 330,163 L 485,163`
                : `M 15,150 L 110,150 L 160,150 L 220,164 H 270 L 370,153 L 485,153`
            }
            fill="none"
            stroke="url(#pressure-curve-grad)"
            strokeWidth="3.2"
            className="transition-all duration-300"
          />
          {/* HGL Reference lines */}
          <line x1="15" y1="150" x2="485" y2="150" stroke="#ef4444" strokeWidth="1" strokeDasharray="3,3" opacity="0.4" />
          
          {/* Recovery bracket indicators */}
          {isOrifice ? (
            <g>
              <line x1="480" y1="150" x2="480" y2="163" stroke="#d97706" strokeWidth="1.5" />
              <text x="473" y="160" fill="#d97706" fontSize="8" fontFamily="monospace" textAnchor="end" fontWeight="bold">HGL Loss</text>
            </g>
          ) : (
            <g>
              <line x1="480" y1="150" x2="480" y2="153" stroke="#d97706" strokeWidth="1.5" />
              <text x="473" y="154" fill="#d97706" fontSize="8" fontFamily="monospace" textAnchor="end" fontWeight="bold">HGL Loss</text>
            </g>
          )}

          {/* Flow Direction Indicator */}
          <path d="M 20,40 L 35,40 M 30,37 L 35,40 L 30,43" stroke="#475569" strokeWidth="1.5" fill="none" />
          <text x="42" y="43" fill="#475569" fontSize="8" fontFamily="sans-serif">Aliran</text>

        </svg>
      </div>

      {/* Process Engineering Technical Captions */}
      <div className="bg-slate-50 rounded-xl p-4 border border-slate-200 space-y-2.5 text-xs font-sans mt-2">
        <div className="flex gap-2.5 items-start">
          <Info className="w-4 h-4 text-blue-600 shrink-0 mt-0.5" />
          <div className="space-y-1">
            <h4 className="text-slate-800 font-semibold">Prinsip Kerja & Pemulihan Tekanan (Pressure Recovery)</h4>
            <p className="text-slate-600 text-[11px] leading-relaxed">
              Standard <strong>ISO 5167</strong> mengukur laju alir berdasarkan perbedaan tekanan (DP = P₁ - P₂) saat melewati penampang sempit. Sesuai hukum Bernoulli, kecepatan fluida meningkat pesat pada bagian leher restriction, menurunkan tekanan statis ke titik terendah (vena contracta). 
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-2 border-t border-slate-200">
          <div>
            <span className="text-slate-500 text-[10px] uppercase font-bold block">Sifat Aliran Venturi (ISO 5167-4)</span>
            <p className="text-slate-600 text-[11px] leading-relaxed">
              Convergent & divergent cone yang aerodinamis mengurangi turbulensi ekstrem, memulihkan hingga <strong>85% - 95% tekanan semula</strong>. Sangat menghemat energi beban pompa disposal.
            </p>
          </div>
          <div>
            <span className="text-slate-500 text-[10px] uppercase font-bold block">Sifat Aliran Orifice (ISO 5167-2)</span>
            <p className="text-slate-600 text-[11px] leading-relaxed">
              Tepi rintangan bersudut tajam menciptakan turbulensi pusaran (eddy currents) di bagian hilir. Pemulihan tekanan minimal, memicu <strong>60% - 80% energi terbuang permanen</strong> sebagai panas rintangan.
            </p>
          </div>
        </div>
      </div>

    </div>
  );
}
