import type { Stock, Scion, GraftingMethod, GraftingMethodInfo, CutPlan, AlignmentResult, BindingSimulation } from '@/types/grafting';

export const GRAFTING_METHODS: GraftingMethodInfo[] = [
  {
    id: 'cleft',
    name: '劈接',
    description: '适用于砧木较粗、接穗较细的情况，直径差2-5mm',
    diameterDiffRange: [2, 5],
    survivalRateBase: 85,
    difficulty: 'medium'
  },
  {
    id: 'whip',
    name: '舌接',
    description: '适用于砧穗粗细相近的情况，直径差0-1mm',
    diameterDiffRange: [0, 1],
    survivalRateBase: 92,
    difficulty: 'hard'
  },
  {
    id: 'side',
    name: '腹接',
    description: '适用于砧木稍粗、接穗稍细的情况，直径差1-3mm',
    diameterDiffRange: [1, 3],
    survivalRateBase: 88,
    difficulty: 'medium'
  },
  {
    id: 'bark',
    name: '皮接',
    description: '适用于砧木粗壮、树皮易剥离的情况，直径差>5mm',
    diameterDiffRange: [5, 20],
    survivalRateBase: 80,
    difficulty: 'easy'
  },
  {
    id: 'splice',
    name: '切接',
    description: '适用于中小砧木，直径差1-2mm',
    diameterDiffRange: [1, 2],
    survivalRateBase: 86,
    difficulty: 'medium'
  }
];

export const recommendGraftingMethod = (
  stockDiameter: number,
  scionDiameter: number
): GraftingMethodInfo => {
  const diameterDiff = Math.abs(stockDiameter - scionDiameter);
  
  let bestMatch = GRAFTING_METHODS[0];
  let bestScore = Infinity;
  
  for (const method of GRAFTING_METHODS) {
    const [minDiff, maxDiff] = method.diameterDiffRange;
    if (diameterDiff >= minDiff && diameterDiff <= maxDiff) {
      const midPoint = (minDiff + maxDiff) / 2;
      const score = Math.abs(diameterDiff - midPoint);
      if (score < bestScore) {
        bestScore = score;
        bestMatch = method;
      }
    }
  }
  
  console.log('[GraftingCalc] 推荐嫁接方式:', {
    stockDiameter,
    scionDiameter,
    diameterDiff,
    recommended: bestMatch.name
  });
  
  return bestMatch;
};

export const calculateCutAngle = (
  method: GraftingMethod,
  stockDiameter: number,
  scionDiameter: number
): { stockAngle: number; scionAngle: number } => {
  const diameterRatio = scionDiameter / stockDiameter;
  let stockAngle: number;
  let scionAngle: number;
  
  switch (method) {
    case 'whip':
      stockAngle = 15 + (1 - diameterRatio) * 10;
      scionAngle = stockAngle;
      break;
    case 'cleft':
      stockAngle = 25 + (1 - diameterRatio) * 15;
      scionAngle = stockAngle - 3;
      break;
    case 'side':
      stockAngle = 30 + (1 - diameterRatio) * 10;
      scionAngle = stockAngle - 5;
      break;
    case 'bark':
      stockAngle = 45;
      scionAngle = 30;
      break;
    case 'splice':
    default:
      stockAngle = 20 + (1 - diameterRatio) * 8;
      scionAngle = stockAngle - 2;
  }
  
  return {
    stockAngle: Math.round(stockAngle * 10) / 10,
    scionAngle: Math.round(scionAngle * 10) / 10
  };
};

export const calculateCutLength = (
  diameter: number,
  angle: number
): number => {
  const angleRad = (angle * Math.PI) / 180;
  return Math.round((diameter / Math.sin(angleRad)) * 10) / 10;
};

