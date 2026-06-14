import type { GraftingRecord } from '@/types/grafting';

export const mockLedgerRecords: GraftingRecord[] = [
  {
    id: 'r001',
    stock: {
      id: 's-r001',
      diameter: 12.0,
      variety: '山丁子',
      varietyId: 'v001',
      collectTime: '2026-03-10',
      age: 2,
      pithDiameter: 3.6,
      cambiumThickness: 1.2
    },
    scion: {
      id: 'sc-r001',
      diameter: 8.0,
      variety: '红富士',
      varietyId: 'v004',
      collectTime: '2026-03-10',
      budCount: 3,
      budOrientation: 'up',
      pithDiameter: 2.6,
      cambiumThickness: 1.0
    },
    cutPlan: {
      method: 'cleft',
      methodInfo: {
        id: 'cleft',
        name: '劈接',
        description: '适用于砧木较粗、接穗较细的情况',
        diameterDiffRange: [2, 5],
        survivalRateBase: 85,
        difficulty: 'medium'
      },
      stockCutAngle: 28.5,
      scionCutAngle: 25.5,
      stockCutLength: 25.2,
      scionCutLength: 18.6,
      cambiumContactLength: 15.8,
      cambiumContactArea: 34.8,
      avoidPithOffset: 0.6,
      budProtection: false,
      bindingTension: 'normal',
      bindingPressure: 25
    },
    alignmentResult: {
      contactArea: 34.8,
      contactAreaRatio: 78.5,
      minRequiredArea: 11.2,
      meetsRequirement: true,
      survivalProbability: 92.5,
      confidenceLevel: 'high',
      cambiumOverlap: 88,
      misalignment: 1.2,
      affinityScore: 95,
      affinityWarning: false
    },
    graftingDate: '2026-03-15',
    operator: '张技师',
    nursery: '一号苗圃A区',
    healingProgress: 85,
    status: 'healing',
    checkRecords: [
      {
        id: 'c001',
        date: '2026-03-22',
        callusFormation: 30,
        budCondition: 'good',
        leafCount: 0,
        shootLength: 0,
        notes: '愈伤组织开始形成'
      },
      {
        id: 'c002',
        date: '2026-03-30',
        callusFormation: 65,
        budCondition: 'good',
        leafCount: 2,
        shootLength: 1.5,
        notes: '芽眼萌动，抽梢正常'
      },
      {
        id: 'c003',
        date: '2026-04-07',
        callusFormation: 85,
        budCondition: 'good',
        leafCount: 5,
        shootLength: 4.2,
        notes: '愈合良好，生长正常'
      }
    ]
  },
  {
    id: 'r002',
    stock: {
      id: 's-r002',
      diameter: 9.5,
      variety: '海棠',
      varietyId: 'v002',
      collectTime: '2026-03-08',
      age: 1,
      pithDiameter: 2.4,
      cambiumThickness: 1.5
    },
    scion: {
      id: 'sc-r002',
      diameter: 9.0,
      variety: '嘎啦',
      varietyId: 'v005',
      collectTime: '2026-03-08',
      budCount: 4,
      budOrientation: 'left',
      pithDiameter: 2.7,
      cambiumThickness: 1.2
    },
    cutPlan: {
      method: 'whip',
      methodInfo: {
        id: 'whip',
        name: '舌接',
        description: '适用于砧穗粗细相近的情况',
        diameterDiffRange: [0, 1],
        survivalRateBase: 92,
        difficulty: 'hard'
      },
      stockCutAngle: 15.5,
      scionCutAngle: 15.5,
      stockCutLength: 35.5,
      scionCutLength: 33.8,
      cambiumContactLength: 28.7,
      cambiumContactArea: 77.5,
      avoidPithOffset: 0.4,
      budProtection: true,
      bindingTension: 'normal',
      bindingPressure: 25
    },
    alignmentResult: {
      contactArea: 77.5,
      contactAreaRatio: 89.2,
      minRequiredArea: 21.8,
      meetsRequirement: true,
      survivalProbability: 96.8,
      confidenceLevel: 'high',
      cambiumOverlap: 95,
      misalignment: 0.5,
      affinityScore: 90,
      affinityWarning: false
    },
    graftingDate: '2026-03-12',
    operator: '李师傅',
    nursery: '二号苗圃B区',
    healingProgress: 95,
    status: 'survived',
    finalSurvival: true,
    survivalDays: 45,
    checkRecords: [
      {
        id: 'c004',
        date: '2026-03-19',
        callusFormation: 40,
        budCondition: 'good',
        leafCount: 0,
        shootLength: 0
      },
      {
        id: 'c005',
        date: '2026-03-27',
        callusFormation: 75,
        budCondition: 'good',
        leafCount: 3,
        shootLength: 2.0
      },
      {
        id: 'c006',
        date: '2026-04-05',
        callusFormation: 95,
        budCondition: 'good',
        leafCount: 8,
        shootLength: 6.5,
        notes: '已成活，生长旺盛'
      }
    ]
  },
  {
    id: 'r003',
    stock: {
      id: 's-r003',
      diameter: 14.0,
      variety: '山桃',
      varietyId: 'v007',
      collectTime: '2026-03-05',
      age: 3,
      pithDiameter: 4.9,
      cambiumThickness: 1.3
    },
    scion: {
      id: 'sc-r003',
      diameter: 7.0,
      variety: '油桃',
      varietyId: 'v010',
      collectTime: '2026-03-05',
      budCount: 2,
      budOrientation: 'up',
      pithDiameter: 2.1,
      cambiumThickness: 1.0
    },
    cutPlan: {
      method: 'cleft',
      methodInfo: {
        id: 'cleft',
        name: '劈接',
        description: '适用于砧木较粗、接穗较细的情况',
        diameterDiffRange: [2, 5],
        survivalRateBase: 85,
        difficulty: 'medium'
      },
      stockCutAngle: 30.0,
      scionCutAngle: 27.0,
      stockCutLength: 28.0,
      scionCutLength: 15.4,
      cambiumContactLength: 13.1,
      cambiumContactArea: 30.1,
      avoidPithOffset: 0.3,
      budProtection: false,
      bindingTension: 'tight',
      bindingPressure: 35
    },
    alignmentResult: {
      contactArea: 30.1,
      contactAreaRatio: 72.4,
      minRequiredArea: 10.5,
      meetsRequirement: true,
      survivalProbability: 88.0,
      confidenceLevel: 'high',
      cambiumOverlap: 79,
      misalignment: 2.1,
      affinityScore: 86,
      affinityWarning: false
    },
    graftingDate: '2026-03-08',
    operator: '王技术员',
    nursery: '三号苗圃C区',
    healingProgress: 100,
    status: 'survived',
    finalSurvival: true,
    survivalDays: 60,
    checkRecords: [
      {
        id: 'c007',
        date: '2026-03-15',
        callusFormation: 25,
        budCondition: 'normal',
        leafCount: 0,
        shootLength: 0
      },
      {
        id: 'c008',
        date: '2026-03-23',
        callusFormation: 60,
        budCondition: 'good',
        leafCount: 2,
        shootLength: 1.0
      },
      {
        id: 'c009',
        date: '2026-03-31',
        callusFormation: 85,
        budCondition: 'good',
        leafCount: 5,
        shootLength: 3.5
      },
      {
        id: 'c010',
        date: '2026-04-08',
        callusFormation: 100,
        budCondition: 'good',
        leafCount: 10,
        shootLength: 8.0,
        notes: '完全成活，可解除绑缚'
      }
    ]
  },
  {
    id: 'r004',
    stock: {
      id: 's-r004',
      diameter: 8.0,
      variety: 'M26矮化砧',
      varietyId: 'v003',
      collectTime: '2026-03-18',
      age: 1,
      pithDiameter: 2.2,
      cambiumThickness: 1.0
    },
    scion: {
      id: 'sc-r004',
      diameter: 7.5,
      variety: '嘎啦',
      varietyId: 'v005',
      collectTime: '2026-03-18',
      budCount: 3,
      budOrientation: 'right',
      pithDiameter: 2.3,
      cambiumThickness: 1.2
    },
    cutPlan: {
      method: 'side',
      methodInfo: {
        id: 'side',
        name: '腹接',
        description: '适用于砧木稍粗、接穗稍细的情况',
        diameterDiffRange: [1, 3],
        survivalRateBase: 88,
        difficulty: 'medium'
      },
      stockCutAngle: 32.0,
      scionCutAngle: 27.0,
      stockCutLength: 15.1,
      scionCutLength: 16.5,
      cambiumContactLength: 12.8,
      cambiumContactArea: 28.2,
      avoidPithOffset: 0.3,
      budProtection: true,
      bindingTension: 'normal',
      bindingPressure: 25
    },
    alignmentResult: {
      contactArea: 28.2,
      contactAreaRatio: 68.5,
      minRequiredArea: 10.2,
      meetsRequirement: true,
      survivalProbability: 78.5,
      confidenceLevel: 'medium',
      cambiumOverlap: 85,
      misalignment: 1.5,
      affinityScore: 68,
      affinityWarning: true,
      affinityWarningMsg: '砧穗亲和力较低，建议更换砧木或接穗品种'
    },
    graftingDate: '2026-03-20',
    operator: '赵工人',
    nursery: '一号苗圃D区',
    healingProgress: 40,
    status: 'healing',
    checkRecords: [
      {
        id: 'c011',
        date: '2026-03-27',
        callusFormation: 20,
        budCondition: 'normal',
        leafCount: 0,
        shootLength: 0,
        notes: '愈合较慢，注意观察'
      },
      {
        id: 'c012',
        date: '2026-04-04',
        callusFormation: 40,
        budCondition: 'normal',
        leafCount: 1,
        shootLength: 0.5,
        notes: '生长缓慢，需加强管理'
      }
    ]
  },
  {
    id: 'r005',
    stock: {
      id: 's-r005',
      diameter: 10.0,
      variety: '枳壳',
      varietyId: 'v011',
      collectTime: '2026-02-20',
      age: 2,
      pithDiameter: 2.5,
      cambiumThickness: 1.1
    },
    scion: {
      id: 'sc-r005',
      diameter: 6.5,
      variety: '沃柑',
      varietyId: 'v014',
      collectTime: '2026-02-20',
      budCount: 2,
      budOrientation: 'up',
      pithDiameter: 2.1,
      cambiumThickness: 0.9
    },
    cutPlan: {
      method: 'splice',
      methodInfo: {
        id: 'splice',
        name: '切接',
        description: '适用于中小砧木',
        diameterDiffRange: [1, 2],
        survivalRateBase: 86,
        difficulty: 'medium'
      },
      stockCutAngle: 22.0,
      scionCutAngle: 20.0,
      stockCutLength: 26.7,
      scionCutLength: 19.0,
      cambiumContactLength: 13.8,
      cambiumContactArea: 24.8,
      avoidPithOffset: 0.4,
      budProtection: false,
      bindingTension: 'normal',
      bindingPressure: 25
    },
    alignmentResult: {
      contactArea: 24.8,
      contactAreaRatio: 65.2,
      minRequiredArea: 9.5,
      meetsRequirement: true,
      survivalProbability: 72.0,
      confidenceLevel: 'medium',
      cambiumOverlap: 75,
      misalignment: 2.5,
      affinityScore: 65,
      affinityWarning: true,
      affinityWarningMsg: '砧穗亲和力较低，建议更换砧木或接穗品种'
    },
    graftingDate: '2026-02-25',
    operator: '陈技师',
    nursery: '四号苗圃E区',
    healingProgress: 0,
    status: 'dead',
    finalSurvival: false,
    checkRecords: [
      {
        id: 'c013',
        date: '2026-03-05',
        callusFormation: 10,
        budCondition: 'bad',
        leafCount: 0,
        shootLength: 0,
        notes: '愈伤组织形成缓慢'
      },
      {
        id: 'c014',
        date: '2026-03-15',
        callusFormation: 15,
        budCondition: 'bad',
        leafCount: 0,
        shootLength: 0,
        notes: '接穗开始干枯，建议重新嫁接'
      },
      {
        id: 'c015',
        date: '2026-03-25',
        callusFormation: 0,
        budCondition: 'bad',
        leafCount: 0,
        shootLength: 0,
        notes: '确认死亡，亲和力不足导致'
      }
    ]
  }
];
