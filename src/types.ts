export enum FluidType {
  ProducedWater = "ProducedWater", // Air Formasi / Brine
  PureWater = "PureWater",
  CrudeOil = "CrudeOil",
  CarbonDioxide = "CarbonDioxide", // CO2 Injection
  NaturalGas = "NaturalGas"
}

export enum TappingType {
  Corner = "Corner", // Corner tappings (L1 = L'2 = 0)
  Flange = "Flange", // Flange tappings (L1 = L'2 = 25.4/D)
  DD2 = "DD2"        // D and d/2 tappings (L1 = 1, L'2 = 0.47)
}

export enum PrimaryDevice {
  Orifice = "Orifice", // Orifice plate
  Venturi = "Venturi"  // Venturi tube
}

export interface PipePreset {
  name: string;
  nominalSize: string;
  schedule: string;
  innerDiameterMm: number;
}

export const PIPE_PRESETS: PipePreset[] = [
  { name: "2\" Sch 40", nominalSize: "2\"", schedule: "40", innerDiameterMm: 52.5 },
  { name: "2\" Sch 80", nominalSize: "2\"", schedule: "80", innerDiameterMm: 49.3 },
  { name: "3\" Sch 40", nominalSize: "3\"", schedule: "40", innerDiameterMm: 77.9 },
  { name: "3\" Sch 80", nominalSize: "3\"", schedule: "80", innerDiameterMm: 73.7 },
  { name: "4\" Sch 40", nominalSize: "4\"", schedule: "40", innerDiameterMm: 102.3 },
  { name: "4\" Sch 80", nominalSize: "4\"", schedule: "80", innerDiameterMm: 97.2 },
  { name: "6\" Sch 40", nominalSize: "6\"", schedule: "40", innerDiameterMm: 154.1 },
  { name: "6\" Sch 80", nominalSize: "6\"", schedule: "80", innerDiameterMm: 146.3 },
  { name: "8\" Sch 40", nominalSize: "8\"", schedule: "40", innerDiameterMm: 202.7 },
  { name: "8\" Sch 80", nominalSize: "8\"", schedule: "80", innerDiameterMm: 193.7 },
  { name: "10\" Sch 40", nominalSize: "10\"", schedule: "40", innerDiameterMm: 254.5 },
  { name: "10\" Sch 80", nominalSize: "10\"", schedule: "80", innerDiameterMm: 242.9 },
  { name: "12\" Sch 40", nominalSize: "12\"", schedule: "40", innerDiameterMm: 304.8 },
  { name: "12\" Sch 80", nominalSize: "12\"", schedule: "80", innerDiameterMm: 288.9 },
];

export interface CalculationInputs {
  primaryDevice: PrimaryDevice;
  fluidType: FluidType;
  tappingType: TappingType;
  pipeDiameterMm: number;     // D
  orificeDiameterMm: number;  // d
  upstreamPressureBarg: number; // P1
  differentialPressureMbar: number; // DP / Delta P
  temperatureC: number;       // T
  specificGravity: number;    // SG at Reference (pure water / air standard)
  dynamicViscosityCp: number; // Viscosity in cP (dynamic calculations can override or use this)
  isViscosityAuto: boolean;   // Auto-calculate viscosity based on temp
  wellDepthM: number;         // For wellbore simulation (m)
  reservoirPressureBarg: number; // For injection well calculation
}

export interface CalculationOutputs {
  betaRatio: number;          // Beta = d/D
  densityKgM3: number;        // Fluid Density under operating conditions (rho)
  viscosityPaS: number;       // Dynamic Viscosity (Pa.s)
  reynoldsNumberPipe: number; // Re_D
  reynoldsNumberOrifice: number; // Re_d
  dischargeCoefficientC: number; // C
  expansibilityFactorEpsilon: number; // Epsilon
  massFlowrateKgS: number;    // q_m in kg/s
  massFlowrateKgH: number;    // q_m in kg/h
  volumetricFlowrateM3H: number; // q_v operating in m3/h
  volumetricFlowrateBpd: number;  // q_v operating in Barrels Per Day (BPD)
  volumetricFlowrateLps: number;  // q_v operating in Liter/s
  permanentPressureLossMbar: number; // permanent Delta P loss (mbar)
  permanentPressureLossPct: number;  // loss percentage of DP
  hydraulicPowerLossKw: number;      // Pump hydraulic power wasted (kW)
  annualEnergyCostWastedIdr: number; // Annual pump electricity cost wasted (IDR/year)
  carbonFootprintKgCo2Year: number;  // Pump carbon footprint wasted (kg CO2e/year)
  velocityPipeMS: number;     // Velocity in main pipe (m/s)
  velocityOrificeMS: number;  // Velocity in orifice throat (m/s)
  converged: boolean;         // Convergence flag
  iterations: number;         // Iteration count
  warnings: string[];         // Compliance Warnings
  
  // Wellbore outputs
  hydrostaticPressureBarg: number;  // Hydrostatic Column head pressure
  bottomholePressureBarg: number;   // Expected pressure at reservoir depth
  isInjectable: boolean;            // Can inject without pumping under current HP?
  requiredPumpHeadBarg: number;     // Extra pressure needed at wellhead to match/exceed reservoir pressure
}
