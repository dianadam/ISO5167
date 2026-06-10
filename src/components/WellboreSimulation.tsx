import React from "react";
import { CalculationInputs, CalculationOutputs } from "../types";
import { ArrowDown, HelpCircle, HardHat, CheckCircle2, AlertTriangle, Activity } from "lucide-react";

interface WellboreSimulationProps {
  inputs: CalculationInputs;
  outputs: CalculationOutputs;
}

export default function WellboreSimulation({ inputs, outputs }: WellboreSimulationProps) {
  const downstreamPressureBarg = Math.max(0, inputs.upstreamPressureBarg - (inputs.differentialPressureMbar / 1000));
  
  // Friction percentage ratio
  const frictionLossBarg = Math.max(0, (downstreamPressureBarg + outputs.hydrostaticPressureBarg) - outputs.bottomholePressureBarg);
  const frictionPct = (downstreamPressureBarg + outputs.hydrostaticPressureBarg) > 0 
    ? (frictionLossBarg / (downstreamPressureBarg + outputs.hydrostaticPressureBarg)) * 100
    : 0;

  return (
    <div id="wellbore-simulation" className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm space-y-6">
      
      {/* Header */}
      <div className="flex items-center justify-between border-b border-slate-100 pb-4">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-blue-50 text-blue-600 rounded-lg">
            <HardHat className="w-5 h-5 shrink-0" />
          </div>
          <div>
            <h3 className="font-display font-semibold text-slate-800 text-sm">Simulator Hidrolika Sumur Disposal (Injection Well)</h3>
            <p className="text-xs text-slate-500 font-sans">Kalkulasi hydrostatic driving head & kecukupan tekanan reservoir</p>
          </div>
        </div>
      </div>

      {/* Hydraulic Calculation Grid */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        
        {/* Metric 1: Wellhead Press */}
        <div className="bg-slate-50 border border-slate-200 p-3 rounded-xl space-y-1">
          <span className="text-[10px] text-slate-500 uppercase font-bold">Wellhead Pressure (P_wh)</span>
          <div className="font-mono text-lg font-bold text-slate-800">
            {downstreamPressureBarg.toFixed(2)} <span className="text-xs text-slate-500 font-sans font-medium">barg</span>
          </div>
          <div className="text-[10px] text-slate-450 font-medium">Tekanan pipa keluar orifice</div>
        </div>

        {/* Metric 2: Hydrostatic Head */}
        <div className="bg-blue-50 border border-blue-150 p-3 rounded-xl space-y-1">
          <span className="text-[10px] text-blue-700 uppercase font-bold flex items-center gap-1">
            Hydrostatic Head (P_hyd)
            <HelpCircle className="w-3.5 h-3.5 text-blue-500 cursor-help" title="Tekanan alami dari kolom cairan ke dasar sumur: P_hyd = rho * g * H" />
          </span>
          <div className="font-mono text-lg font-bold text-blue-700">
            +{outputs.hydrostaticPressureBarg.toFixed(2)} <span className="text-xs text-blue-600 font-sans font-medium">barg</span>
          </div>
          <div className="text-[10px] text-blue-600 font-medium">Dipengaruhi SG ({inputs.specificGravity})</div>
        </div>

        {/* Metric 3: Friction Loss */}
        <div className="bg-slate-50 border border-slate-200 p-3 rounded-xl space-y-1">
          <span className="text-[10px] text-slate-500 uppercase font-bold">Friction Loss (P_f)</span>
          <div className="font-mono text-lg font-bold text-rose-600">
            -{frictionLossBarg.toFixed(2)} <span className="text-xs text-slate-500 font-sans font-medium">barg</span>
          </div>
          <div className="text-[10px] text-rose-500 font-medium">Gesekan tubing 3.5" ({frictionPct.toFixed(1)}%)</div>
        </div>

        {/* Metric 4: BOTTOMHOLE PRESSURE */}
        <div className="bg-slate-100 border border-slate-200 p-3 rounded-xl space-y-1 shadow-sm">
          <span className="text-[10px] text-slate-600 uppercase font-bold block">Bottomhole Pressure (P_bh)</span>
          <div className="font-mono text-lg font-bold text-slate-800">
            {outputs.bottomholePressureBarg.toFixed(2)} <span className="text-xs text-slate-500 font-sans font-medium">barg</span>
          </div>
          <div className="text-[10px] text-slate-450 font-medium font-sans">Total gaya dorong di reservoir</div>
        </div>

      </div>

      {/* Interactive Layout of Wellbore System */}
      <div className="flex flex-col lg:flex-row gap-6 items-center justify-center p-3 bg-slate-50/50 rounded-xl border border-slate-150">
        
        {/* SVG schematic representation of structural wellbore */}
        <div className="shrink-0">
          <svg width="220" height="340" viewBox="0 0 220 340" className="bg-slate-100 border border-slate-200 rounded-xl shadow-inner" id="wellbore-schematic">
            
            {/* Surface Line & Valve */}
            <line x1="10" y1="35" x2="110" y2="35" stroke="#94a3b8" strokeWidth="4" />
            {/* Orifice Plate icon */}
            <rect x="50" y="28" width="4" height="14" fill="#ef4444" />
            
            {/* Wellhead Christmas Tree structure */}
            <rect x="95" y="15" width="30" height="35" fill="#475569" />
            <rect x="105" y="10" width="10" height="10" fill="#475569" />
            
            {/* Casing Outer casing (Grey) */}
            <rect x="85" y="50" width="50" height="250" fill="#e2e8f0" opacity="0.6" />
            <line x1="85" y1="50" x2="85" y2="300" stroke="#94a3b8" strokeWidth="3" />
            <line x1="135" y1="50" x2="135" y2="300" stroke="#94a3b8" strokeWidth="3" />

            {/* Casing Cement protection (Outer dash) */}
            <line x1="80" y1="50" x2="80" y2="280" stroke="#94a3b8" strokeWidth="1" strokeDasharray="3,3" opacity="0.6" />
            <line x1="140" y1="50" x2="140" y2="280" stroke="#94a3b8" strokeWidth="1" strokeDasharray="3,3" opacity="0.6" />

            {/* Well Tubing inner line (Blue) */}
            <rect x="102" y="50" width="16" height="235" fill="#2563eb" opacity="0.15" />
            <line x1="102" y1="50" x2="102" y2="285" stroke="#3b82f6" strokeWidth="1.5" />
            <line x1="118" y1="50" x2="118" y2="285" stroke="#3b82f6" strokeWidth="1.5" />

            {/* Annulus Packers sealing off format (Orange blocks) */}
            <rect x="85" y="250" width="17" height="12" fill="#ea580c" rx="1" />
            <rect x="118" y="250" width="17" height="12" fill="#ea580c" rx="1" />
            <text x="58" y="259" fill="#ea580c" fontSize="6" fontFamily="sans-serif" fontWeight="bold">Packer</text>

            {/* Perforated Formation Zones */}
            <g opacity="0.85">
              {/* Left Perforations */}
              <line x1="75" y1="275" x2="85" y2="275" stroke="#ef4444" strokeWidth="2.5" />
              <line x1="75" y1="282" x2="85" y2="282" stroke="#ef4444" strokeWidth="2.5" />
              <line x1="75" y1="289" x2="85" y2="289" stroke="#ef4444" strokeWidth="2.5" />
              {/* Right Perforations */}
              <line x1="135" y1="275" x2="145" y2="275" stroke="#ef4444" strokeWidth="2.5" />
              <line x1="135" y1="282" x2="145" y2="282" stroke="#ef4444" strokeWidth="2.5" />
              <line x1="135" y1="289" x2="145" y2="289" stroke="#ef4444" strokeWidth="2.5" />
              {/* Sand stratum lines */}
              <rect x="15" y="270" width="60" height="25" fill="#ca8a04" opacity="0.15" />
              <rect x="145" y="270" width="60" height="25" fill="#ca8a04" opacity="0.15" />
              <text x="45" y="267" fill="#ca8a04" fontSize="6.5" fontFamily="sans-serif" textAnchor="middle" fontWeight="bold">Disposal Sand</text>
            </g>

            {/* Flow droplets downward animation */}
            <g>
              <circle cx="110" cy="80" r="1.5" fill="#2563eb" opacity="0.8">
                <animate attributeName="cy" values="50;280" dur="2s" repeatCount="indefinite" />
              </circle>
              <circle cx="110" cy="160" r="1.5" fill="#2563eb" opacity="0.8">
                <animate attributeName="cy" values="50;280" dur="2s" begin="0.7s" repeatCount="indefinite" />
              </circle>
              <circle cx="110" cy="240" r="1.5" fill="#2563eb" opacity="0.8">
                <animate attributeName="cy" values="50;280" dur="2s" begin="1.4s" repeatCount="indefinite" />
              </circle>
            </g>
            
            {/* Captions inside SVG */}
            <text x="110" y="320" fill="#475569" fontSize="8" fontFamily="monospace" textAnchor="middle" fontWeight="bold">Depan Wellbore</text>
            <text x="110" y="331" fill="#64748b" fontSize="7" fontFamily="monospace" textAnchor="middle">Depth: {inputs.wellDepthM} m</text>
            
            {/* Upstream / Flow directions */}
            <path d="M 12,31 L 22,31 M 20,29 L 23,31 L 20,33" stroke="#475569" strokeWidth="1" fill="none" />
            <text x="15" y="25" fill="#475569" fontSize="6" fontFamily="sans-serif" fontWeight="bold">Inflow</text>

          </svg>
        </div>

        {/* Verification Check of Injection Capability */}
        <div className="flex-1 space-y-4">
          <div className="p-4 rounded-xl border border-slate-200 space-y-3 shadow-sm bg-slate-50">
            <h4 className="text-sm font-display font-semibold text-slate-800 flex items-center gap-2">
              <Activity className="w-4 h-4 text-blue-600" />
              Status Tekanan Reservoir Target ({inputs.reservoirPressureBarg} barg)
            </h4>
            
            {outputs.isInjectable ? (
              <div className="flex items-start gap-3 p-3 bg-emerald-50 border border-emerald-150 text-emerald-800 rounded-lg">
                <CheckCircle2 className="w-5 h-5 shrink-0 text-emerald-600 mt-0.5" />
                <div className="text-xs font-medium">
                  <span className="font-bold block text-emerald-900 mb-0.5">Gravity-Feed / Vakum Layak!</span>
                  Bottomhole pressure <strong>({outputs.bottomholePressureBarg.toFixed(1)} barg)</strong> melebihi tekanan reservoir <strong>({inputs.reservoirPressureBarg} barg)</strong>. Fluida dapat mengalir secara alami hanya dengan gaya berat kolom hydrostatik, sangat efisien tanpa memerlukan pompa boost permukaan ekstra!
                </div>
              </div>
            ) : (
              <div className="flex items-start gap-3 p-3 bg-amber-50 border border-amber-150 text-amber-850 rounded-lg">
                <AlertTriangle className="w-5 h-5 shrink-0 text-amber-600 mt-0.5" />
                <div className="text-xs font-medium">
                  <span className="font-bold block text-amber-900 mb-0.5">Memerlukan Pompa Booster Permukaan!</span>
                  Tekanan alami dasar sumur <strong>({outputs.bottomholePressureBarg.toFixed(1)} barg)</strong> tidak cukup mengimbangi tekanan reservoir <strong>({inputs.reservoirPressureBarg} barg)</strong>.
                  <div className="mt-2 text-indigo-900 font-bold font-mono">
                    Required Wellhead booster minimal: +{outputs.requiredPumpHeadBarg.toFixed(1)} bar
                  </div>
                </div>
              </div>
            )}
          </div>

          <div className="p-4 bg-slate-50 rounded-xl space-y-2 border border-slate-200 text-[11px] leading-relaxed text-slate-600">
            <span className="text-slate-705 font-bold uppercase text-[10px] tracking-wider block">Efek Specific Gravity (SG) pada Disposal Well</span>
            <p>
              Dengan menaikkan konsentrasi salinitas (SG) fluida buangan ke <strong>{inputs.specificGravity}</strong>, tekanan hidrostatik kolom sumur bertambah secara linier sebesar <strong>{outputs.hydrostaticPressureBarg.toFixed(1)} barg</strong>. 
            </p>
            <p>
              Makin padat cairan yang dibuang, makin tinggi tekanan pendorong gravitasi alami dasar sumur, meminimalkan krisis tekanan & konsumsi daya pompa di permukaan. Hal ini adalah kunci optimasi sistem perpipaan disposal industri berkelanjutan.
            </p>
          </div>
        </div>

      </div>

    </div>
  );
}
