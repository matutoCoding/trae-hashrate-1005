import type { AffinityPair, VarietyInfo, ExperienceItem } from '@/types/grafting';

export const VARIETIES: VarietyInfo[] = [
  {
    id: 'v001',
    name: '山丁子',
    type: 'stock',
    family: '蔷薇科',
    genus: '苹果属',
    suitableRegions: ['华北地区', '东北地区', '西北地区'],
    growthRate: 'medium',
    pithRatio: 0.3,
    cambiumActivity: 'high'
  },
  {
    id: 'v002',
    name: '海棠',
    type: 'stock',
    family: '蔷薇科',
    genus: '苹果属',
    suitableRegions: ['华东地区', '华北地区', '西南地区'],
    growthRate: 'fast',
    pithRatio: 0.25,
    cambiumActivity: 'high'
  },
  {
    id: 'v003',
    name: 'M26矮化砧',
    type: 'stock',
    family: '蔷薇科',
    genus: '苹果属',
    suitableRegions: ['华北地区', '华东地区', '西北地区'],
    growthRate: 'slow',
    pithRatio: 0.28,
    cambiumActivity: 'medium'
  },
  {
    id: 'v004',
    name: '红富士',
    type: 'scion',
    family: '蔷薇科',
    genus: '苹果属',
    suitableRegions: ['华北地区', '西北地区', '东北地区'],
    growthRate: 'medium',
    pithRatio: 0.32,
    cambiumActivity: 'high'
  },
  {
    id: 'v005',
    name: '嘎啦',
    type: 'scion',
    family: '蔷薇科',
    genus: '苹果属',
    suitableRegions: ['华北地区', '华东地区', '西南地区'],
    growthRate: 'fast',
    pithRatio: 0.3,
    cambiumActivity: 'high'
  },
  {
    id: 'v006',
    name: '糖心苹果',
    type: 'scion',
    family: '蔷薇科',
    genus: '苹果属',
    suitableRegions: ['西南地区', '西北地区'],
    growthRate: 'medium',
    pithRatio: 0.33,
    cambiumActivity: 'medium'
  },
  {
    id: 'v007',
    name: '山桃',
    type: 'stock',
    family: '蔷薇科',
    genus: '桃属',
    suitableRegions: ['华北地区', '西北地区', '东北地区'],
    growthRate: 'fast',
    pithRatio: 0.35,
    cambiumActivity: 'high'
  },
  {
    id: 'v008',
    name: '毛桃',
    type: 'stock',
    family: '蔷薇科',
    genus: '桃属',
    suitableRegions: ['华东地区', '华南地区', '西南地区'],
    growthRate: 'fast',
    pithRatio: 0.32,
    cambiumActivity: 'high'
  },
  {
    id: 'v009',
    name: '水蜜桃',
    type: 'scion',
    family: '蔷薇科',
    genus: '桃属',
    suitableRegions: ['华东地区', '华北地区', '西南地区'],
    growthRate: 'fast',
    pithRatio: 0.35,
    cambiumActivity: 'high'
  },
  {
    id: 'v010',
    name: '油桃',
    type: 'scion',
    family: '蔷薇科',
    genus: '桃属',
    suitableRegions: ['华北地区', '西北地区', '东北地区'],
    growthRate: 'medium',
    pithRatio: 0.3,
    cambiumActivity: 'medium'
  },
  {
    id: 'v011',
    name: '枳壳',
    type: 'stock',
    family: '芸香科',
    genus: '柑橘属',
    suitableRegions: ['华南地区', '华东地区', '西南地区'],
    growthRate: 'slow',
    pithRatio: 0.25,
    cambiumActivity: 'medium'
  },
  {
    id: 'v012',
    name: '红橘',
    type: 'stock',
    family: '芸香科',
    genus: '柑橘属',
    suitableRegions: ['华南地区', '西南地区'],
    growthRate: 'medium',
    pithRatio: 0.28,
    cambiumActivity: 'high'
  },
  {
    id: 'v013',
    name: '砂糖橘',
    type: 'scion',
    family: '芸香科',
    genus: '柑橘属',
    suitableRegions: ['华南地区', '西南地区'],
    growthRate: 'medium',
    pithRatio: 0.3,
    cambiumActivity: 'high'
  },
  {
    id: 'v014',
    name: '沃柑',
    type: 'scion',
    family: '芸香科',
    genus: '柑橘属',
    suitableRegions: ['华南地区', '西南地区'],
    growthRate: 'fast',
    pithRatio: 0.32,
    cambiumActivity: 'high'
  },
  {
    id: 'v015',
    name: '君迁子',
    type: 'stock',
    family: '柿科',
    genus: '柿属',
    suitableRegions: ['华北地区', '西北地区', '东北地区'],
    growthRate: 'medium',
    pithRatio: 0.4,
    cambiumActivity: 'medium'
  },
  {
    id: 'v016',
    name: '甜柿',
    type: 'scion',
    family: '柿科',
    genus: '柿属',
    suitableRegions: ['华北地区', '华东地区', '西南地区'],
    growthRate: 'medium',
    pithRatio: 0.38,
    cambiumActivity: 'medium'
  }
];

