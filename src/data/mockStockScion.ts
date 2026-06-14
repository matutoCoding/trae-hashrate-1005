import type { Stock, Scion } from '@/types/grafting';

export const mockStocks: Stock[] = [
  {
    id: 's001',
    diameter: 12.5,
    variety: '山丁子',
    varietyId: 'v001',
    collectTime: '2026-03-15',
    age: 2,
    pithDiameter: 3.8,
    cambiumThickness: 1.2,
    notes: '生长健壮，无病虫害'
  },
  {
    id: 's002',
    diameter: 10.0,
    variety: '海棠',
    varietyId: 'v002',
    collectTime: '2026-03-14',
    age: 1,
    pithDiameter: 2.5,
    cambiumThickness: 1.5,
    notes: '根系发达'
  },
  {
    id: 's003',
    diameter: 8.5,
    variety: 'M26矮化砧',
    varietyId: 'v003',
    collectTime: '2026-03-16',
    age: 1,
    pithDiameter: 2.4,
    cambiumThickness: 1.0,
    notes: '矮化效果好'
  },
  {
    id: 's004',
    diameter: 15.0,
    variety: '山桃',
    varietyId: 'v007',
    collectTime: '2026-03-10',
    age: 3,
    pithDiameter: 5.3,
    cambiumThickness: 1.3,
    notes: '砧木粗壮'
  },
  {
    id: 's005',
    diameter: 9.0,
    variety: '枳壳',
    varietyId: 'v011',
    collectTime: '2026-02-28',
    age: 2,
    pithDiameter: 2.3,
    cambiumThickness: 1.1,
    notes: '耐寒性强'
  }
];

export const mockScions: Scion[] = [
  {
    id: 'sc001',
    diameter: 8.0,
    variety: '红富士',
    varietyId: 'v004',
    collectTime: '2026-03-15',
    budCount: 3,
    budOrientation: 'up',
    pithDiameter: 2.6,
    cambiumThickness: 1.0,
    notes: '芽眼饱满'
  },
  {
    id: 'sc002',
    diameter: 9.5,
    variety: '嘎啦',
    varietyId: 'v005',
    collectTime: '2026-03-14',
    budCount: 4,
    budOrientation: 'left',
    pithDiameter: 2.9,
    cambiumThickness: 1.2,
    notes: '枝条健壮'
  },
  {
    id: 'sc003',
    diameter: 7.5,
    variety: '水蜜桃',
    varietyId: 'v009',
    collectTime: '2026-03-12',
    budCount: 2,
    budOrientation: 'right',
    pithDiameter: 2.6,
    cambiumThickness: 1.1,
    notes: '花芽饱满'
  },
  {
    id: 'sc004',
    diameter: 6.8,
    variety: '砂糖橘',
    varietyId: 'v013',
    collectTime: '2026-02-25',
    budCount: 3,
    budOrientation: 'up',
    pithDiameter: 2.0,
    cambiumThickness: 0.9,
    notes: '采自结果母枝'
  },
  {
    id: 'sc005',
    diameter: 10.0,
    variety: '甜柿',
    varietyId: 'v016',
    collectTime: '2026-03-08',
    budCount: 2,
    budOrientation: 'up',
    pithDiameter: 3.8,
    cambiumThickness: 1.2,
    notes: '枝条充实'
  }
];
