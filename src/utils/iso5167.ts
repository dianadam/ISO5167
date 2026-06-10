import { 
  CalculationInputs, 
  CalculationOutputs, 
  FluidType, 
  TappingType, 
  PrimaryDevice 
} from "../types";

/**
 * Calculates dynamic viscosity in Pa.s as a function of temperature.
 */
export function calculateViscosity(fluid: FluidType, tempC: number, sg: number): number {
  const TK = tempC + 273.15;
  switch (fluid) {
    case FluidType.PureWater: {
      // Al-Shemmeri water viscosity equation
      const muWater = 2.414e-5 * Math.pow(10, 247.8 / (tempC + 273.15 - 140)); // Pa.s
      return Math.max(1e-4, muWater);
    }
    case FluidType.ProducedWater: {
      // Brine: viscosity increases with specific gravity (salinity)
      const muWater = 2.414e-5 * Math.pow(10, 247.8 / (tempC + 273.15 - 140));
      // Salinity multiplier based on SG (e.g., 1.15 brine has ~30% higher viscosity)
      const salinityFactor = 1.0 + 3.5 * (sg - 1.0);
      return Math.max(1e-4, muWater * salinityFactor);
    }
    case FluidType.CrudeOil: {
      // Typical crude oil behavior: highly temperature-dependent
      // Viscosity = Ref_Viscosity * exp(-b * (T - T_ref))
      const muOperatingCp = 25.0 * Math.exp(-0.038 * (tempC - 15.6));
      return Math.max(5e-4, muOperatingCp * 0.001); // convert cP to Pa.s
    }
    case FluidType.CarbonDioxide: {
      // CO2 Gas or Supercritical viscosity (fairly low, ~0.015-0.03 cP)
      return (1.4e-5 + 4.5e-8 * tempC) * 1.0; // Pa.s
    }
    case FluidType.NaturalGas: {
      // Natural gas viscosity (primarily methane)
      return (1.0e-5 + 2.5e-8 * tempC) * 1.0; // Pa.s
    }
    default:
      return 1e-3;
  }
}

/**
 * Calculates operational density in kg/m3.
 */
export function calculateDensity(
  fluid: FluidType, 
  tempC: number, 
  pressureBarg: number, 
  sg: number
): number {
  const pAbsBar = pressureBarg + 1.01325;
  const TK = tempC + 273.15;
  
  switch (fluid) {
    case FluidType.PureWater: {
      // Density of water under temperature
      const rhoWater = 1000 - 0.0178 * Math.pow(tempC - 4, 1.7);
      // Slight compressibility of water (approx 0.0045% per bar)
      const compressibility = 1.0 + 4.5e-5 * pressureBarg;
      return Math.max(800, rhoWater * compressibility);
    }
    case FluidType.ProducedWater: {
      // Brine base density corrected by temperature
      const rhoWater = 1000 - 0.0178 * Math.pow(tempC - 4, 1.7);
      const compressibility = 1.0 + 4.1e-5 * pressureBarg;
      return Math.max(800, rhoWater * sg * compressibility);
    }
    case FluidType.CrudeOil: {
      // Crude oil thermal expansion (approx 0.00068 per °C)
      const rhoRef = sg * 1000;
      const rhoThermal = rhoRef * (1.0 - 0.00068 * (tempC - 15.6));
      const compressibility = 1.0 + 7.0e-5 * pressureBarg;
      return Math.max(600, rhoThermal * compressibility);
    }
    case FluidType.CarbonDioxide: {
      // CO2 Molecular Weight = 44.01 g/mol
      // Critical properties: P_crit = 73.8 bar, T_crit = 304.15 K
      const pCrit = 73.8;
      const tCrit = 304.15;
      const pr = pAbsBar / pCrit;
      const tr = TK / tCrit;
      
      // Simplified Redlich-Kwong compressibility factor Z approximation
      let Z = 0.95;
      if (pr > 0.05) {
        Z = 1.0 - (0.427 / (Math.pow(tr, 2.5))) * (pr / (1.0 + pr)) + 0.08 * pr / tr;
        Z = Math.min(1.02, Math.max(0.18, Z)); // safeguard boundaries
      }
      const R = 8.3144; // J/(mol.K)
      const M = 44.01e-3; // kg/mol
      const rho = (pAbsBar * 1e5 * M) / (Z * R * TK);
      return Math.max(1, rho);
    }
    case FluidType.NaturalGas: {
      // Natural Gas (Relative density SG config, standard air = 28.96 g/mol)
      // Standard SG of natural gas is around 0.60 (Methane ≈ 16 g/mol)
      const gasM = sg * 28.964e-3; // kg/mol
      // Critical specs of methane: 46 bar, 190.5 K
      const pCrit = 46.0;
      const tCrit = 190.55;
      const pr = pAbsBar / pCrit;
      const tr = TK / tCrit;
      
      let Z = 0.98;
      if (pr > 0.05) {
        Z = 1.0 - 0.15 * pr / Math.max(0.6, tr - 0.4) + 0.02 * Math.pow(pr, 2) / tr;
        Z = Math.min(1.05, Math.max(0.3, Z));
      }
      const R = 8.3144;
      const rho = (pAbsBar * 1e5 * gasM) / (Z * R * TK);
      return Math.max(0.1, rho);
    }
    default:
      return 1000;
  }
}

