import React, { useState } from "react";
import { CalculationInputs, CalculationOutputs, FluidType } from "../types";
import { executeISO5167Calculation } from "../utils/iso5167";
import { 
  BarChart2, 
  CheckCircle, 
  XOctagon, 
  ChevronRight, 
  HelpCircle, 
  Info,
  Scale,
  Gauge
} from "lucide-react";

interface CalculationResultsProps {
  inputs: CalculationInputs;
  outputs: CalculationOutputs;
}

export default function CalculationResults({ inputs, outputs }: CalculationResultsProps) {
  const [hoveredDp, setHoveredDp] = useState<number | null>(null);

  // Generate curve values for Flowrate vs DP
  // x-axis represents Delta P in mbar, y-axis represents Flowrate in m3/h
  const pointsCount = 15;
  const maxPlotDp = Math.max(1500, inputs.differentialPressureMbar * 1.5);
  const dpValues = Array.from({ length: pointsCount }, (_, i) => {
    const rawDp = (i / (pointsCount - 1)) * maxPlotDp;
    return Math.max(10, Math.round(rawDp));
  });

  // Calculate flowrates for these DP values
  const plotData = dpValues.map((dp) => {
    const tempInputs = { ...inputs, differentialPressureMbar: dp };
    const tempOutputs = executeISO5167Calculation(tempInputs);
    return {
      dp,
      flowrateM3H: tempOutputs.volumetricFlowrateM3H,
      flowrateBpd: tempOutputs.volumetricFlowrateBpd
    };
  });

  const maxFlowForScale = Math.max(...plotData.map(d => d.flowrateM3H), 1);

  // SVG dimensions
  const svgWidth = 460;
  const svgHeight = 200;
  const paddingLeft = 50;
  const paddingBottom = 40;
  const paddingTop = 20;
  const paddingRight = 20;

  const graphWidth = svgWidth - paddingLeft - paddingRight;
  const graphHeight = svgHeight - paddingTop - paddingBottom;

  // Convert DP and Flowrate values to SVG coordinate space
  const getX = (dp: number) => paddingLeft + (dp / maxPlotDp) * graphWidth;
  const getY = (flow: number) => paddingTop + graphHeight - (flow / maxFlowForScale) * graphHeight;

  // Render SVG path
  let pathD = "";
  plotData.forEach((d, idx) => {
    const x = getX(d.dp);
    const y = getY(d.flowrateM3H);
    if (idx === 0) {
      pathD += `M ${x},${y}`;
    } else {
      pathD += ` L ${x},${y}`;
    }
  });

  // Flow regime category text
  const getFlowRegime = (re: number) => {
    if (re < 2000) return { text: "Laminer", color: "text-amber-400" };
    if (re < 4000) return { text: "Transisional", color: "text-amber-500" };
    return { text: "Turbulen (Ideal)", color: "text-emerald-400" };
  };

  const regime = getFlowRegime(outputs.reynoldsNumberPipe);

  return (
    <div id="calculation-results" className="space-y-6">
      
      {/* Primary Metrics Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4" id="main-flow-rate-metrics">
        
        {/* Metric: Volumetric Flow in BPD (Disposal well standard) */}
        <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm relative overflow-hidden">
          <div className="absolute top-0 right-0 w-24 h-24 bg-blue-500/5 rounded-full blur-2xl" />
          <span className="text-[10px] text-slate-450 uppercase tracking-wider font-bold block">Laju Alir Volumetrik (BPD)</span>
          <div className="mt-2 flex items-baseline gap-1" id="flowrate-bpd-val">
            <span className="font-display font-bold text-2xl text-slate-800">
              {outputs.volumetricFlowrateBpd.toLocaleString("id-ID", { maximumFractionDigits: 0 })}
            </span>
            <span className="text-xs text-blue-600 font-bold">BPD</span>
          </div>
          <p className="text-[10px] text-slate-500 mt-1 leading-normal">
            Barrels Per Day (Kapasitas standar sumur disposal minyak & gas).
          </p>
        </div>

        {/* Metric: Operating Volumetric raw flow */}
        <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm relative overflow-hidden">
          <span className="text-[10px] text-slate-450 uppercase tracking-wider font-bold block">Laju Alir Volumetrik (m³/h)</span>
          <div className="mt-2 flex items-baseline gap-1" id="flowrate-m3h-val">
            <span className="font-display font-semibold text-2xl text-blue-600">
              {outputs.volumetricFlowrateM3H.toFixed(2)}
            </span>
            <span className="text-xs text-slate-500 font-medium">m³/j</span>
          </div>
          <p className="text-[10px] text-slate-500 mt-1 leading-normal">
            Sama dengan <span className="font-mono text-blue-600 font-bold">{outputs.volumetricFlowrateLps.toFixed(2)} L/detik</span>.
          </p>
        </div>

        {/* Metric: Mass Flow Rate */}
        <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm relative overflow-hidden">
          <span className="text-[10px] text-slate-450 uppercase tracking-wider font-bold block">Laju Alir Massa (q_m)</span>
          <div className="mt-2 flex items-baseline gap-1" id="flowrate-kg-val">
            <span className="font-display font-semibold text-2xl text-slate-800">
              {outputs.massFlowrateKgH.toLocaleString("id-ID", { maximumFractionDigits: 0 })}
            </span>
            <span className="text-xs text-blue-650 font-bold">kg/j</span>
          </div>
          <p className="text-[10px] text-slate-500 mt-1 leading-normal">
            Laju aliran berbasis massa murni: <span className="font-mono text-blue-600 font-semibold">{ (outputs.massFlowrateKgS).toFixed(3) } kg/s</span>.
          </p>
        </div>

      </div>

      {/* ISO Dimension details and flow dynamics coefficients */}
      <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm">
        <h3 className="font-display font-semibold text-slate-800 text-sm border-b border-slate-100 pb-3 mb-4 flex items-center gap-2">
          <Scale className="w-4 h-4 text-blue-600" />
          Faktor & Koefisien Aliran ISO 5167
        </h3>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          
          <div className="space-y-1 bg-slate-50/60 p-3 rounded-xl border border-slate-200">
            <span className="text-[10px] text-slate-500 uppercase font-semibold">Discharge Coeff (C)</span>
            <div className="font-mono text-base font-bold text-slate-700">
              {outputs.dischargeCoefficientC.toFixed(5)}
            </div>
            <div className="text-[9px] text-slate-400">RHG Iterasi: {outputs.iterations} langkah</div>
          </div>

          <div className="space-y-1 bg-slate-50/60 p-3 rounded-xl border border-slate-200">
            <span className="text-[10px] text-slate-500 uppercase font-semibold">Expansibility (ε)</span>
            <div className="font-mono text-base font-bold text-slate-700">
              {outputs.expansibilityFactorEpsilon.toFixed(5)}
            </div>
            <div className="text-[9px] text-slate-400">
              {inputs.fluidType === FluidType.CarbonDioxide || inputs.fluidType === FluidType.NaturalGas
                ? "Kandungan Kompresibel Gas" : "Incompressible (Cairan = 1)"}
            </div>
          </div>

          <div className="space-y-1 bg-slate-50/60 p-3 rounded-xl border border-slate-200">
            <span className="text-[10px] text-slate-500 uppercase font-semibold">Reynolds Number (Re_D)</span>
            <div className={`font-mono text-base font-bold ${regime.color.replace('text-indigo-400', 'text-blue-650').replace('text-rose-400', 'text-rose-650')}`}>
              {outputs.reynoldsNumberPipe.toLocaleString("id-ID", { maximumFractionDigits: 0 })}
            </div>
            <div className="text-[9px] text-slate-400">Re Regime: <span className="font-semibold text-slate-705">{regime.text}</span></div>
          </div>

          <div className="space-y-1 bg-slate-50/60 p-3 rounded-xl border border-slate-200">
            <span className="text-[10px] text-slate-500 uppercase font-semibold">Perm. Pressure Loss</span>
            <div className="font-mono text-base font-bold text-rose-600">
              {outputs.permanentPressureLossMbar.toFixed(1)} <span className="text-xs font-sans text-slate-500">mbar</span>
            </div>
            <div className="text-[9px] text-rose-500 font-semibold">({outputs.permanentPressureLossPct.toFixed(1)}% Terbuang)</div>
          </div>

        </div>

        {/* Diagnostic physical density states */}
        <div className="mt-4 grid grid-cols-2 gap-4 pt-3 border-t border-slate-100 text-[11px] font-sans">
          <div className="flex justify-between text-slate-400 bg-slate-50 p-2 rounded-lg border border-slate-150">
            <span className="text-slate-500 font-medium">Density Operasional (ρ):</span>
            <span className="font-mono text-blue-600 font-bold">{outputs.densityKgM3.toFixed(2)} kg/m³</span>
          </div>
          <div className="flex justify-between text-slate-400 bg-slate-50 p-2 rounded-lg border border-slate-150">
            <span className="text-slate-500 font-medium">Viskositas Operasional (μ):</span>
            <span className="font-mono text-blue-600 font-bold">{(outputs.viscosityPaS * 1000).toFixed(4)} cP</span>
          </div>
        </div>
      </div>

      {/* Compliance Warnings Panel */}
      <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm">
        <h3 className="font-display font-semibold text-slate-800 text-sm mb-3 flex items-center gap-2">
          <XOctagon className="w-4 h-4 text-emerald-600" />
          Kesesuaian Regulasi Teknis ISO 5167
        </h3>
        
        {outputs.warnings.length === 0 ? (
          <div className="flex items-center gap-3 p-3 bg-emerald-50 border border-emerald-150 text-emerald-800 rounded-xl" id="iso-compliance-status">
            <CheckCircle className="w-5 h-5 shrink-0 text-emerald-600" />
            <span className="text-xs leading-normal">
              <strong>Sistem Lulus Verifikasi ISO 5167:</strong> Seluruh konfigurasi geometris (rasio beta), kecepatan aliran, & Reynolds boundary berada di batas aman deviasi standar. Keandalan pengukuran dijamin.
            </span>
          </div>
        ) : (
          <div className="space-y-2" id="iso-compliance-failures">
            <div className="flex items-center gap-3 p-3 bg-rose-50 border border-rose-150 text-rose-850 rounded-xl">
              <XOctagon className="w-5 h-5 shrink-0 text-rose-600" />
              <span className="text-xs leading-normal">
                <strong>Peringatan Batas Standard ISO Terlampaui ({outputs.warnings.length}):</strong> Beberapa konfigurasi menyimpang dari kondisi ideal standard ISO 5167. Alat ukur fisik mungkin mengalami bias keakuratan.
              </span>
            </div>
            
            <div className="bg-slate-50 p-3.5 rounded-xl border border-slate-200 divide-y divide-slate-150">
              {outputs.warnings.map((warn, i) => (
                <div key={i} className="py-2 text-[11px] text-slate-600 flex gap-2 items-start">
                  <ChevronRight className="w-3.5 h-3.5 mt-0.5 text-rose-550 shrink-0" />
                  <span>{warn}</span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Interactive Look-up Curve Flowrate vs DP */}
      <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm">
        
        <div className="flex items-center justify-between border-b border-slate-100 pb-3 mb-4">
          <div className="flex items-center gap-2">
            <BarChart2 className="w-4 h-4 text-blue-600" />
            <h3 className="font-display font-semibold text-slate-800 text-sm">Grafik Parabola Karakteristik Laju Alir (Q vs DP)</h3>
          </div>
          <span className="text-[10px] text-slate-400 font-sans italic">Hubungan hidrolik q_v ∝ √ΔP</span>
        </div>

        {/* SVG Drawing of the Curve */}
        <div className="bg-slate-50 border border-slate-150 rounded-xl p-3 flex justify-center">
          <svg 
            width={svgWidth} 
            height={svgHeight} 
            viewBox={`0 0 ${svgWidth} ${svgHeight}`}
            onMouseLeave={() => setHoveredDp(null)}
            className="select-none font-medium"
          >
            {/* Draw Grid Axes */}
            <g opacity="0.6">
              {/* x-grid lines */}
              {Array.from({ length: 6 }).map((_, i) => {
                const xVal = paddingLeft + (i / 5) * graphWidth;
                const dpLabel = Math.round((i / 5) * maxPlotDp);
                return (
                  <g key={i}>
                    <line x1={xVal} y1={paddingTop} x2={xVal} y2={paddingTop + graphHeight} stroke="#cbd5e1" strokeWidth="0.5" strokeDasharray="3,3" />
                    <text x={xVal} y={paddingTop + graphHeight + 15} fill="#64748b" fontSize="8" fontFamily="monospace" textAnchor="middle">{dpLabel}</text>
                  </g>
                );
              })}
              
              {/* y-grid lines */}
              {Array.from({ length: 5 }).map((_, i) => {
                const yVal = paddingTop + (i / 4) * graphHeight;
                const flowLabel = Math.round((1 - (i / 4)) * maxFlowForScale);
                return (
                  <g key={i}>
                    <line x1={paddingLeft} y1={yVal} x2={paddingLeft + graphWidth} y2={yVal} stroke="#cbd5e1" strokeWidth="0.5" strokeDasharray="3,3" />
                    <text x={paddingLeft - 8} y={yVal + 3} fill="#64748b" fontSize="8" fontFamily="monospace" textAnchor="end">{flowLabel}</text>
                  </g>
                );
              })}
            </g>

            {/* Labels */}
            <text x={paddingLeft + graphWidth / 2} y={svgHeight - 4} fill="#475569" fontSize="9" textAnchor="middle" fontFamily="sans-serif">Differential Pressure (mbar)</text>
            <text x="14" y={paddingTop + graphHeight / 2} fill="#475569" fontSize="9" textAnchor="middle" fontFamily="sans-serif" transform={`rotate(-90 14 ${paddingTop+graphHeight/2})`}>Laju Alir (m³/j)</text>

            {/* Actual dynamic curve */}
            <path 
              d={pathD} 
              fill="none" 
              stroke="#2563eb" 
              strokeWidth="2.5" 
              strokeLinecap="round"
              className="transition-all duration-300"
            />

            {/* Operational current point on curve circle indicator */}
            {(() => {
              const currentX = getX(inputs.differentialPressureMbar);
              const currentY = getY(outputs.volumetricFlowrateM3H);
              return (
                <g>
                  <circle cx={currentX} cy={currentY} r="5" fill="#ef4444" className="animate-ping" opacity="0.4" />
                  <circle cx={currentX} cy={currentY} r="4" fill="#ef4444" stroke="#ffffff" strokeWidth="1" />
                </g>
              );
            })()}

            {/* Hover look-up tracker overlay rects to grab mouse interaction */}
            {plotData.map((d, i) => {
              const colWidth = graphWidth / pointsCount;
              const xPos = getX(d.dp) - colWidth / 2;
              return (
                <rect 
                  key={i}
                  x={xPos}
                  y={paddingTop}
                  width={colWidth}
                  height={graphHeight}
                  fill="transparent"
                  className="cursor-crosshair"
                  onMouseEnter={() => setHoveredDp(d.dp)}
                />
              );
            })}

            {/* Render Vertical line & tooltip on hover */}
            {hoveredDp !== null && (() => {
              const activeNode = plotData.find(d => d.dp === hoveredDp);
              if (!activeNode) return null;
              const x = getX(activeNode.dp);
              const y = getY(activeNode.flowrateM3H);
              
              return (
                <g>
                  <line x1={x} y1={paddingTop} x2={x} y2={paddingTop + graphHeight} stroke="#3b82f6" strokeWidth="1" />
                  <circle cx={x} cy={y} r="5" fill="#2563eb" />
                  
                  {/* Tooltip board */}
                  <g>
                    <rect 
                      x={x > svgWidth / 2 ? x - 130 : x + 10} 
                      y={y > svgHeight / 2 ? y - 45 : y + 10} 
                      width="120" 
                      height="38" 
                      fill="#0f172a" 
                      stroke="#2563eb" 
                      strokeWidth="1.2"
                      rx="4" 
                      opacity="0.95"
                    />
                    <text 
                      x={x > svgWidth / 2 ? x - 122 : x + 18} 
                      y={y > svgHeight / 2 ? y - 32 : y + 23} 
                      fill="#e2e8f0" 
                      fontSize="8" 
                      fontFamily="monospace"
                    >
                      DP: {activeNode.dp} mbar
                    </text>
                    <text 
                      x={x > svgWidth / 2 ? x - 122 : x + 18} 
                      y={y > svgHeight / 2 ? y - 21 : y + 34} 
                      fill="#34d399" 
                      fontSize="8" 
                      fontFamily="monospace"
                      fontWeight="bold"
                    >
                      Flow: {activeNode.flowrateM3H.toFixed(1)} m³/h
                    </text>
                    <text 
                      x={x > svgWidth / 2 ? x - 122 : x + 18} 
                      y={y > svgHeight / 2 ? y - 10 : y + 45} 
                      fill="#60a5fa" 
                      fontSize="7.5" 
                      fontFamily="monospace"
                    >
                      Vol: {Math.round(activeNode.flowrateBpd).toLocaleString("id-ID")} BPD
                    </text>
                  </g>
                </g>
              );
            })()}

          </svg>
        </div>
        
        <p className="text-[10px] text-slate-400 italic text-center mt-3 leading-snug font-medium">
          Seret kursor Anda di atas garis grafik untuk melakukan interpolasi visual laju alir volumetric pada berbagai tingkat DP instrumen.
        </p>

      </div>

    </div>
  );
}
