import { create } from 'zustand';
import type { GraftingStoreState, Stock, Scion, CutPlan, AlignmentResult, GraftingRecord, ExperienceItem } from '@/types/grafting';
import { VARIETIES, AFFINITY_TABLE } from '@/utils/affinityChecker';

export const useGraftingStore = create<GraftingStoreState>((set) => ({
  currentStock: null,
  currentScion: null,
  currentCutPlan: null,
  currentAlignment: null,
  records: [],
  experienceBase: [],
  varieties: VARIETIES,
  affinityTable: AFFINITY_TABLE,

  setCurrentStock: (stock: Stock | null) => {
    console.log('[Store] 设置当前砧木:', stock);
    set({ currentStock: stock });
  },

  setCurrentScion: (scion: Scion | null) => {
    console.log('[Store] 设置当前接穗:', scion);
    set({ currentScion: scion });
  },

  setCurrentCutPlan: (plan: CutPlan | null) => {
    console.log('[Store] 设置切口方案:', plan);
    set({ currentCutPlan: plan });
  },

  setCurrentAlignment: (result: AlignmentResult | null) => {
    console.log('[Store] 设置对位评估结果:', result);
    set({ currentAlignment: result });
  },

  addRecord: (record: GraftingRecord) => {
    console.log('[Store] 添加嫁接记录:', record.id);
    set((state) => ({
      records: [record, ...state.records]
    }));
  },

  updateRecord: (id: string, updates: Partial<GraftingRecord>) => {
    console.log('[Store] 更新嫁接记录:', id, updates);
    set((state) => ({
      records: state.records.map((r) =>
        r.id === id ? { ...r, ...updates } : r
      )
    }));
  },

  addExperience: (item: ExperienceItem) => {
    console.log('[Store] 添加经验库条目:', item.id);
    set((state) => ({
      experienceBase: [item, ...state.experienceBase]
    }));
  },

  clearCurrent: () => {
    console.log('[Store] 清除当前数据');
    set({
      currentStock: null,
      currentScion: null,
      currentCutPlan: null,
      currentAlignment: null
    });
  }
}));