export const calculateCambiumContact = (
  stockDiameter: number,
  scionDiameter: number,
  stockAngle: number,
  scionAngle: number,
  stockCambiumThickness: number,
  scionCambiumThickness: number
): { contactLength: number; contactArea: number } => {
  const stockCutLength = calculateCutLength(stockDiameter, stockAngle);
  const scionCutLength = calculateCutLength(scionDiameter, scionAngle);
  
  const effectiveContactLength = Math.min(stockCutLength, scionCutLength) * 0.85;
  
  const avgCambiumThickness = (stockCambiumThickness + scionCambiumThickness) / 2;
  const contactArea = effectiveContactLength * avgCambiumThickness * 2;
  
  return {
    contactLength: Math.round(effectiveContactLength * 10) / 10,
    contactArea: Math.round(contactArea * 10) / 10
  };
};

export const calculatePithOffset = (
  diameter: number,
  pithDiameter: number,
  angle: number
): number => {
  const pithRadius = pithDiameter / 2;
  const angleRad = (angle * Math.PI) / 180;
  const offset = pithRadius * Math.tan(angleRad / 2) * 0.8;
  return Math.round(offset * 10) / 10;
};

export const generateCutPlan = (
  stock: Stock,
  scion: Scion
): CutPlan => {
  const methodInfo = recommendGraftingMethod(stock.diameter, scion.diameter);
  const { stockAngle, scionAngle } = calculateCutAngle(
    methodInfo.id,
    stock.diameter,
    scion.diameter
  );
  
  const stockCutLength = calculateCutLength(stock.diameter, stockAngle);
  const scionCutLength = calculateCutLength(scion.diameter, scionAngle);
  
  const { contactLength, contactArea } = calculateCambiumContact(
    stock.diameter,
    scion.diameter,
    stockAngle,
    scionAngle,
    stock.cambiumThickness,
    scion.cambiumThickness
  );
  
  const avoidPithOffset = calculatePithOffset(scion.diameter, scion.pithDiameter, scionAngle);
  
  const plan: CutPlan = {
    method: methodInfo.id,
    methodInfo,
    stockCutAngle: stockAngle,
    scionCutAngle: scionAngle,
    stockCutLength,
    scionCutLength,
    cambiumContactLength: contactLength,
    cambiumContactArea: contactArea,
    avoidPithOffset,
    budProtection: scion.budOrientation !== 'up',
    bindingTension: 'normal',
    bindingPressure: 25
  };
  
  console.log('[GraftingCalc] 生成切口方案:', plan);
  
  return plan;
};

export const calculateAlignmentResult = (
  cutPlan: CutPlan,
  stock: Stock,
  scion: Stock,
  affinityScore: number
): AlignmentResult => {
  const { contactArea } = cutPlan;
  const stockCambiumArea = Math.PI * (
    Math.pow(stock.diameter / 2, 2) - 
    Math.pow((stock.diameter - stock.cambiumThickness * 2) / 2, 2)
  );
  const scionCambiumArea = Math.PI * (
    Math.pow(scion.diameter / 2, 2) - 
    Math.pow((scion.diameter - scion.cambiumThickness * 2) / 2, 2)
  );
  
  const minCambiumArea = Math.min(stockCambiumArea, scionCambiumArea);
  const contactAreaRatio = (contactArea / minCambiumArea) * 100;
  
  const minRequiredArea = minCambiumArea * 0.25;
  const meetsRequirement = contactArea >= minRequiredArea;
  
  const baseProbability = cutPlan.methodInfo.survivalRateBase;
  const areaBonus = Math.min((contactAreaRatio - 25) * 0.5, 10);
  const affinityBonus = (affinityScore - 70) * 0.2;
  const methodBonus = cutPlan.method === 'whip' ? 3 : cutPlan.method === 'side' ? 1 : 0;
  
  let survivalProbability = baseProbability + areaBonus + affinityBonus + methodBonus;
  survivalProbability = Math.max(30, Math.min(98, survivalProbability));
  survivalProbability = Math.round(survivalProbability * 10) / 10;
  
  let confidenceLevel: 'high' | 'medium' | 'low';
  if (survivalProbability >= 85) {
    confidenceLevel = 'high';
  } else if (survivalProbability >= 70) {
    confidenceLevel = 'medium';
  } else {
    confidenceLevel = 'low';
  }
  
  const diameterDiff = Math.abs(stock.diameter - scion.diameter);
  const misalignment = diameterDiff * 0.3;
  const cambiumOverlap = Math.max(0, 100 - misalignment * 10);
  
  const result: AlignmentResult = {
    contactArea: Math.round(contactArea * 10) / 10,
    contactAreaRatio: Math.round(contactAreaRatio * 10) / 10,
    minRequiredArea: Math.round(minRequiredArea * 10) / 10,
    meetsRequirement,
    survivalProbability,
    confidenceLevel,
    cambiumOverlap: Math.round(cambiumOverlap),
    misalignment: Math.round(misalignment * 10) / 10,
    affinityScore,
    affinityWarning: affinityScore < 60,
    affinityWarningMsg: affinityScore < 60 ? '砧穗亲和力较低，建议更换砧木或接穗品种' : undefined
  };
  
  console.log('[GraftingCalc] 对位评估结果:', result);
  
  return result;
};