/**
 * Calculates isentropic exponent (kappa = Cp/Cv) for expansibility
 */
export function getIsentropicExponent(fluid: FluidType): number {
  if (fluid === FluidType.CarbonDioxide) return 1.29;
  if (fluid === FluidType.NaturalGas) return 1.31;
  return 1.4; // generic dual atomic default
}

/**
 * Calculates the Reader-Harris/Gallagher (1998) Discharge Coefficient C
 * as specified in ISO 5167-2.
 */
export function calculateReaderHarrisGallagherC(
  D_m: number, 
  beta: number, 
  Re_D: number, 
  tapping: TappingType
): { C: number; warnings: string[] } {
  const warnings: string[] = [];
  
  // Guard for extreme/invalid Reynolds numbers in standard calculation
  const safeRe_D = Math.max(1e3, Re_D);
  
  // Tapping distance factors L1 & L'2
  let L1 = 0;
  let L2_prime = 0;
  
  if (tapping === TappingType.Flange) {
    L1 = 0.0254 / D_m;
    L2_prime = 0.0254 / D_m;
  } else if (tapping === TappingType.DD2) {
    L1 = 1.0;
    L2_prime = 0.47;
  } else {
    // Corner tappings
    L1 = 0.0;
    L2_prime = 0.0;
  }
  
  const A = Math.pow((19000 * beta) / safeRe_D, 0.8);
  const M2_prime = (2 * L2_prime) / (1 - beta);
  
  // Primary coefficients
  const term1 = 0.5961 + 0.0261 * Math.pow(beta, 2) - 0.216 * Math.pow(beta, 8);
  const term2 = 0.000521 * Math.pow((1e6 * beta) / safeRe_D, 0.7);
  const term3 = (0.0188 + 0.0063 * A) * Math.pow(beta, 3.5) * Math.pow(1e6 / safeRe_D, 0.3);
  
  // Tapping locations terms
  const tappingTerm1 = (0.043 + 0.080 * Math.exp(-10 * L1) - 0.123 * Math.exp(-7 * L1)) * 
                       (1 - 0.11 * A) * (Math.pow(beta, 4) / (1 - Math.pow(beta, 4)));
                       
  const tappingTerm2 = -0.031 * (M2_prime - 0.8 * Math.pow(M2_prime, 2)) * Math.pow(beta, 1.3);
  
  // For flange tappings on small pipes (D < 58.62 mm / 2.3 inch), an extra term is required
  let tappingTerm3 = 0.0;
  if (tapping === TappingType.Flange && D_m < 0.05862) {
    tappingTerm3 = 0.011 * (0.75 - beta) * (2.8 - 25.4 / (D_m * 1000));
  }
  
  const C = term1 + term2 + term3 + tappingTerm1 + tappingTerm2 + tappingTerm3;
  
  // Validation checks per ISO 5167-2
  if (D_m < 0.050 || D_m > 1.0) {
    warnings.push(`Pipe diameter D (${(D_m*1000).toFixed(1)} mm) is outside the ISO 5167-2 scope (50 mm <= D <= 1000 mm).`);
  }
  if (beta < 0.10 || beta > 0.75) {
    warnings.push(`Orifice ratio β (${beta.toFixed(3)}) is outside the ISO 5167-2 standard limits (0.10 <= β <= 0.75).`);
  }
  if (safeRe_D < 5000) {
    warnings.push(`Reynolds Number (${safeRe_D.toFixed(0)}) is too low for ISO 5167-2 Orifice plates (Re_D >= 5000 is required).`);
  }
  
  return { 
    C: Math.min(0.99, Math.max(0.55, C)), 
    warnings 
  };
}