export const AFFINITY_TABLE: AffinityPair[] = [
  { stockVarietyId: 'v001', scionVarietyId: 'v004', affinityLevel: 'excellent', compatibilityScore: 95 },
  { stockVarietyId: 'v001', scionVarietyId: 'v005', affinityLevel: 'good', compatibilityScore: 85 },
  { stockVarietyId: 'v001', scionVarietyId: 'v006', affinityLevel: 'good', compatibilityScore: 82 },
  { stockVarietyId: 'v002', scionVarietyId: 'v004', affinityLevel: 'excellent', compatibilityScore: 93 },
  { stockVarietyId: 'v002', scionVarietyId: 'v005', affinityLevel: 'excellent', compatibilityScore: 90 },
  { stockVarietyId: 'v002', scionVarietyId: 'v006', affinityLevel: 'good', compatibilityScore: 80 },
  { stockVarietyId: 'v003', scionVarietyId: 'v004', affinityLevel: 'good', compatibilityScore: 78, commonIssues: ['矮化过度可能影响长势'], recommendations: ['注意水肥管理'] },
  { stockVarietyId: 'v003', scionVarietyId: 'v005', affinityLevel: 'fair', compatibilityScore: 68, commonIssues: ['亲和力一般'], recommendations: ['建议使用舌接法提高成活率'] },
  { stockVarietyId: 'v007', scionVarietyId: 'v009', affinityLevel: 'excellent', compatibilityScore: 94 },
  { stockVarietyId: 'v007', scionVarietyId: 'v010', affinityLevel: 'good', compatibilityScore: 86 },
  { stockVarietyId: 'v008', scionVarietyId: 'v009', affinityLevel: 'excellent', compatibilityScore: 92 },
  { stockVarietyId: 'v008', scionVarietyId: 'v010', affinityLevel: 'excellent', compatibilityScore: 90 },
  { stockVarietyId: 'v011', scionVarietyId: 'v013', affinityLevel: 'good', compatibilityScore: 80, commonIssues: ['前期生长较慢'], recommendations: ['增施有机肥'] },
  { stockVarietyId: 'v011', scionVarietyId: 'v014', affinityLevel: 'fair', compatibilityScore: 65, commonIssues: ['亲和力较差'], recommendations: ['建议换用红橘砧'] },
  { stockVarietyId: 'v012', scionVarietyId: 'v013', affinityLevel: 'excellent', compatibilityScore: 92 },
  { stockVarietyId: 'v012', scionVarietyId: 'v014', affinityLevel: 'good', compatibilityScore: 84 },
  { stockVarietyId: 'v015', scionVarietyId: 'v016', affinityLevel: 'excellent', compatibilityScore: 93 },
  { stockVarietyId: 'v001', scionVarietyId: 'v009', affinityLevel: 'poor', compatibilityScore: 35, commonIssues: ['跨属嫁接亲和力极低'], recommendations: ['严禁使用该组合，建议更换同属砧木'] },
  { stockVarietyId: 'v007', scionVarietyId: 'v004', affinityLevel: 'poor', compatibilityScore: 30, commonIssues: ['跨属嫁接无法成活'], recommendations: ['请选择苹果属砧木'] },
];

