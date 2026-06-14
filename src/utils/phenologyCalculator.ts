import dayjs from 'dayjs';
import type { PhenologyWindow } from '@/types/grafting';

interface RegionPhenologyConfig {
  region: string;
  springStart: number;
  springEnd: number;
  autumnStart: number;
  autumnEnd: number;
  optimalTemp: [number, number];
  optimalHumidity: [number, number];
}

const REGION_CONFIGS: RegionPhenologyConfig[] = [
  {
    region: '华北地区',
    springStart: 80,
    springEnd: 110,
    autumnStart: 240,
    autumnEnd: 270,
    optimalTemp: [15, 25],
    optimalHumidity: [60, 80]
  },
  {
    region: '华东地区',
    springStart: 70,
    springEnd: 105,
    autumnStart: 250,
    autumnEnd: 280,
    optimalTemp: [18, 28],
    optimalHumidity: [65, 85]
  },
  {
    region: '华南地区',
    springStart: 50,
    springEnd: 90,
    autumnStart: 270,
    autumnEnd: 300,
    optimalTemp: [20, 30],
    optimalHumidity: [70, 90]
  },
  {
    region: '西南地区',
    springStart: 75,
    springEnd: 110,
    autumnStart: 245,
    autumnEnd: 275,
    optimalTemp: [16, 26],
    optimalHumidity: [65, 85]
  },
  {
    region: '西北地区',
    springStart: 90,
    springEnd: 120,
    autumnStart: 230,
    autumnEnd: 260,
    optimalTemp: [14, 24],
    optimalHumidity: [50, 70]
  },
  {
    region: '东北地区',
    springStart: 100,
    springEnd: 130,
    autumnStart: 220,
    autumnEnd: 250,
    optimalTemp: [12, 22],
    optimalHumidity: [55, 75]
  }
];

export const DEFAULT_REGION = '华北地区';

export const getRegions = (): string[] => {
  return REGION_CONFIGS.map(c => c.region);
};

export const getPhenologyWindow = (
  region: string = DEFAULT_REGION,
  year?: number
): PhenologyWindow => {
  const config = REGION_CONFIGS.find(c => c.region === region) || REGION_CONFIGS[0];
  const targetYear = year || dayjs().year();
  
  const now = dayjs();
  const dayOfYear = now.dayOfYear();
  
  let bestStart: dayjs.Dayjs;
  let bestEnd: dayjs.Dayjs;
  let currentPhase: string;
  
  if (dayOfYear < config.springEnd) {
    bestStart = dayjs(`${targetYear}-01-01`).add(config.springStart - 1, 'day');
    bestEnd = dayjs(`${targetYear}-01-01`).add(config.springEnd - 1, 'day');
    currentPhase = dayOfYear < config.springStart ? '休眠期' : '春季嫁接期';
  } else if (dayOfYear < config.autumnStart) {
    bestStart = dayjs(`${targetYear}-01-01`).add(config.autumnStart - 1, 'day');
    bestEnd = dayjs(`${targetYear}-01-01`).add(config.autumnEnd - 1, 'day');
    currentPhase = '夏季停接期';
  } else {
    bestStart = dayjs(`${targetYear}-01-01`).add(config.autumnStart - 1, 'day');
    bestEnd = dayjs(`${targetYear}-01-01`).add(config.autumnEnd - 1, 'day');
    currentPhase = dayOfYear <= config.autumnEnd ? '秋季嫁接期' : '冬季休眠期';
  }
  
  let daysRemaining = 0;
  if (now.isBefore(bestStart)) {
    daysRemaining = bestStart.diff(now, 'day');
  } else if (now.isBefore(bestEnd)) {
    daysRemaining = bestEnd.diff(now, 'day');
  }
  
  const tips: string[] = [
    '嫁接前一周关注天气预报，避免雨天嫁接',
    '选择晴天上午9-11点进行嫁接，湿度适中',
    '接穗采集后建议24小时内使用，最长不超过72小时',
    '嫁接后7天内避免强光直射和强风'
  ];
  
  if (currentPhase === '夏季停接期') {
    tips.unshift('⚠️ 当前为夏季停接期，温度过高不利于愈伤组织形成');
    tips.push('建议等到秋季气温回落至25°C以下再进行嫁接');
  }
  
  if (currentPhase === '冬季休眠期') {
    tips.unshift('⚠️ 当前为冬季休眠期，砧木活动力弱');
    tips.push('建议等到春季树液流动前进行嫁接');
  }
  
  const window: PhenologyWindow = {
    region: config.region,
    bestStartDate: bestStart.format('YYYY-MM-DD'),
    bestEndDate: bestEnd.format('YYYY-MM-DD'),
    currentPhase,
    daysRemaining,
    temperatureRange: config.optimalTemp,
    humidityRange: config.optimalHumidity,
    tips
  };
  
  console.log('[Phenology] 物候期窗口:', window);
  
  return window;
};

export const isInGraftingWindow = (
  date: string,
  region: string = DEFAULT_REGION
): boolean => {
  const config = REGION_CONFIGS.find(c => c.region === region) || REGION_CONFIGS[0];
  const targetDate = dayjs(date);
  const dayOfYear = targetDate.dayOfYear();
  
  return (
    (dayOfYear >= config.springStart && dayOfYear <= config.springEnd) ||
    (dayOfYear >= config.autumnStart && dayOfYear <= config.autumnEnd)
  );
};

export const getNextGraftingWindow = (
  region: string = DEFAULT_REGION
): { startDate: string; endDate: string; daysToWait: number } => {
  const config = REGION_CONFIGS.find(c => c.region === region) || REGION_CONFIGS[0];
  const now = dayjs();
  const dayOfYear = now.dayOfYear();
  const year = now.year();
  
  let startDate: dayjs.Dayjs;
  let endDate: dayjs.Dayjs;
  
  if (dayOfYear < config.springStart) {
    startDate = dayjs(`${year}-01-01`).add(config.springStart - 1, 'day');
    endDate = dayjs(`${year}-01-01`).add(config.springEnd - 1, 'day');
  } else if (dayOfYear < config.springEnd) {
    return {
      startDate: now.format('YYYY-MM-DD'),
      endDate: dayjs(`${year}-01-01`).add(config.springEnd - 1, 'day').format('YYYY-MM-DD'),
      daysToWait: 0
    };
  } else if (dayOfYear < config.autumnStart) {
    startDate = dayjs(`${year}-01-01`).add(config.autumnStart - 1, 'day');
    endDate = dayjs(`${year}-01-01`).add(config.autumnEnd - 1, 'day');
  } else if (dayOfYear < config.autumnEnd) {
    return {
      startDate: now.format('YYYY-MM-DD'),
      endDate: dayjs(`${year}-01-01`).add(config.autumnEnd - 1, 'day').format('YYYY-MM-DD'),
      daysToWait: 0
    };
  } else {
    startDate = dayjs(`${year + 1}-01-01`).add(config.springStart - 1, 'day');
    endDate = dayjs(`${year + 1}-01-01`).add(config.springEnd - 1, 'day');
  }
  
  return {
    startDate: startDate.format('YYYY-MM-DD'),
    endDate: endDate.format('YYYY-MM-DD'),
    daysToWait: startDate.diff(now, 'day')
  };
};