/**
 * Calculates permanent pressure loss under ISO 5167
 */
export function calculatePressureLoss(
  device: PrimaryDevice, 
  beta: number, 
  C: number, 
  dP_mbar: number
): { lostMbar: number; pct: number } {
  if (device === PrimaryDevice.Venturi) {
    // Elegant Venturi recovery has much lower loss (ISO 5167-4)
    // permanent loss is highly dependent on divergent angle, typ 10-15%.
    // Standard ISO 5167 approximation:
    const pct = 1.1 * beta - 0.15; // standard short-divergent loss multiplier
    const lossFactor = Math.max(0.04, Math.min(0.25, pct));
    return {
      lostMbar: dP_mbar * lossFactor,
      pct: lossFactor * 100
    };
  } else {
    // Orifice plate has high permanent loss (ISO 5167-2)
    const beta4 = Math.pow(beta, 4);
    const C2 = Math.pow(C, 2);
    const numerator = Math.sqrt(1 - beta4 * (1 - C2)) - C * Math.pow(beta, 2);
    const denominator = Math.sqrt(1 - beta4 * (1 - C2)) + C * Math.pow(beta, 2);
    const ratio = Math.max(0.0, Math.min(0.99, numerator / denominator));
    return {
      lostMbar: dP_mbar * ratio,
      pct: ratio * 100
    };
  }
}

/**
 * Executes standard ISO 5167 iterative loop to find flowrate and parameters
 */