export const checkAffinity = (
  stockVarietyId: string,
  scionVarietyId: string
): { score: number; level: string; warning: boolean; message?: string; issues?: string[]; recommendations?: string[] } => {
  const pair = AFFINITY_TABLE.find(
    p => p.stockVarietyId === stockVarietyId && p.scionVarietyId === scionVarietyId
  );
  
  if (pair) {
    const warning = pair.affinityLevel === 'poor' || pair.affinityLevel === 'fair';
    let message: string | undefined;
    
    if (pair.affinityLevel === 'poor') {
      message = '⚠️ 亲和力极差，不建议使用该组合';
    } else if (pair.affinityLevel === 'fair') {
      message = '⚠️ 亲和力一般，建议谨慎使用或更换砧穗';
    }
    
    return {
      score: pair.compatibilityScore,
      level: pair.affinityLevel,
      warning,
      message,
      issues: pair.commonIssues,
      recommendations: pair.recommendations
    };
  }
  
  const stock = VARIETIES.find(v => v.id === stockVarietyId);
  const scion = VARIETIES.find(v => v.id === scionVarietyId);
  
  if (stock && scion) {
    if (stock.genus !== scion.genus) {
      return {
        score: 20,
        level: 'poor',
        warning: true,
        message: '⚠️ 跨属嫁接，亲和力极低，几乎无法成活',
        recommendations: ['请选择同属砧木和接穗组合']
      };
    }
    
    if (stock.family !== scion.family) {
      return {
        score: 10,
        level: 'poor',
        warning: true,
        message: '⚠️ 跨科嫁接，完全不可能成活',
        recommendations: ['请重新选择同科同属的砧穗组合']
      };
    }
    
    return {
      score: 70,
      level: 'good',
      warning: false,
      message: '同属组合，亲和力良好'
    };
  }
  
  return {
    score: 60,
    level: 'fair',
    warning: true,
    message: '未查询到该组合数据，请谨慎使用'
  };
};

export const getVarietyName = (varietyId: string): string => {
  const variety = VARIETIES.find(v => v.id === varietyId);
  return variety ? variety.name : '未知品种';
};

export const getStockVarieties = (): VarietyInfo[] => {
  return VARIETIES.filter(v => v.type === 'stock' || v.type === 'both');
};

export const getScionVarieties = (): VarietyInfo[] => {
  return VARIETIES.filter(v => v.type === 'scion' || v.type === 'both');
};

export const getCompatibleScions = (stockVarietyId: string): { variety: VarietyInfo; affinity: AffinityPair | null }[] => {
  const stock = VARIETIES.find(v => v.id === stockVarietyId);
  if (!stock) return [];
  
  return VARIETIES
    .filter(v => v.type === 'scion' && v.genus === stock.genus)
    .map(v => ({
      variety: v,
      affinity: AFFINITY_TABLE.find(p => p.stockVarietyId === stockVarietyId && p.scionVarietyId === v.id) || null
    }))
    .sort((a, b) => {
      const scoreA = a.affinity?.compatibilityScore || 70;
      const scoreB = b.affinity?.compatibilityScore || 70;
      return scoreB - scoreA;
    });
};

export const getAffinityColor = (level: string): string => {
  switch (level) {
    case 'excellent': return '#00B42A';
    case 'good': return '#4CAF50';
    case 'fair': return '#FF7D00';
    case 'poor': return '#F53F3F';
    default: return '#86909C';
  }
};

export const getAffinityText = (level: string): string => {
  switch (level) {
    case 'excellent': return '优秀';
    case 'good': return '良好';
    case 'fair': return '一般';
    case 'poor': return '极差';
    default: return '未知';
  }
};

export const calculateExperienceScore = (item: ExperienceItem): number => {
  const survivalWeight = 0.5;
  const sampleWeight = 0.2;
  const healingWeight = 0.15;
  const affinityWeight = 0.15;
  
  const survivalScore = Math.min(item.avgSurvivalRate, 100);
  const sampleScore = Math.min(item.sampleCount / 2, 100);
  const healingScore = Math.max(0, 100 - item.avgHealingDays * 2);
  const affinityScore = item.affinityLevel === 'excellent' ? 100 :
    item.affinityLevel === 'good' ? 80 :
    item.affinityLevel === 'fair' ? 50 : 20;
  
  return Math.round(
    survivalScore * survivalWeight +
    sampleScore * sampleWeight +
    healingScore * healingWeight +
    affinityScore * affinityWeight
  );
};
