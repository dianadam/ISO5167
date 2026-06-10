import React from "react";
import { 
  CalculationInputs, 
  FluidType, 
  TappingType, 
  PrimaryDevice, 
  PIPE_PRESETS 
} from "../types";
import { 
  Settings, 
  Droplet, 
  TrendingUp, 
  Thermometer, 
  Compass, 
  Gauge, 
  Wrench,
  Layers,
  HelpCircle
} from "lucide-react";

interface InputPanelProps {
  inputs: CalculationInputs;
  onChange: (inputs: CalculationInputs) => void;
}

export default function InputPanel({ inputs, onChange }: InputPanelProps) {
  
  const updateField = (field: keyof CalculationInputs, value: any) => {
    const updated = { ...inputs, [field]: value };
    
    // Automatically adjust ideal limits if needed or set dynamic defaults
    if (field === "fluidType") {
      if (value === FluidType.ProducedWater) {
        updated.specificGravity = 1.08; // Typical brine density
        updated.isViscosityAuto = true;
      } else if (value === FluidType.PureWater) {
        updated.specificGravity = 1.0;
        updated.isViscosityAuto = true;
      } else if (value === FluidType.CrudeOil) {
        updated.specificGravity = 0.86; // Medium oil
        updated.isViscosityAuto = true;
      } else if (value === FluidType.CarbonDioxide) {
        updated.specificGravity = 1.52; // Gas relative density to air
        updated.isViscosityAuto = true;
      } else if (value === FluidType.NaturalGas) {
        updated.specificGravity = 0.60; // Gas relative density to air
        updated.isViscosityAuto = true;
      }
    }
    
    onChange(updated);
  };

  const applyPipePreset = (innerDiameterMm: number) => {
    // Keep orifice ratio beta around 0.5 when applying pipe preset
    const targetOrifice = Math.round(innerDiameterMm * 0.5 * 10) / 10;
    onChange({
      ...inputs,
      pipeDiameterMm: innerDiameterMm,
      orificeDiameterMm: targetOrifice
    });
  };

  return (
    <div id="input-control-panel" className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm space-y-6">
      
      {/* Primary Headers */}
      <div className="flex items-center justify-between border-b border-slate-100 pb-4">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-blue-50 text-blue-600 rounded-lg">
            <Settings className="w-5 h-5 animate-spin-slow" />
          </div>
          <div>
            <h2 className="font-display font-semibold text-lg text-slate-800">Cockpit Simulator</h2>
            <p className="text-xs text-slate-500 font-sans">Sesuaikan parameter proses & perpipaan sesuai standard ISO 5167</p>
          </div>
        </div>
      </div>

      {/* Primary Flow Device Chooser */}
      <div className="grid grid-cols-2 gap-3" id="device-selection">
        <button
          onClick={() => updateField("primaryDevice", PrimaryDevice.Orifice)}
          className={`flex flex-col items-center gap-2 p-3.5 rounded-xl border font-sans text-xs transition duration-200 ${
            inputs.primaryDevice === PrimaryDevice.Orifice
              ? "bg-blue-50 border-blue-600 text-blue-600 shadow-sm font-bold"
              : "bg-slate-50/60 border-slate-200 hover:border-slate-350 text-slate-500"
          }`}
          id="btn-orifice"
        >
          <Layers className="w-5 h-5 shrink-0" />
          <span>Orifice Plate (ISO 5167-2)</span>
        </button>
        <button
          onClick={() => updateField("primaryDevice", PrimaryDevice.Venturi)}
          className={`flex flex-col items-center gap-2 p-3.5 rounded-xl border font-sans text-xs transition duration-200 ${
            inputs.primaryDevice === PrimaryDevice.Venturi
              ? "bg-blue-50 border-blue-600 text-blue-600 shadow-sm font-bold"
              : "bg-slate-50/60 border-slate-200 hover:border-slate-350 text-slate-500"
          }`}
          id="btn-venturi"
        >
          <TrendingUp className="w-5 h-5 shrink-0" />
          <span>Venturi Tube (ISO 5167-4)</span>
        </button>
      </div>

      {/* Section 1: Fluid Configuration */}
      <div className="space-y-4">
        <div className="flex items-center gap-2 text-xs font-bold text-slate-400 uppercase tracking-widest border-l-2 border-blue-600 pl-2">
          <Droplet className="w-4 h-4 text-blue-600" />
          <span>Konfigurasi Fluida Disposal</span>
        </div>

        <div className="grid grid-cols-1 gap-2">
          <label className="text-xs text-slate-500 font-semibold uppercase tracking-wider">Jenis Fluida</label>
          <div className="grid grid-cols-2 gap-2" id="fluid-type-select">
            {(Object.keys(FluidType) as Array<keyof typeof FluidType>).map((key) => {
              const val = FluidType[key];
              let label = "Pure Water";
              if (val === FluidType.ProducedWater) label = "Brine / Air Formasi";
              if (val === FluidType.CrudeOil) label = "Minyak Mentah";
              if (val === FluidType.CarbonDioxide) label = "CO₂ Injection (Gas)";
              if (val === FluidType.NaturalGas) label = "Gas Bumi / Methane";
              
              return (
                <button
                  key={val}
                  onClick={() => updateField("fluidType", val)}
                  className={`py-2 px-3 rounded-lg border text-left text-xs transition font-sans ${
                    inputs.fluidType === val
                      ? "bg-blue-50/60 border-blue-600 text-blue-700 font-bold"
                      : "bg-slate-50 border-slate-200 text-slate-600 hover:bg-slate-100"
                  }`}
                >
                  {label}
                </button>
              );
            })}
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4">
          {/* Specific Gravity (SG) */}
          <div className="space-y-1.5">
            <span className="flex items-center gap-1 text-xs text-slate-500 font-medium">
              Specific Gravity (SG)
              <HelpCircle className="w-3.5 h-3.5 text-slate-400 cursor-help" title="Massa jenis relatif terhadap air (atau udara untuk fasa gas)" />
            </span>
            <div className="relative">
              <input
                type="number"
                step="0.01"
                min="0.1"
                max="2.5"
                value={inputs.specificGravity}
                onChange={(e) => updateField("specificGravity", parseFloat(e.target.value) || 1.0)}
                className="w-full bg-slate-50 border border-slate-200 rounded-lg py-2 px-3 pl-8 text-xs font-mono text-blue-700 font-bold focus:outline-none focus:border-blue-600"
              />
              <Compass className="w-4 h-4 text-slate-400 absolute left-2.5 top-2.5" />
            </div>
            <div className="text-[10px] text-slate-400 italic">
              {inputs.fluidType === FluidType.CarbonDioxide || inputs.fluidType === FluidType.NaturalGas 
                ? "SG Relatif terhadap Udara" 
                : "SG Relatif terhadap Air @4°C"}
            </div>
          </div>

          {/* Viscosity Custom Overrides */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <span className="text-xs text-slate-500 font-medium">Viskositas Dinamis</span>
              <label className="flex items-center gap-1.5 cursor-pointer text-[10px] text-blue-600 select-none font-semibold">
                <input
                  type="checkbox"
                  checked={inputs.isViscosityAuto}
                  onChange={(e) => updateField("isViscosityAuto", e.target.checked)}
                  className="rounded border-slate-300 text-blue-600 bg-white"
                />
                Auto T-Correction
              </label>
            </div>
            <div className="relative">
              <input
                type="number"
                step="0.01"
                min="0.001"
                max="1000"
                disabled={inputs.isViscosityAuto}
                value={inputs.dynamicViscosityCp}
                onChange={(e) => updateField("dynamicViscosityCp", parseFloat(e.target.value) || 1.0)}
                className={`w-full border rounded-lg py-2 px-3 pl-8 text-xs font-mono focus:outline-none focus:border-blue-600 ${
                  inputs.isViscosityAuto 
                    ? "bg-slate-100 border-slate-200 text-slate-450 cursor-not-allowed" 
                    : "bg-slate-50 border-slate-200 text-blue-700 font-bold"
                }`}
              />
              <Thermometer className="w-4 h-4 text-slate-400 absolute left-2.5 top-2.5" />
              <span className="text-[10px] text-slate-400 absolute right-3 top-2.5 font-sans">cP</span>
            </div>
          </div>
        </div>
      </div>

      {/* Section 2: Pipe & Primary Device Dimensions */}
      <div className="space-y-4">
        <div className="flex items-center gap-2 text-xs font-bold text-slate-400 uppercase tracking-widest border-l-2 border-blue-600 pl-2">
          <Wrench className="w-4 h-4 text-blue-600" />
          <span>Geometri Perpipaan & Device</span>
        </div>

        {/* ANSI Pipe Presets */}
        <div className="space-y-1.5">
          <label className="text-xs text-slate-500">Gunakan Preset ANSI Pipe Size:</label>
          <div className="flex gap-1.5 overflow-x-auto pb-2 scrollbar-thin scrollbar-thumb-slate-200 scrollbar-track-transparent">
            {PIPE_PRESETS.slice(1, 9).map((preset) => (
              <button
                key={preset.name}
                onClick={() => applyPipePreset(preset.innerDiameterMm)}
                className={`px-3 py-1 bg-slate-50 hover:bg-slate-100 border border-slate-200 rounded text-[10px] font-mono text-slate-650 shrink-0 transition ${
                  inputs.pipeDiameterMm === preset.innerDiameterMm ? "!border-blue-600 !text-blue-600 font-bold bg-blue-50/50" : ""
                }`}
              >
                {preset.name}
              </button>
            ))}
          </div>
        </div>

        {/* Diameters Inputs */}
        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-1">
            <div className="flex justify-between">
              <label className="text-xs text-slate-550 font-medium">Pipe Diameter (D)</label>
              <span className="text-xs font-mono text-blue-600 font-bold">{inputs.pipeDiameterMm.toFixed(1)} mm</span>
            </div>
            <input
              type="range"
              min="40"
              max="500"
              step="0.5"
              value={inputs.pipeDiameterMm}
              onChange={(e) => updateField("pipeDiameterMm", parseFloat(e.target.value))}
              className="w-full h-1.5 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-blue-600"
            />
            <input
              type="number"
              step="0.1"
              value={inputs.pipeDiameterMm}
              onChange={(e) => updateField("pipeDiameterMm", parseFloat(e.target.value) || 50)}
              className="w-full bg-slate-50 border border-slate-200 rounded-lg p-1.5 text-center text-xs font-mono text-slate-705 focus:outline-none focus:border-blue-600"
            />
          </div>

          <div className="space-y-1">
            <div className="flex justify-between">
              <label className="text-xs text-slate-550 font-medium">Bore/Throat (d)</label>
              <span className="text-xs font-mono text-blue-600 font-bold">{inputs.orificeDiameterMm.toFixed(1)} mm</span>
            </div>
            <input
              type="range"
              min="10"
              max={inputs.pipeDiameterMm - 1}
              step="0.1"
              value={inputs.orificeDiameterMm}
              onChange={(e) => updateField("orificeDiameterMm", parseFloat(e.target.value))}
              className="w-full h-1.5 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-blue-600"
            />
            <input
              type="number"
              step="0.1"
              value={inputs.orificeDiameterMm}
              onChange={(e) => updateField("orificeDiameterMm", parseFloat(e.target.value) || 25)}
              className="w-full bg-slate-50 border border-slate-200 rounded-lg p-1.5 text-center text-xs font-mono text-slate-705 focus:outline-none focus:border-blue-600"
            />
          </div>
        </div>

        {/* Dynamic Beta Ratio info */}
        <div className="p-3 bg-slate-50 border border-slate-200 rounded-xl flex items-center justify-between text-xs font-sans">
          <span className="text-slate-500 font-medium">Rasio Diameter Orifice & Pipa (β = d/D):</span>
          <span className={`font-mono font-bold py-0.5 px-2.5 rounded-full ${
            (inputs.orificeDiameterMm / inputs.pipeDiameterMm) >= 0.1 && (inputs.orificeDiameterMm / inputs.pipeDiameterMm) <= 0.75
              ? "bg-emerald-50 text-emerald-700 border border-emerald-150"
              : "bg-rose-50 text-rose-700 border border-rose-150"
          }`}>
            {(inputs.orificeDiameterMm / inputs.pipeDiameterMm).toFixed(3)}
            <span className="text-[10px] ml-1 font-sans">
              {((inputs.orificeDiameterMm / inputs.pipeDiameterMm) >= 0.1 && (inputs.orificeDiameterMm / inputs.pipeDiameterMm) <= 0.75) 
                ? "(OK)" : "(Diluar ISO)"}
            </span>
          </span>
        </div>

        {/* ISO 5167 Tapping Point Types */}
        {inputs.primaryDevice === PrimaryDevice.Orifice && (
          <div className="space-y-1.5" id="orifice-tapping-selection">
            <label className="text-xs text-slate-500 font-medium flex items-center gap-1">
              Differential Pressure Tapping Location (ISO 5167-2)
            </label>
            <div className="grid grid-cols-3 gap-2">
              {(Object.keys(TappingType) as Array<keyof typeof TappingType>).map((key) => {
                const val = TappingType[key];
                let label = "Corner";
                let desc = "L₁=L'₂=0";
                if (val === TappingType.Flange) { label = "Flange"; desc = "L₁=L'₂=25.4mm"; }
                if (val === TappingType.DD2) { label = "D dan D/2"; desc = "L₁=1, L'₂=0.47"; }
                return (
                  <button
                    key={val}
                    onClick={() => updateField("tappingType", val)}
                    className={`flex flex-col items-center py-1.5 px-2 rounded-lg border text-center transition ${
                      inputs.tappingType === val
                        ? "bg-blue-50/60 border-blue-600 text-blue-700 font-bold"
                        : "bg-slate-50 border-slate-200 text-slate-600 hover:bg-slate-100"
                    }`}
                  >
                    <span className="text-xs transition">{label}</span>
                    <span className="text-[9px] text-slate-400 font-mono transition font-medium">{desc}</span>
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </div>

      {/* Section 3: Process Conditions */}
      <div className="space-y-4">
        <div className="flex items-center gap-2 text-xs font-bold text-slate-400 uppercase tracking-widest border-l-2 border-blue-600 pl-2">
          <Gauge className="w-4 h-4 text-blue-600" />
          <span>Kondisi Aliran Operasi</span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {/* PRESSURE (P1) */}
          <div className="space-y-1.5">
            <span className="text-xs text-slate-500 font-medium flex justify-between">
              <span>Upstream Pressure (P1)</span>
            </span>
            <div className="relative">
              <input
                type="number"
                step="0.5"
                min="0.1"
                max="300"
                value={inputs.upstreamPressureBarg}
                onChange={(e) => updateField("upstreamPressureBarg", parseFloat(e.target.value) || 1.0)}
                className="w-full bg-slate-50 border border-slate-200 rounded-lg py-1.5 px-3 pr-10 text-xs font-mono text-blue-700 font-bold focus:outline-none focus:border-blue-600"
              />
              <span className="text-[10px] text-slate-400 absolute right-3 top-2.5 font-sans">barg</span>
            </div>
            <input
              type="range"
              min="0.1"
              max="200"
              step="1"
              value={inputs.upstreamPressureBarg}
              onChange={(e) => updateField("upstreamPressureBarg", parseFloat(e.target.value))}
              className="w-full h-1.5 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-blue-600"
            />
          </div>

          {/* TEMPERATURE (T) */}
          <div className="space-y-1.5">
            <span className="text-xs text-slate-500 font-medium flex justify-between">
              <span>Operating Temp (T)</span>
            </span>
            <div className="relative">
              <input
                type="number"
                step="1"
                min="0"
                max="180"
                value={inputs.temperatureC}
                onChange={(e) => updateField("temperatureC", parseFloat(e.target.value) || 25)}
                className="w-full bg-slate-50 border border-slate-200 rounded-lg py-1.5 px-3 pr-10 text-xs font-mono text-orange-600 font-bold focus:outline-none focus:border-orange-500"
              />
              <span className="text-[10px] text-slate-400 absolute right-3 top-2.5 font-sans">°C</span>
            </div>
            <input
              type="range"
              min="0"
              max="150"
              step="1"
              value={inputs.temperatureC}
              onChange={(e) => updateField("temperatureC", parseFloat(e.target.value))}
              className="w-full h-1.5 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-orange-500"
            />
          </div>

          {/* DIFFERENTIAL PRESSURE (DP) */}
          <div className="space-y-1.5">
            <span className="text-xs text-slate-500 font-medium flex justify-between">
              <span>Diff. Pressure (DP)</span>
            </span>
            <div className="relative">
              <input
                type="number"
                step="5"
                min="1"
                max="5000"
                value={inputs.differentialPressureMbar}
                onChange={(e) => updateField("differentialPressureMbar", parseFloat(e.target.value) || 50)}
                className="w-full bg-slate-50 border border-slate-200 rounded-lg py-1.5 px-3 pr-10 text-xs font-mono text-blue-700 font-bold focus:outline-none focus:border-blue-600"
              />
              <span className="text-[10px] text-slate-400 absolute right-3 top-2.5 font-sans">mbar</span>
            </div>
            <input
              type="range"
              min="1"
              max="2000"
              step="10"
              value={inputs.differentialPressureMbar}
              onChange={(e) => updateField("differentialPressureMbar", parseFloat(e.target.value))}
              className="w-full h-1.5 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-blue-600"
            />
          </div>
        </div>
      </div>

      {/* Section 4: Wellbore Geological target */}
      <div className="space-y-4 pt-4 border-t border-slate-100">
        <div className="flex items-center gap-2 text-xs font-bold text-slate-400 uppercase tracking-widest border-l-2 border-blue-600 pl-2">
          <Compass className="w-4 h-4 text-blue-600" />
          <span>Simulasi Target Sumur Disposal</span>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-1">
            <div className="flex justify-between text-xs text-slate-500 font-medium">
              <span>Kedalaman Reservoir (H)</span>
              <span className="font-mono text-blue-600 font-bold">{inputs.wellDepthM} m</span>
            </div>
            <input
              type="range"
              min="200"
              max="4000"
              step="50"
              value={inputs.wellDepthM}
              onChange={(e) => updateField("wellDepthM", parseInt(e.target.value))}
              className="w-full h-1.5 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-blue-600"
            />
          </div>

          <div className="space-y-1">
            <div className="flex justify-between text-xs text-slate-500 font-medium">
              <span>Reservoir Pressure</span>
              <span className="font-mono text-blue-600 font-bold">{inputs.reservoirPressureBarg} barg</span>
            </div>
            <input
              type="range"
              min="10"
              max="350"
              step="5"
              value={inputs.reservoirPressureBarg}
              onChange={(e) => updateField("reservoirPressureBarg", parseInt(e.target.value))}
              className="w-full h-1.5 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-blue-600"
            />
          </div>
        </div>
      </div>

    </div>
  );
}