export function executeISO5167Calculation(inputs: CalculationInputs): CalculationOutputs {
  const warnings: string[] = [];
  
  // Geometrical conversions to standard metric (meters)
  const D_m = inputs.pipeDiameterMm / 1000;
  const d_m = inputs.orificeDiameterMm / 1000;
  const betaRatio = d_m / D_m;
  
  // Check geometry
  if (inputs.orificeDiameterMm >= inputs.pipeDiameterMm) {
    return createEmptyOutputs("Bore diameter cannot exceed or equal pipe diameter.", betaRatio);
  }
  
  // Calculate thermodynamic variables
  // Upstream operational density (rho1)
  const densityKgM3 = calculateDensity(
    inputs.fluidType, 
    inputs.temperatureC, 
    inputs.upstreamPressureBarg, 
    inputs.specificGravity
  );
  
  // Dynamic Viscosity (Pa.s)
  const viscosityPaS = inputs.isViscosityAuto 
    ? calculateViscosity(inputs.fluidType, inputs.temperatureC, inputs.specificGravity)
    : inputs.dynamicViscosityCp * 0.001;
    
  // Upstream Absolute Pressure
  const p1_abs = (inputs.upstreamPressureBarg + 1.01325) * 1e5; // Pa
  const dP_Pa = inputs.differentialPressureMbar * 100; // Pa
  
  // Downhole / pressure limits validation
  if (dP_Pa >= p1_abs) {
    warnings.push("Differential pressure exceeds or is equal to absolute inlet pressure.");
  }
  
  // Gas expansibility variable
  let expansibility = 1.0;
  const isCompressible = inputs.fluidType === FluidType.CarbonDioxide || inputs.fluidType === FluidType.NaturalGas;
  
  if (isCompressible) {
    const p2_abs = p1_abs - dP_Pa;
    const pRatio = p2_abs / p1_abs;
    const kappa = getIsentropicExponent(inputs.fluidType);
    
    if (pRatio < 0.75) {
      warnings.push(`Pressure Ratio (p2/p1 = ${pRatio.toFixed(3)}) is below the recommended 0.75 ISO limit for high-accuracy gas calculations.`);
    }
    
    if (inputs.primaryDevice === PrimaryDevice.Orifice) {
      // Orifice Compressibility factor (ISO 5167-2)
      const termE = 1.0 - (0.351 + 0.256 * Math.pow(betaRatio, 4) + 0.93 * Math.pow(betaRatio, 8)) * 
                     (1.0 - Math.pow(pRatio, 1 / kappa));
      expansibility = Math.max(0.5, termE);
    } else {
      // Venturi Expansibility (ISO 5167-4)
      const beta4 = Math.pow(betaRatio, 4);
      const pr_kappa = Math.pow(pRatio, 2 / kappa);
      const expTermNumerator = (kappa * Math.pow(pRatio, 2 / kappa)) / (kappa - 1);
      const expTermDenominator = (1 - beta4) / (1 - beta4 * pr_kappa);
      const thermodynamicRatio = (1 - Math.pow(pRatio, (kappa - 1) / kappa)) / (1 - pRatio);
      
      const epsilonVal = Math.sqrt(Math.max(0.01, expTermNumerator * expTermDenominator * thermodynamicRatio));
      expansibility = Math.min(1.0, Math.max(0.4, epsilonVal));
    }
  }
  
  // Convergence Loop for C & Reynolds Number
  let converged = false;
  let iterations = 0;
  const maxIterations = 150;
  
  let C = inputs.primaryDevice === PrimaryDevice.Venturi ? 0.995 : 0.60;
  let massFlowrateKgS = 0;
  let reynoldsNumberPipe = 0;
  
  // Velocity of Approach factor
  const E = 1 / Math.sqrt(1 - Math.pow(betaRatio, 4));
  const areaOrifice = (Math.PI / 4) * Math.pow(d_m, 2);
  
  while (!converged && iterations < maxIterations) {
    iterations++;
    
    // Mass flow formula
    // q_m = C * E * epsilon * A * sqrt(2 * dP * rho)
    massFlowrateKgS = C * E * expansibility * areaOrifice * Math.sqrt(2 * dP_Pa * densityKgM3);
    
    // Calculate pipe Reynolds Number
    // Re_D = (4 * q_m) / (pi * D * mu)
    reynoldsNumberPipe = (4 * massFlowrateKgS) / (Math.PI * D_m * viscosityPaS);
    
    let C_new = C;
    if (inputs.primaryDevice === PrimaryDevice.Venturi) {
      // Venturi tubes have a practically constant C across standard operational Reynolds numbers
      // ISO 5167-4 standard specifies C = 0.995 for machined Convergent, independent of Reynolds within high boundary limit
      C_new = 0.995;
      converged = true;
    } else {
      // Orifice RHG Equation
      const rhgResult = calculateReaderHarrisGallagherC(D_m, betaRatio, reynoldsNumberPipe, inputs.tappingType);
      C_new = rhgResult.C;
      
      // Check absolute change
      if (Math.abs(C_new - C) < 1e-7) {
        converged = true;
      }
    }
    C = C_new;
  }
  
  // Fetch warnings from final RHG assessment
  if (inputs.primaryDevice === PrimaryDevice.Orifice) {
    const finalRHG = calculateReaderHarrisGallagherC(D_m, betaRatio, reynoldsNumberPipe, inputs.tappingType);
    if (finalRHG.warnings.length > 0) {
      warnings.push(...finalRHG.warnings);
    }
  } else {
    // Venturi validations under ISO 5167-4
    if (D_m < 0.05 || D_m > 0.25) {
      warnings.push(`Pipe diameter D (${inputs.pipeDiameterMm.toFixed(1)} mm) is outside standard Venturi scope (50 mm <= D <= 250 mm for machined convergent).`);
    }
    if (betaRatio < 0.3 || betaRatio > 0.75) {
      warnings.push(`Venturi ratio β (${betaRatio.toFixed(3)}) is outside ISO 5167-4 machined limits (0.3 <= β <= 0.75).`);
    }
    if (reynoldsNumberPipe < 200000) {
      warnings.push(`Reynolds Number (${reynoldsNumberPipe.toFixed(0)}) is below ISO 5167-4 classic Venturi minimum limit (Re_D >= 200,000 required).`);
    }
  }
  
  // Pipeline flow velocities
  // q_v = q_m / rho
  const volumetricFlowrateM3S = massFlowrateKgS / densityKgM3;
  const areaPipe = (Math.PI / 4) * Math.pow(D_m, 2);
  const velocityPipeMS = volumetricFlowrateM3S / areaPipe;
  const velocityOrificeMS = volumetricFlowrateM3S / areaOrifice;
  
  if (!isCompressible && velocityPipeMS > 4.0) {
    warnings.push(`High pipeline fluid velocity (${velocityPipeMS.toFixed(2)} m/s). Recommended maximum is 3.0 m/s to prevent erosion and high noise.`);
  }
  if (!isCompressible && velocityOrificeMS > 15.0) {
    warnings.push(`Excessive Orifice throat velocity (${velocityOrificeMS.toFixed(2)} m/s). Risk of cavitation, throat scoring, and mechanical deformation.`);
  }
  
  // Volumetric flows scaling
  const volumetricFlowrateM3H = volumetricFlowrateM3S * 3600;
  const volumetricFlowrateLps = volumetricFlowrateM3S * 1000;
  // Convert standard Oil/Water barrels per day (BPD)
  // 1 m3 = 6.28981 barrels
  const volumetricFlowrateBpd = volumetricFlowrateM3H * 24 * 6.289811;
  const massFlowrateKgH = massFlowrateKgS * 3600;
  
  // Permanent Pressure Loss computations
  const pLoss = calculatePressureLoss(inputs.primaryDevice, betaRatio, C, inputs.differentialPressureMbar);
  
  // Power loss & Costs computation
  // Hydraulic Power = q_v * DP_loss
  // pump efficiency 75%
  const pumpEff = 0.75;
  const hydraulicPowerLossKw = (volumetricFlowrateM3S * (pLoss.lostMbar * 100)) / (1000 * pumpEff);
  
  // Annual electricity IDR waste calculation (1300 IDR / kWh, 8760 working hours)
  const tariffIdr = 1300;
  const annualEnergyCostWastedIdr = hydraulicPowerLossKw * 8760 * tariffIdr;
  
  // Carbon intensity waste
  // 0.87 kg CO2 / kWh
  const carbonFootprintKgCo2Year = hydraulicPowerLossKw * 8760 * 0.87;
  
  // Orifice Reynolds Number
  const reynoldsNumberOrifice = reynoldsNumberPipe / betaRatio;
  
  // --- Downhole injection calculations for Disposal Well ---
  // Hydrostatic pressure column model (P_hyd = rho * g * depth / 10^5 barg)
  // Approximate average temperature correction down to well depth (temperatures often rise in deep wellbores, but let's take operating conditions with slight thermal expansion)
  const averageDownholeDensity = densityKgM3 * 0.99; // roughly corrected for hydrothermal gradient
  const hydrostaticPressureBarg = (averageDownholeDensity * 9.81 * inputs.wellDepthM) / 100000;
  
  // Pressure loss due to friction inside 3.5" (0.0889 m) well tubing
  // Darcy-Weisbach flow
  const tubingDm = 0.0889; // 3.5 inches
  const areaTubing = (Math.PI / 4) * Math.pow(tubingDm, 2);
  const velocityTubingMS = volumetricFlowrateM3S / areaTubing;
  const reynoldsTubing = (densityKgM3 * velocityTubingMS * tubingDm) / viscosityPaS;
  
  // Frictional loss factor (Darcy friction f via Swamee-Jain equivalent)
  // relative roughness epsilon_r = 0.045mm (commercial steel) / 88.9mm = 0.0005
  let f_factor = 0.02; // seed
  if (reynoldsTubing > 4000) {
    f_factor = 0.25 / Math.pow(Math.log10(0.0005 / 3.7 + 5.74 / Math.pow(reynoldsTubing, 0.9)), 2);
  } else if (reynoldsTubing > 100) {
    f_factor = 64 / reynoldsTubing;
  }
  
  const pFrictionPa = f_factor * (inputs.wellDepthM / tubingDm) * (densityKgM3 * Math.pow(velocityTubingMS, 2) / 2);
  const frictionLossBarg = pFrictionPa / 100000;
  
  // Downstream wellhead pressure from DP instrument
  const downstreamWellheadPressureBarg = Math.max(0, inputs.upstreamPressureBarg - (inputs.differentialPressureMbar / 1000));
  
  // Bottomhole injection pressure
  const bottomholePressureBarg = downstreamWellheadPressureBarg + hydrostaticPressureBarg - frictionLossBarg;
  
  // Injectable test: does bottomhole pressure match or exceed reservoir block pressure?
  const isInjectable = bottomholePressureBarg >= inputs.reservoirPressureBarg;
  const requiredPumpHeadBarg = isInjectable ? 0 : (inputs.reservoirPressureBarg - bottomholePressureBarg);
  
  return {
    betaRatio,
    densityKgM3,
    viscosityPaS,
    reynoldsNumberPipe,
    reynoldsNumberOrifice,
    dischargeCoefficientC: C,
    expansibilityFactorEpsilon: expansibility,
    massFlowrateKgS,
    massFlowrateKgH,
    volumetricFlowrateM3H,
    volumetricFlowrateBpd,
    volumetricFlowrateLps,
    permanentPressureLossMbar: pLoss.lostMbar,
    permanentPressureLossPct: pLoss.pct,
    hydraulicPowerLossKw,
    annualEnergyCostWastedIdr,
    carbonFootprintKgCo2Year,
    velocityPipeMS,
    velocityOrificeMS,
    converged,
    iterations,
    warnings,
    hydrostaticPressureBarg,
    bottomholePressureBarg,
    isInjectable,
    requiredPumpHeadBarg
  };
}

/**
 * Creates empty fallback structure for calculations on failures or invalid geometries
 */
function createEmptyOutputs(warning: string, beta: number): CalculationOutputs {
  return {
    betaRatio: beta || 0,
    densityKgM3: 0,
    viscosityPaS: 0,
    reynoldsNumberPipe: 0,
    reynoldsNumberOrifice: 0,
    dischargeCoefficientC: 0,
    expansibilityFactorEpsilon: 0,
    massFlowrateKgS: 0,
    massFlowrateKgH: 0,
    volumetricFlowrateM3H: 0,
    volumetricFlowrateBpd: 0,
    volumetricFlowrateLps: 0,
    permanentPressureLossMbar: 0,
    permanentPressureLossPct: 0,
    hydraulicPowerLossKw: 0,
    annualEnergyCostWastedIdr: 0,
    carbonFootprintKgCo2Year: 0,
    velocityPipeMS: 0,
    velocityOrificeMS: 0,
    converged: false,
    iterations: 0,
    warnings: [warning],
    hydrostaticPressureBarg: 0,
    bottomholePressureBarg: 0,
    isInjectable: false,
    requiredPumpHeadBarg: 0
  };
}
