import React, { useState } from "react";
import { 
  CalculationInputs, 
  FluidType, 
  TappingType, 
  PrimaryDevice 
} from "./types";
import { executeISO5167Calculation } from "./utils/iso5167";
import InputPanel from "./components/InputPanel";
import InteractiveDiagram from "./components/InteractiveDiagram";
import CalculationResults from "./components/CalculationResults";
import WellboreSimulation from "./components/WellboreSimulation";
import OptimizationEngine from "./components/OptimizationEngine";
import { 
  Compass, 
  HelpCircle, 
  Layers, 
  BookOpen, 
  Flame, 
  HardHat, 
  Award,
  Zap,
  Gauge
} from "lucide-react";

export default function App() {
  
  // Set default industrial presets for a standard disposal well flowline
  // 6" Sch 40 piping with water brine disposal injection characteristics
  const [inputs, setInputs] = useState<CalculationInputs>({
    primaryDevice: PrimaryDevice.Orifice,
    fluidType: FluidType.ProducedWater,
    tappingType: TappingType.Flange,
    pipeDiameterMm: 154.1, // 6" Sch 40 (standard industrial sizing)
    orificeDiameterMm: 77.0, // β ≈ 0.50 (perfect center point weight)
    upstreamPressureBarg: 45.0, // 45 bar upstream reinjection pipeline
    differentialPressureMbar: 250.0, // 250 mbar DP across plates
    temperatureC: 40.0, // 40 °C warm produced water
    specificGravity: 1.08, // saliferous rich water
    dynamicViscosityCp: 0.82,
    isViscosityAuto: true,
    wellDepthM: 1800, // deep disposal well formation
    reservoirPressureBarg: 185.0 // heavy high-pressure regional sandstone reservoir
  });

  const [activeTab, setActiveTab] = useState<"dynamics" | "wellbore" | "costing">("dynamics");

  // Re-calculate values instantly whenever fields fluctuate
  const outputs = executeISO5167Calculation(inputs);

  return (
    <div className="min-h-screen bg-slate-50 text-slate-950 font-sans tracking-tight py-6 px-4 md:px-8 space-y-6 selection:bg-blue-600/10 selection:text-blue-700">
      
      {/* 1. Primary Title and Header Brand Area */}
      <header className="max-w-7xl mx-auto flex flex-col md:flex-row md:items-center justify-between border-b border-slate-200 pb-5 gap-4">
        <div className="space-y-1.5">
          <div className="flex items-center gap-2.5">
            <span className="py-0.5 px-2 bg-blue-50 text-blue-600 text-[10px] font-mono border border-blue-150 rounded font-semibold tracking-wider uppercase">
              Petroleum & Piping Engineering System
            </span>
            <span className="py-0.5 px-2 bg-emerald-50 text-emerald-600 text-[10px] font-mono border border-emerald-150 rounded font-semibold tracking-wider uppercase">
              ISO 5167 Compliant
            </span>
          </div>
          <h1 className="font-display font-bold text-2xl md:text-3xl text-slate-800 flex items-center gap-3">
            <Layers className="w-7 h-7 text-blue-600 shrink-0 select-none" />
            Simulator & Kalkulator Laju Alir ISO 5167
          </h1>
          <p className="text-xs md:text-sm text-slate-500 max-w-2xl leading-relaxed">
            Perancangan instrumentasi restriksi aliran orifice plate & Venturi tube untuk optimasi hidromekanik perpipaan permukaan dan sumur disposal air formasi bertekanan tinggi secara efisien.
          </p>
        </div>
        
        {/* Quick Reference Standard panel */}
        <div className="bg-white border border-slate-200 rounded-xl p-3 flex items-center gap-4 text-xs shadow-sm">
          <div className="space-y-0.5">
            <span className="text-slate-400 text-[10px] uppercase font-semibold block">Standard Acuan</span>
            <span className="text-slate-700 font-bold block">BS EN ISO 5167:2003</span>
            <span className="text-[10px] text-slate-500 block max-w-[170px]">Massa jenis & viskositas koreksi termal brine</span>
          </div>
          <div className="p-2 bg-slate-55 rounded-lg text-emerald-600 font-mono text-[11px] font-bold border border-slate-250">
            {outputs.converged ? "CONVERGED ID" : "CALC ERR"} 
          </div>
        </div>
      </header>

      {/* 2. Primary Layout - Grid system (3 Cols Desktop) */}
      <main className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Left Side: Control Cockpit (Inputs and Dials- 5 Cols) */}
        <div className="lg:col-span-5 h-fit">
          <InputPanel inputs={inputs} onChange={setInputs} />
        </div>

        {/* Right Side: Interactive Workspace (Tabs & Results - 7 Cols) */}
        <div className="lg:col-span-7 flex flex-col space-y-6" id="dashboard-results-container">
          
          {/* Quick Tab Selector Toggles */}
          <div className="flex border border-slate-200 bg-white p-1.5 rounded-xl gap-1 shadow-sm">
            <button
              onClick={() => setActiveTab("dynamics")}
              className={`flex-1 py-2.5 px-3 rounded-lg text-xs font-sans text-center transition flex justify-center items-center gap-2 ${
                activeTab === "dynamics"
                  ? "bg-slate-900 text-white border border-slate-900 shadow-sm font-semibold"
                  : "text-slate-500 hover:text-slate-800 hover:bg-slate-50"
              }`}
              id="tab-dynamics"
            >
              <Gauge className="w-4 h-4" />
              <span>Dinamika Aliran & Grafik (Q vs DP)</span>
            </button>
            <button
              onClick={() => setActiveTab("wellbore")}
              className={`flex-1 py-2.5 px-3 rounded-lg text-xs font-sans text-center transition flex justify-center items-center gap-2 ${
                activeTab === "wellbore"
                  ? "bg-slate-900 text-white border border-slate-900 shadow-sm font-semibold"
                  : "text-slate-500 hover:text-slate-800 hover:bg-slate-50"
              }`}
              id="tab-wellbore"
            >
              <HardHat className="w-4 h-4" />
              <span>Hidrolika Sumur Disposal</span>
            </button>
            <button
              onClick={() => setActiveTab("costing")}
              className={`flex-1 py-2.5 px-3 rounded-lg text-xs font-sans text-center transition flex justify-center items-center gap-2 ${
                activeTab === "costing"
                  ? "bg-slate-900 text-white border border-slate-900 shadow-sm font-semibold"
                  : "text-slate-500 hover:text-slate-800 hover:bg-slate-50"
              }`}
              id="tab-costing"
            >
              <Zap className="w-4 h-4" />
              <span>Optimasi Energi & CAPEX</span>
            </button>
          </div>

          {/* Conditional Rendering of active tabs panels */}
          <div className="space-y-6">
            {activeTab === "dynamics" && (
              <React.Fragment>
                <CalculationResults inputs={inputs} outputs={outputs} />
                <InteractiveDiagram inputs={inputs} outputs={outputs} />
              </React.Fragment>
            )}

            {activeTab === "wellbore" && (
              <WellboreSimulation inputs={inputs} outputs={outputs} />
            )}

            {activeTab === "costing" && (
              <OptimizationEngine inputs={inputs} outputs={outputs} />
            )}
          </div>

        </div>

      </main>

      {/* 3. Deep Educational Reference & Scientific Equations Area */}
      <footer className="max-w-7xl mx-auto pt-6 border-t border-slate-200 mt-12 grid grid-cols-1 md:grid-cols-3 gap-6 text-xs text-slate-500 leading-relaxed font-sans">
        
        <div className="space-y-2">
          <span className="flex items-center gap-1 text-slate-700 font-semibold text-[10px] uppercase tracking-wider">
            <BookOpen className="w-3.5 h-3.5 text-blue-600" />
            Dasar Teori Laju Alir ISO 5167
          </span>
          <p>
            Persamaan mendasar laju alir massa ISO 5167-1 didesain dengan memecahkan laju iterasi convergent. Vektor debit mengalir lewat penampang sempit rintangan dihitung dengan parameter kecepatan kavitasi aliran approach factor yang dikombinasikan dengan discharge coefficient (C).
          </p>
        </div>

        <div className="space-y-2 font-mono">
          <span className="flex items-center gap-1 text-slate-700 font-semibold text-[10px] uppercase tracking-wider font-sans">
            <Award className="w-3.5 h-3.5 text-blue-600" />
            Model Matematika Inti
          </span>
          <div className="bg-white p-2.5 rounded-lg border border-slate-200 leading-normal space-y-1.5 text-[10px] text-slate-650 shadow-sm">
            <div>q_m = [C / √(1-β⁴)] * ε * (π/4) * d² * √(2 * ΔP * ρ)</div>
            <div>Re_D = (4 * q_m) / (π * D * μ)</div>
            <div>β = d_orifice / D_pipe</div>
          </div>
        </div>

        <div className="space-y-2">
          <span className="flex items-center gap-1 text-slate-700 font-semibold text-[10px] uppercase tracking-wider">
            <Flame className="w-3.5 h-3.5 text-orange-500" />
            Dampak SG Untuk Efisiensi Disposal
          </span>
          <p>
            Specific Gravity (SG) brine air limbah yang diinjeksikan sangat krusial. Makin tinggi SG ({inputs.specificGravity}), gaya tarik gravitasi alami mendorong ke sumur makin kuat (tekanan hidrostatik bertambah), menghemat beban dorong dynamic head yang diperlukan dari booster injeksi utama di permukaan.
          </p>
        </div>

      </footer>

    </div>
  );
}