export const simulateBinding = (
  tension: 'loose' | 'normal' | 'tight',
  stockDiameter: number,
  scionDiameter: number
): BindingSimulation => {
  const avgDiameter = (stockDiameter + scionDiameter) / 2;
  let pressureKpa: number;
  let tensionLevel: string;
  
  switch (tension) {
    case 'loose':
      pressureKpa = 15;
      tensionLevel = '松绑';
      break;
    case 'tight':
      pressureKpa = 40;
      tensionLevel = '紧绑';
      break;
    case 'normal':
    default:
      pressureKpa = 25;
      tensionLevel = '适中';
  }
  
  const optimalPressure = 20 + avgDiameter * 2;
  const pressureDiff = Math.abs(pressureKpa - optimalPressure);
  
  const baseCallusRate = 85;
  const callusGrowthRate = baseCallusRate - pressureDiff * 1.5 + (tension === 'normal' ? 5 : 0);
  
  const xylemConnection = Math.max(50, 90 - pressureDiff * 1.2);
  const phloemConnection = Math.max(55, 92 - pressureDiff * 1.0);
  
  let riskLevel: 'low' | 'medium' | 'high';
  let recommendation: string;
  
  if (pressureDiff < 5) {
    riskLevel = 'low';
    recommendation = '绑缚压力适中，愈伤组织生成良好';
  } else if (pressureDiff < 10) {
    riskLevel = 'medium';
    recommendation = tension === 'tight' 
      ? '绑缚偏紧，注意观察，防止韧皮部坏死'
      : '绑缚偏松，注意砧穗是否移位';
  } else {
    riskLevel = 'high';
    recommendation = tension === 'tight'
      ? '绑缚过紧，严重影响养分运输，建议重新绑缚'
      : '绑缚过松，砧穗无法紧密贴合，建议重新绑缚';
  }
  
  return {
    tensionLevel,
    pressureKpa,
    callusGrowthRate: Math.max(40, Math.min(98, Math.round(callusGrowthRate))),
    xylemConnection: Math.round(xylemConnection),
    phloemConnection: Math.round(phloemConnection),
    riskLevel,
    recommendation
  };
};

export const getMinCambiumArea = (diameter: number, cambiumThickness: number): number => {
  const outerRadius = diameter / 2;
  const innerRadius = outerRadius - cambiumThickness;
  return Math.PI * (outerRadius * outerRadius - innerRadius * innerRadius) * 0.25;
};

export const getStatusText = (status: string): string => {
  const map: Record<string, string> = {
    grafted: '已嫁接',
    healing: '愈合中',
    survived: '已成活',
    dead: '已死亡'
  };
  return map[status] || status;
};
