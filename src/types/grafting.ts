export interface Stock {
  id: string;
  diameter: number;
  variety: string;
  varietyId: string;
  collectTime: string;
  age: number;
  pithDiameter: number;
  cambiumThickness: number;
  notes?: string;
}

export interface Scion {
  id: string;
  diameter: number;
  variety: string;
  varietyId: string;
  collectTime: string;
  budCount: number;
  budOrientation: 'up' | 'left' | 'right';
  pithDiameter: number;
  cambiumThickness: number;
  notes?: string;
}

export type GraftingMethod = 'cleft' | 'whip' | 'side' | 'bark' | 'splice';

export interface GraftingMethodInfo {
  id: GraftingMethod;
  name: string;
  description: string;
  diameterDiffRange: [number, number];
  survivalRateBase: number;
  difficulty: 'easy' | 'medium' | 'hard';
}

export interface CutPlan {
  method: GraftingMethod;
  methodInfo: GraftingMethodInfo;
  stockCutAngle: number;
  scionCutAngle: number;
  stockCutLength: number;
  scionCutLength: number;
  cambiumContactLength: number;
  cambiumContactArea: number;
  avoidPithOffset: number;
  budProtection: boolean;
  bindingTension: 'loose' | 'normal' | 'tight';
  bindingPressure: number;
}

export interface AlignmentResult {
  contactArea: number;
  contactAreaRatio: number;
  minRequiredArea: number;
  meetsRequirement: boolean;
  survivalProbability: number;
  confidenceLevel: 'high' | 'medium' | 'low';
  cambiumOverlap: number;
  misalignment: number;
  affinityScore: number;
  affinityWarning: boolean;
  affinityWarningMsg?: string;
}

export interface BindingSimulation {
  tensionLevel: string;
  pressureKpa: number;
  callusGrowthRate: number;
  xylemConnection: number;
  phloemConnection: number;
  riskLevel: 'low' | 'medium' | 'high';
  recommendation: string;
}

export interface PhenologyWindow {
  region: string;
  bestStartDate: string;
  bestEndDate: string;
  currentPhase: string;
  daysRemaining: number;
  temperatureRange: [number, number];
  humidityRange: [number, number];
  tips: string[];
}

export interface GraftingRecord {
  id: string;
  stock: Stock;
  scion: Scion;
  cutPlan: CutPlan;
  alignmentResult: AlignmentResult;
  graftingDate: string;
  operator: string;
  nursery: string;
  healingProgress: number;
  status: 'grafted' | 'healing' | 'survived' | 'dead';
  checkRecords: HealingCheck[];
  finalSurvival?: boolean;
  survivalDays?: number;
}

export interface HealingCheck {
  id: string;
  date: string;
  callusFormation: number;
  budCondition: 'good' | 'normal' | 'bad';
  leafCount: number;
  shootLength: number;
  notes?: string;
}

export interface ExperienceItem {
  id: string;
  stockVariety: string;
  stockVarietyId: string;
  scionVariety: string;
  scionVarietyId: string;
  method: GraftingMethod;
  methodName: string;
  avgSurvivalRate: number;
  sampleCount: number;
  avgHealingDays: number;
  bestSeason: string;
  bestStockDiameterRange: [number, number];
  bestScionDiameterRange: [number, number];
  optimalCutAngle: number;
  bindingRecommendation: string;
  keyPoints: string[];
  affinityLevel: 'excellent' | 'good' | 'fair' | 'poor';
}

export interface VarietyInfo {
  id: string;
  name: string;
  type: 'stock' | 'scion' | 'both';
  family: string;
  genus: string;
  suitableRegions: string[];
  growthRate: 'slow' | 'medium' | 'fast';
  pithRatio: number;
  cambiumActivity: 'low' | 'medium' | 'high';
}

export interface AffinityPair {
  stockVarietyId: string;
  scionVarietyId: string;
  affinityLevel: 'excellent' | 'good' | 'fair' | 'poor';
  compatibilityScore: number;
  commonIssues?: string[];
  recommendations?: string[];
}

export interface GraftingStoreState {
  currentStock: Stock | null;
  currentScion: Scion | null;
  currentCutPlan: CutPlan | null;
  currentAlignment: AlignmentResult | null;
  records: GraftingRecord[];
  experienceBase: ExperienceItem[];
  varieties: VarietyInfo[];
  affinityTable: AffinityPair[];
  setCurrentStock: (stock: Stock | null) => void;
  setCurrentScion: (scion: Scion | null) => void;
  setCurrentCutPlan: (plan: CutPlan | null) => void;
  setCurrentAlignment: (result: AlignmentResult | null) => void;
  addRecord: (record: GraftingRecord) => void;
  updateRecord: (id: string, updates: Partial<GraftingRecord>) => void;
  addExperience: (item: ExperienceItem) => void;
  clearCurrent: () => void;
}
