import React, { useState, useMemo, useEffect } from 'react';
import { View, Text, ScrollView, Button, Picker } from '@tarojs/components';
import Taro, { useDidShow } from '@tarojs/taro';
import styles from './index.module.scss';
import classnames from 'classnames';
import dayjs from 'dayjs';

import { useGraftingStore } from '@/store/useGraftingStore';
import { mockExperienceItems } from '@/data/mockExperience';
import { GRAFTING_METHODS } from '@/utils/graftingCalculator';
import { VARIETIES } from '@/utils/affinityChecker';
import DataCard from '@/components/DataCard';
import type { ExperienceItem, Stock, Scion, CutPlan } from '@/types/grafting';

const METHOD_FILTERS = [
  { key: 'all', label: '全部方式' },
  ...GRAFTING_METHODS.map(m => ({ key: m.id, label: m.name }))
];

const ExperienceBasePage: React.FC = () => {
  const { 
    experienceBase, 
    addExperience,
    setCurrentStock,
    setCurrentScion,
    setCurrentCutPlan
  } = useGraftingStore();

  const [searchKeyword, setSearchKeyword] = useState<string>('');
  const [methodFilter, setMethodFilter] = useState<string>('all');
  const [stockFilter, setStockFilter] = useState<string>('all');
  const [selectedItem, setSelectedItem] = useState<ExperienceItem | null>(null);
  const [showDetail, setShowDetail] = useState<boolean>(false);
  const [showApplySuccess, setShowApplySuccess] = useState<boolean>(false);

  useEffect(() => {
    if (experienceBase.length === 0) {
      mockExperienceItems.forEach(item => {
        addExperience(item);
      });
      console.log('[ExperienceBase] 初始化Mock经验库数据');
    }
  }, [experienceBase.length, addExperience]);

  useDidShow(() => {
    console.log('[ExperienceBase] 页面显示，经验数:', experienceBase.length);
  });

  const stockVarieties = useMemo(() => {
    const varieties = new Set<string>();
    experienceBase.forEach(e => varieties.add(e.stockVariety));
    return Array.from(varieties);
  }, [experienceBase]);

  const filteredItems = useMemo(() => {
    return experienceBase.filter(item => {
      if (methodFilter !== 'all' && item.method !== methodFilter) return false;
      if (stockFilter !== 'all' && item.stockVariety !== stockFilter) return false;
      if (searchKeyword) {
        const keyword = searchKeyword.toLowerCase();
        return item.stockVariety.toLowerCase().includes(keyword) ||
               item.scionVariety.toLowerCase().includes(keyword) ||
               item.methodName.toLowerCase().includes(keyword) ||
               item.keyPoints.some(kp => kp.toLowerCase().includes(keyword));
      }
      return true;
    });
  }, [experienceBase, methodFilter, stockFilter, searchKeyword]);

  const stats = useMemo(() => {
    const total = experienceBase.length;
    const avgSurvivalRate = total > 0 
      ? (experienceBase.reduce((sum, e) => sum + e.avgSurvivalRate, 0) / total).toFixed(1)
      : '0.0';
    const totalSamples = experienceBase.reduce((sum, e) => sum + e.sampleCount, 0);
    const excellentCount = experienceBase.filter(e => e.affinityLevel === 'excellent').length;

    return { total, avgSurvivalRate, totalSamples, excellentCount };
  }, [experienceBase]);

  const handleViewDetail = (item: ExperienceItem) => {
    setSelectedItem(item);
    setShowDetail(true);
  };

  const handleCloseDetail = () => {
    setShowDetail(false);
    setSelectedItem(null);
  };

  const handleApplyToCurrent = (item: ExperienceItem) => {
    const stockVariety = VARIETIES.find(v => v.id === item.stockVarietyId);
    const scionVariety = VARIETIES.find(v => v.id === item.scionVarietyId);
    
    if (!stockVariety || !scionVariety) {
      Taro.showToast({ title: '品种信息不存在', icon: 'none' });
      return;
    }

    const avgStockDiameter = (item.bestStockDiameterRange[0] + item.bestStockDiameterRange[1]) / 2;
    const avgScionDiameter = (item.bestScionDiameterRange[0] + item.bestScionDiameterRange[1]) / 2;

    const newStock: Stock = {
      id: `stock-exp-${Date.now()}`,
      diameter: Math.round(avgStockDiameter * 10) / 10,
      variety: item.stockVariety,
      varietyId: item.stockVarietyId,
      collectTime: dayjs().format('YYYY-MM-DD'),
      age: 2,
      pithDiameter: Math.round(avgStockDiameter * 0.3 * 10) / 10,
      cambiumThickness: Math.round(avgStockDiameter * 0.1 * 10) / 10
    };

    const newScion: Scion = {
      id: `scion-exp-${Date.now()}`,
      diameter: Math.round(avgScionDiameter * 10) / 10,
      variety: item.scionVariety,
      varietyId: item.scionVarietyId,
      collectTime: dayjs().format('YYYY-MM-DD'),
      budCount: 3,
      budOrientation: 'up',
      pithDiameter: Math.round(avgScionDiameter * 0.3 * 10) / 10,
      cambiumThickness: Math.round(avgScionDiameter * 0.1 * 10) / 10
    };

    const methodInfo = GRAFTING_METHODS.find(m => m.id === item.method) || GRAFTING_METHODS[0];
    
    const newCutPlan: CutPlan = {
      method: item.method,
      methodInfo: methodInfo,
      stockCutAngle: item.optimalCutAngle,
      scionCutAngle: item.optimalCutAngle - 3,
      stockCutLength: Math.round(avgStockDiameter * 2.5 * 10) / 10,
      scionCutLength: Math.round(avgScionDiameter * 2.5 * 10) / 10,
      cambiumContactLength: Math.round(Math.min(avgStockDiameter, avgScionDiameter) * 1.5 * 10) / 10,
      cambiumContactArea: Math.round(Math.min(avgStockDiameter, avgScionDiameter) * 1.5 * 3 * 10) / 10,
      avoidPithOffset: 0.5,
      budProtection: true,
      bindingTension: 'normal',
      bindingPressure: 25
    };

    setCurrentStock(newStock);
    setCurrentScion(newScion);
    setCurrentCutPlan(newCutPlan);

    setShowDetail(false);
    setShowApplySuccess(true);

    setTimeout(() => {
      setShowApplySuccess(false);
      Taro.switchTab({
        url: '/pages/cutPlanning/index'
      });
    }, 1500);

    console.log('[ExperienceBase] 应用经验到当前规划:', item);
  };

  const getAffinityLevelText = (level: string) => {
    const map: Record<string, string> = {
      excellent: '优秀',
      good: '良好',
      fair: '一般',
      poor: '较差'
    };
    return map[level] || level;
  };

  const getStockFilterOptions = () => {
    return ['全部砧木', ...stockVarieties];
  };

  const getMethodFilterOptions = () => {
    return METHOD_FILTERS.map(m => m.label);
  };

  return (
    <View className={styles.page}>
      <View className={styles.searchSection}>
        <input
          className={styles.searchInput}
          placeholder="搜索品种、嫁接方式或关键要点"
          value={searchKeyword}
          onInput={(e) => setSearchKeyword(e.detail.value)}
        />
        <View className={styles.filterRow}>
          <Picker
            mode="selector"
            range={getMethodFilterOptions()}
            value={METHOD_FILTERS.findIndex(m => m.key === methodFilter)}
            onChange={(e) => {
              const idx = parseInt(e.detail.value);
              setMethodFilter(METHOD_FILTERS[idx].key);
            }}
          >
            <View className={styles.filterPicker}>
              {METHOD_FILTERS.find(m => m.key === methodFilter)?.label} ▼
            </View>
          </Picker>
          <Picker
            mode="selector"
            range={getStockFilterOptions()}
            value={stockFilter === 'all' ? 0 : stockVarieties.indexOf(stockFilter) + 1}
            onChange={(e) => {
              const idx = parseInt(e.detail.value);
              setStockFilter(idx === 0 ? 'all' : getStockFilterOptions()[idx]);
            }}
          >
            <View className={styles.filterPicker}>
              {stockFilter === 'all' ? '全部砧木' : stockFilter} ▼
            </View>
          </Picker>
        </View>
      </View>

      <View className={styles.statsBar}>
        <View className={styles.statItem}>
          <Text className={styles.statValue}>{stats.total}</Text>
          <Text className={styles.statLabel}>经验条目</Text>
        </View>
        <View className={styles.statItem}>
          <Text className={styles.statValue}>{stats.avgSurvivalRate}%</Text>
          <Text className={styles.statLabel}>平均成活率</Text>
        </View>
        <View className={styles.statItem}>
          <Text className={styles.statValue}>{stats.totalSamples.toLocaleString()}</Text>
          <Text className={styles.statLabel}>总样本数</Text>
        </View>
      </View>

      {filteredItems.length === 0 ? (
        <View className={styles.emptyState}>
          <Text className={styles.emptyIcon}>📚</Text>
          <Text className={styles.emptyTitle}>暂无匹配的经验</Text>
          <Text className={styles.emptyDesc}>
            {experienceBase.length === 0 
              ? '经验库还没有数据，系统将在嫁接记录积累后自动沉淀高成活率组合'
              : '没有符合搜索条件的经验，请调整搜索条件'
            }
          </Text>
        </View>
      ) : (
        <ScrollView scrollY style={{ height: 'calc(100vh - 400rpx)' }}>
          <View className={styles.listSection}>
            {filteredItems.map(item => (
              <View 
                key={item.id} 
                className={styles.experienceCard}
                onClick={() => handleViewDetail(item)}
              >
                <View className={styles.cardHeader}>
                  <View className={styles.cardTitle}>
                    <Text className={styles.comboText}>
                      {item.stockVariety} × {item.scionVariety}
                    </Text>
                    <View className={styles.methodBadge}>{item.methodName}</View>
                  </View>
                  <View className={styles.rateBadge}>
                    <Text className={styles.rateValue}>{item.avgSurvivalRate}%</Text>
                    <Text className={styles.rateLabel}>平均成活率</Text>
                  </View>
                </View>

                <View className={styles.cardBody}>
                  <View className={styles.infoGrid}>
                    <View className={styles.infoItem}>
                      <Text className={styles.infoLabel}>样本数</Text>
                      <Text className={styles.infoValue}>{item.sampleCount.toLocaleString()}</Text>
                    </View>
                    <View className={styles.infoItem}>
                      <Text className={styles.infoLabel}>愈合期</Text>
                      <Text className={styles.infoValue}>{item.avgHealingDays}天</Text>
                    </View>
                    <View className={styles.infoItem}>
                      <Text className={styles.infoLabel}>最佳季节</Text>
                      <Text className={styles.infoValue}>{item.bestSeason}</Text>
                    </View>
                  </View>

                  <View style={{ marginBottom: '16rpx' }}>
                    <View className={classnames(styles.affinityBadge, styles[item.affinityLevel])}>
                      亲和力：{getAffinityLevelText(item.affinityLevel)}
                    </View>
                  </View>

                  <View className={styles.keyPoints}>
                    <View className={styles.keyPointsTitle}>
                      <Text>💡</Text>
                      <Text>关键要点</Text>
                    </View>
                    <View className={styles.pointsList}>
                      {item.keyPoints.slice(0, 2).map((point, idx) => (
                        <Text key={idx} className={styles.pointItem}>{point}</Text>
                      ))}
                      {item.keyPoints.length > 2 && (
                        <Text className={styles.pointItem} style={{ color: '#2E7D32' }}>
                          ...还有 {item.keyPoints.length - 2} 条要点
                        </Text>
                      )}
                    </View>
                  </View>
                </View>

                <View className={styles.cardFooter}>
                  <Text className={styles.sampleInfo}>
                    已验证 <Text className={styles.count}>{item.sampleCount}</Text> 株
                  </Text>
                  <Button 
                    className={styles.applyBtn}
                    onClick={(e) => {
                      e.stopPropagation();
                      handleApplyToCurrent(item);
                    }}
                  >
                    一键复用
                  </Button>
                </View>
              </View>
            ))}
          </View>
        </ScrollView>
      )}

      {showDetail && selectedItem && (
        <View className={styles.detailMask} onClick={handleCloseDetail}>
          <View className={styles.detailSheet} onClick={(e) => e.stopPropagation()}>
            <View className={styles.sheetHeader}>
              <Text className={styles.sheetTitle}>经验详情</Text>
              <View className={styles.closeBtn} onClick={handleCloseDetail}>×</View>
            </View>

            <ScrollView scrollY className={styles.sheetContent}>
              <View className={styles.detailSection}>
                <View className={styles.detailSectionTitle}>
                  <View className={styles.sectionIcon}>🌳</View>
                  <Text>组合信息</Text>
                </View>
                <View className={styles.detailGrid}>
                  <View className={styles.detailItem}>
                    <Text className={styles.detailItemLabel}>砧木品种</Text>
                    <Text className={styles.detailItemValue}>{selectedItem.stockVariety}</Text>
                  </View>
                  <View className={styles.detailItem}>
                    <Text className={styles.detailItemLabel}>接穗品种</Text>
                    <Text className={styles.detailItemValue}>{selectedItem.scionVariety}</Text>
                  </View>
                  <View className={styles.detailItem}>
                    <Text className={styles.detailItemLabel}>嫁接方式</Text>
                    <Text className={styles.detailItemValue}>{selectedItem.methodName}</Text>
                  </View>
                  <View className={styles.detailItem}>
                    <Text className={styles.detailItemLabel}>最佳季节</Text>
                    <Text className={styles.detailItemValue}>{selectedItem.bestSeason}</Text>
                  </View>
                </View>
              </View>

              <View className={styles.detailSection}>
                <View className={styles.detailSectionTitle}>
                  <View className={styles.sectionIcon}>📊</View>
                  <Text>性能数据</Text>
                </View>
                <View className={styles.detailGrid}>
                  <View className={styles.detailItem}>
                    <Text className={styles.detailItemLabel}>平均成活率</Text>
                    <Text className={styles.detailItemValue} style={{ color: '#4CAF50', fontWeight: 'bold' }}>
                      {selectedItem.avgSurvivalRate}%
                    </Text>
                  </View>
                  <View className={styles.detailItem}>
                    <Text className={styles.detailItemLabel}>样本数量</Text>
                    <Text className={styles.detailItemValue}>{selectedItem.sampleCount.toLocaleString()}</Text>
                  </View>
                  <View className={styles.detailItem}>
                    <Text className={styles.detailItemLabel}>平均愈合期</Text>
                    <Text className={styles.detailItemValue}>{selectedItem.avgHealingDays} 天</Text>
                  </View>
                  <View className={styles.detailItem}>
                    <Text className={styles.detailItemLabel}>亲和力等级</Text>
                    <View className={classnames(styles.affinityBadge, styles[selectedItem.affinityLevel])} style={{ display: 'inline-block' }}>
                      {getAffinityLevelText(selectedItem.affinityLevel)}
                    </View>
                  </View>
                </View>
              </View>

              <View className={styles.detailSection}>
                <View className={styles.detailSectionTitle}>
                  <View className={styles.sectionIcon}>📐</View>
                  <Text>最佳参数</Text>
                </View>
                <View className={styles.detailGrid}>
                  <View className={styles.detailItem}>
                    <Text className={styles.detailItemLabel}>砧木直径范围</Text>
                    <View className={styles.diameterRange}>
                      <View className={styles.rangeValue}>{selectedItem.bestStockDiameterRange[0]}</View>
                      <Text>-</Text>
                      <View className={styles.rangeValue}>{selectedItem.bestStockDiameterRange[1]} mm</View>
                    </View>
                  </View>
                  <View className={styles.detailItem}>
                    <Text className={styles.detailItemLabel}>接穗直径范围</Text>
                    <View className={styles.diameterRange}>
                      <View className={styles.rangeValue}>{selectedItem.bestScionDiameterRange[0]}</View>
                      <Text>-</Text>
                      <View className={styles.rangeValue}>{selectedItem.bestScionDiameterRange[1]} mm</View>
                    </View>
                  </View>
                  <View className={styles.detailItem}>
                    <Text className={styles.detailItemLabel}>最佳切面角度</Text>
                    <Text className={styles.detailItemValue}>{selectedItem.optimalCutAngle}°</Text>
                  </View>
                </View>
              </View>

              <View className={styles.detailSection}>
                <View className={styles.detailSectionTitle}>
                  <View className={styles.sectionIcon}>🔗</View>
                  <Text>绑缚建议</Text>
                </View>
                <View className={styles.bindingRecommendation}>
                  <View className={styles.bindingTitle}>
                    <Text>🎯</Text>
                    <Text>操作指南</Text>
                  </View>
                  <Text className={styles.bindingText}>{selectedItem.bindingRecommendation}</Text>
                </View>
              </View>

              <View className={styles.detailSection}>
                <View className={styles.detailSectionTitle}>
                  <View className={styles.sectionIcon}>💡</View>
                  <Text>关键要点</Text>
                </View>
                <View className={styles.keyPointsDetail}>
                  <View className={styles.pointsListDetail}>
                    {selectedItem.keyPoints.map((point, idx) => (
                      <Text key={idx} className={styles.pointItemDetail}>{point}</Text>
                    ))}
                  </View>
                </View>
              </View>

              <View className={styles.detailSection}>
                <View className={styles.detailSectionTitle}>
                  <View className={styles.sectionIcon}>📋</View>
                  <Text>亲和力参考</Text>
                </View>
                <View>
                  <DataCard
                    title="亲和力检测结果"
                    data={[
                      { label: '砧木品种', value: selectedItem.stockVariety },
                      { label: '接穗品种', value: selectedItem.scionVariety },
                      { label: '亲和力等级', value: getAffinityLevelText(selectedItem.affinityLevel) },
                      { 
                        label: '建议', 
                        value: selectedItem.affinityLevel === 'excellent' || selectedItem.affinityLevel === 'good'
                          ? '该组合亲和力良好，推荐使用'
                          : selectedItem.affinityLevel === 'fair'
                            ? '亲和力一般，需加强管理'
                            : '亲和力较差，不建议使用'
                      }
                    ]}
                  />
                </View>
              </View>
            </ScrollView>

            <View className={styles.sheetFooter}>
              <Button 
                className={classnames(styles.footerBtn, styles.secondary)}
                onClick={handleCloseDetail}
              >
                关闭
              </Button>
              <Button 
                className={classnames(styles.footerBtn, styles.primary)}
                onClick={() => handleApplyToCurrent(selectedItem)}
              >
                一键复用
              </Button>
            </View>
          </View>
        </View>
      )}

      {showApplySuccess && (
        <View className={styles.applySuccess}>
          <Text className={styles.applySuccessIcon}>✓</Text>
          <Text>已应用到当前规划</Text>
          <Text style={{ fontSize: '24rpx', marginTop: '8rpx', opacity: 0.8 }}>正在跳转...</Text>
        </View>
      )}
    </View>
  );
};

export default ExperienceBasePage;
