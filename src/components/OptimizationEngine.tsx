import React from "react";
import { CalculationInputs, CalculationOutputs, PrimaryDevice } from "../types";
import { DollarSign, Zap, Leaf, CheckSquare, Settings, ArrowRight, ShieldAlert, Sparkles } from "lucide-react";

interface OptimizationEngineProps {
  inputs: CalculationInputs;
  outputs: CalculationOutputs;
}

export default function OptimizationEngine({ inputs, outputs }: OptimizationEngineProps) {
  const isOrifice = inputs.primaryDevice === PrimaryDevice.Orifice;
  
  // Calculate equivalent costs for both configurations to compare
  const tariffIdr = 1300;
  const hours = 8760;
  
  // Calculate equivalent Venturi losses for comparison when Orifice is selected (or vice versa)
  const isCompressible = inputs.fluidType === "CarbonDioxide" || inputs.fluidType === "NaturalGas";
  
  // Simulated Venturi permanent loss: approx 12% of DP
  // Simulated Orifice permanent loss: RHG based or approx 70% of DP
  const orificeLossPercent = outputs.permanentPressureLossPct;
  const venturiLossPercent = 1.1 * outputs.betaRatio - 0.15;
  const safeVenturiLossPercent = Math.max(0.05, Math.min(0.20, venturiLossPercent)) * 100;
  
  // Extrapolate powers
  const orificePowerLossKw = (outputs.volumetricFlowrateM3H / 3600) * (outputs.permanentPressureLossMbar * 100) / (1000 * 0.75);
  // venturi power loss approximation if switched
  const venturiPowerLossKw = (outputs.volumetricFlowrateM3H / 3600) * ((inputs.differentialPressureMbar * (safeVenturiLossPercent / 100)) * 100) / (1000 * 0.75);

  const orificeCostIdr = orificePowerLossKw * hours * tariffIdr;
  const venturiCostIdr = venturiPowerLossKw * hours * tariffIdr;

  const orificeCO2 = orificePowerLossKw * hours * 0.87;
  const venturiCO2 = venturiPowerLossKw * hours * 0.87;

  // Formatting utilities
  const formatRupiah = (val: number) => {
    return new Intl.NumberFormat("id-ID", {
      style: "currency",
      currency: "IDR",
      maximumFractionDigits: 0
    }).format(val);
  };

  // Generate actionable system diagnostics based on Beta ratio, pressure drops, pipeline velocities
  const getPipingAdvice = () => {
    const advices = [];
    const beta = outputs.betaRatio;
    
    if (beta < 0.3) {
      advices.push({
        type: "danger",
        title: "Rasio Beta Terlalu Sempit (β < 0.3)",
        desc: "Penyempitan orifice ekstrim menimbulkan resistensi aliran sangat tinggi, memicu kerugian permanen energi pompa dan risiko tinggi erosi kavitasi lokal."
      });
    } else if (beta > 0.7) {
      advices.push({
        type: "warning",
        title: "Rasio Beta Terlalu Lebar (β > 0.7)",
        desc: "Sinyal Differential Pressure (DP) akan melemah dan sangat sensitif terhadap gangguan profil aliran hulu. Akurasi alat ukur berisiko berkurang."
      });
    } else {
      advices.push({
        type: "success",
        title: "Rasio Beta Optimal (0.3 <= β <= 0.7)",
        desc: "Keseimbangan sempurna antara kekuatan sinyal differential pressure (DP) dan efisiensi hidrolika energi sesuai saran praktis oil & gas."
      });
    }

    if (outputs.velocityPipeMS > 3.0) {
      advices.push({
        type: "warning",
        title: "Kecepatan Line Pipe Tinggi (> 3 m/s)",
        desc: "Aliran cairan di pipa utama terlalu cepat. Tingkat noise, getaran, dan mechanical friction loss hulu-hilir akan meningkat secara drastis."
      });
    }

    if (isOrifice && outputs.permanentPressureLossPct > 65) {
      advices.push({
        type: "suggest",
        title: "Pemborosan Energi Throttling Orifice Tinggi",
        desc: `Lebih dari ${outputs.permanentPressureLossPct.toFixed(0)}% DP terbuang sia-sia sebagai turbulensi panas. Pertimbangkan beralih ke tipe Venturi untuk sirkuit injeksi berkelanjutan.`
      });
    }

    return advices;
  };

  const adviceList = getPipingAdvice();

  return (
    <div id="optimization-engine-panel" className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm space-y-6">
      
      {/* Header */}
      <div className="flex items-center justify-between border-b border-slate-100 pb-4">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-amber-50 text-amber-600 rounded-lg">
            <Sparkles className="w-5 h-5 shrink-0 animate-pulse" />
          </div>
          <div>
            <h3 className="font-display font-semibold text-slate-800 text-sm">Analisis Efisiensi & Rekayasa Hijau (Piping Optimizer)</h3>
            <p className="text-xs text-slate-500 font-sans">Kalkulasi biaya pemborosan listrik & jejak karbon operasional pompa</p>
          </div>
        </div>
      </div>

      {/* cost dashboard */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        
        {/* Financial loss cards */}
        <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 relative overflow-hidden space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-[10px] text-slate-500 uppercase font-bold">Kehilangan Energi Pompa</span>
            <Zap className="w-4 h-4 text-amber-500" />
          </div>
          <div className="font-mono text-xl font-bold text-slate-850">
            {outputs.hydraulicPowerLossKw.toFixed(2)} <span className="text-xs text-slate-500 font-sans font-semibold">kW</span>
          </div>
          <p className="text-[10px] text-slate-500 leading-normal font-medium">
            Daya listrik pompa yang hilang mengatasi friction rintangan alat ukur.
          </p>
        </div>

        <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 relative overflow-hidden space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-[10px] text-slate-500 uppercase font-bold">Biaya Operasional Terbuang</span>
            <DollarSign className="w-4 h-4 text-emerald-600" />
          </div>
          <div className="font-mono text-xl font-bold text-emerald-600">
            {formatRupiah(outputs.annualEnergyCostWastedIdr)} <span className="text-[10px] text-slate-500 font-sans font-semibold">/ thn</span>
          </div>
          <p className="text-[10px] text-slate-500 leading-normal font-medium">
            Kerugian finansial tagihan listrik (I-3 Grid: Rp1.300/kWh) beroperasi 24/7.
          </p>
        </div>

        <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 relative overflow-hidden space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-[10px] text-slate-500 uppercase font-bold">Estimasi Emisi Carbon Wasted</span>
            <Leaf className="w-4 h-4 text-emerald-600" />
          </div>
          <div className="font-mono text-xl font-bold text-emerald-600">
            {outputs.carbonFootprintKgCo2Year.toFixed(0)} <span className="text-xs text-slate-500 font-sans font-semibold">kg CO₂e</span>
          </div>
          <p className="text-[10px] text-slate-500 leading-normal font-medium">
            Emisi gas rumah kaca grid pembangkit listrik per tahun akibat daya terbuang.
          </p>
        </div>

      </div>

      {/* Comparison analysis table */}
      <div className="p-4 bg-slate-50 rounded-xl border border-slate-200 space-y-3">
        <span className="text-xs font-semibold text-slate-700 block">Perbandingan Efisiensi Energi: Orifice Plate vs. Venturi Tube</span>
        
        <div className="overflow-x-auto border border-slate-100 rounded-lg">
          <table className="w-full text-xs font-sans text-left border-collapse" id="optimization-comparison-table">
            <thead>
              <tr className="border-b border-slate-200 text-slate-500 pb-2 bg-slate-100/50">
                <th className="font-semibold py-2 px-3">Elemen Parameter</th>
                <th className="font-semibold py-2 px-3 text-center">Orifice Plate (ISO 5167-2)</th>
                <th className="font-semibold py-2 px-3 text-center text-blue-600">Venturi Tube (ISO 5167-4)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-150 text-slate-705">
              <tr>
                <td className="py-2.5 px-3 text-slate-600 font-medium">Beban Biaya Modal Konstruksi (CAPEX)</td>
                <td className="py-2.5 px-3 text-center text-emerald-700 font-bold font-mono">Sangat Murah / Sederhana</td>
                <td className="py-2.5 px-3 text-center text-rose-600 font-bold font-mono font-sans">Mahal (Konstruksi Presisi)</td>
              </tr>
              <tr>
                <td className="py-2.5 px-3 text-slate-600 font-medium">Pemulihan Tekanan Aliran (Pressure Recovery)</td>
                <td className="py-2.5 px-3 text-center text-rose-600 font-bold font-mono">Rendah (hanya 20% - 40%)</td>
                <td className="py-2.5 px-3 text-center text-emerald-700 font-bold font-mono">Sangat Tinggi (85% - 95%)</td>
              </tr>
              <tr>
                <td className="py-2.5 px-3 text-slate-600 font-medium">Permanent Head Loss (Δp_loss)</td>
                <td className="py-2.5 px-3 text-center font-mono font-medium text-slate-800">
                  {(orificeLossPercent).toFixed(1)}% ({isOrifice ? outputs.permanentPressureLossMbar.toFixed(1) : (inputs.differentialPressureMbar * (orificeLossPercent/100)).toFixed(1)} mbar)
                </td>
                <td className="py-2.5 px-3 text-center text-blue-600 font-semibold font-mono">
                  {safeVenturiLossPercent.toFixed(1)}% ({(!isOrifice) ? outputs.permanentPressureLossMbar.toFixed(1) : (inputs.differentialPressureMbar * (safeVenturiLossPercent/100)).toFixed(1)} mbar)
                </td>
              </tr>
              <tr>
                <td className="py-2.5 px-3 text-slate-600 font-medium">Total Daya Terbuang Pompa</td>
                <td className="py-2.5 px-3 text-center font-mono font-medium text-slate-800">{orificePowerLossKw.toFixed(2)} kW</td>
                <td className="py-2.5 px-3 text-center text-blue-600 font-semibold font-mono">{venturiPowerLossKw.toFixed(2)} kW</td>
              </tr>
              <tr className="bg-slate-100">
                <td className="py-3 px-3 text-slate-800 font-semibold rounded-bl-lg">Rugi Listrik Pompa / Tahun</td>
                <td className="py-3 px-3 text-center text-rose-600 font-extrabold font-mono">{formatRupiah(orificeCostIdr)}</td>
                <td className="py-3 px-3 text-center text-blue-600 font-extrabold font-mono rounded-br-lg">{formatRupiah(venturiCostIdr)}</td>
              </tr>
            </tbody>
          </table>
        </div>

        {/* Dynamic highlights of potential energy saving */}
        {isOrifice && (
          <div className="p-3 bg-blue-50 border border-blue-150 text-blue-800 rounded-lg text-xs flex items-center justify-between">
            <span className="flex items-center gap-1.5 font-bold">
              <Zap className="w-4 h-4 text-amber-500 animate-bounce" />
              Potensi Penghematan Listrik Injeksi Disposal dengan Berganti ke Venturi:
            </span>
            <span className="font-mono font-bold text-emerald-600 text-sm">
              {formatRupiah(Math.max(0, orificeCostIdr - venturiCostIdr))} <span className="text-[10px] font-sans font-semibold">/ thn</span>
            </span>
          </div>
        )}
      </div>

      {/* Warnings & Diagnostics Panel */}
      <div className="space-y-2.5">
        <span className="text-xs font-bold text-slate-500 block uppercase tracking-wider">Saran Engineering & Tindakan Korektif ({adviceList.length})</span>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3" id="process-diagnostics-advices">
          {adviceList.map((adv, idx) => (
            <div 
              key={idx} 
              className={`p-3.5 rounded-xl border flex gap-3 text-xs leading-relaxed ${
                adv.type === "danger" 
                  ? "bg-rose-50 border-rose-150 text-rose-800"
                  : adv.type === "warning"
                    ? "bg-amber-50 border-amber-150 text-amber-800"
                    : adv.type === "suggest"
                      ? "bg-blue-50 border-blue-150 text-blue-800"
                      : "bg-emerald-50 border-emerald-150 text-emerald-800"
              }`}
            >
              <div>
                <span className="font-bold font-display block mb-1 text-slate-900">{adv.title}</span>
                <p className="text-slate-600 text-[11px] font-sans font-medium leading-normal">{adv.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </div>

    </div>
  );
}
