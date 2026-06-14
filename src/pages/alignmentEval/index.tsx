import React, { useState, useMemo, useEffect } from 'react';
import { View, Text, ScrollView, Button, Picker } from '@tarojs/components';
import Taro from '@tarojs/taro';
import styles from './index.module.scss';
import classnames from 'classnames';
import dayjs from 'dayjs';

import { useGraftingStore } from '@/store/useGraftingStore';
import { calculateAlignmentResult, simulateBinding, GRAFTING_METHODS } from '@/utils/graftingCalculator';
import { checkAffinity, getAffinityText, getRegions, DEFAULT_REGION } from '@/utils/affinityChecker';
import { getPhenologyWindow, getNextGraftingWindow } from '@/utils/phenologyCalculator';
import ProbabilityRing from '@/components/ProbabilityRing';
import ProgressBar from '@/components/ProgressBar';
import DataCard from '@/components/DataCard';
import type { AlignmentResult, GraftingRecord } from '@/types/grafting';

const AlignmentEvalPage: React.FC = () => {
  const { 
    currentStock, 
    currentScion, 
    currentCutPlan,
    currentAlignment,
    setCurrentAlignment,
    addRecord
  } = useGraftingStore();

  const [region, setRegion] = useState<string>(DEFAULT_REGION);
  const [operator, setOperator] = useState<string>('');
  const [nursery, setNursery] = useState<string>('');

  const alignmentResult = useMemo((): AlignmentResult | null => {
    if (!currentCutPlan || !currentStock || !currentScion) return null;
    
    const affinity = checkAffinity(currentStock.varietyId, currentScion.varietyId);
    return calculateAlignmentResult(currentCutPlan, currentStock, currentScion, affinity.score);
  }, [currentCutPlan, currentStock, currentScion]);

  const phenologyWindow = useMemo(() => {
    return getPhenologyWindow(region);
  }, [region]);

  const nextWindow = useMemo(() => {
    return getNextGraftingWindow(region);
  }, [region]);

  const bindingSimulations = useMemo(() => {
    if (!currentStock || !currentScion) return null;
    return {
      loose: simulateBinding('loose', currentStock.diameter, currentScion.diameter),
      normal: simulateBinding('normal', currentStock.diameter, currentScion.diameter),
      tight: simulateBinding('tight', currentStock.diameter, currentScion.diameter)
    };
  }, [currentStock, currentScion]);

  const affinityInfo = useMemo(() => {
    if (!currentStock || !currentScion) return null;
    return checkAffinity(currentStock.varietyId, currentScion.varietyId);
  }, [currentStock, currentScion]);

  const regions = useMemo(() => getRegions(), []);

  useEffect(() => {
    if (alignmentResult) {
      setCurrentAlignment(alignmentResult);
      console.log('[AlignmentEval] 计算对位评估结果:', alignmentResult);
    }
  }, [alignmentResult, setCurrentAlignment]);

  const handleSaveToLedger = () => {
    if (!currentStock || !currentScion || !currentCutPlan || !alignmentResult) {
      Taro.showToast({ title: '请先完成砧穗录入和切口规划', icon: 'none' });
      return;
    }

    if (!operator.trim()) {
      Taro.showToast({ title: '请输入操作人员', icon: 'none' });
      return;
    }

    if (alignmentResult.affinityWarning) {
      Taro.showModal({
        title: '亲和力警告',
        content: '该组合亲和力较低，成活率可能不理想，确定要保存吗？',
        confirmText: '保存',
        cancelText: '取消',
        success: (res) => {
          if (res.confirm) {
            saveRecord();
          }
        }
      });
      return;
    }

    saveRecord();
  };

  const saveRecord = () => {
    const record: GraftingRecord = {
      id: `record-${Date.now()}`,
      stock: currentStock!,
      scion: currentScion!,
      cutPlan: currentCutPlan!,
      alignmentResult: alignmentResult!,
      graftingDate: dayjs().format('YYYY-MM-DD'),
      operator: operator.trim(),
      nursery: nursery.trim() || '默认苗圃',
      healingProgress: 0,
      status: 'grafted',
      checkRecords: []
    };

    addRecord(record);
    console.log('[AlignmentEval] 保存到台账:', record);

    Taro.showModal({
      title: '保存成功',
      content: '嫁接记录已保存到成活台账，是否跳转到台账页面查看？',
      confirmText: '去查看',
      cancelText: '继续',
      success: (res) => {
        if (res.confirm) {
          Taro.switchTab({
            url: '/pages/survivalLedger/index'
          });
        }
      }
    });
  };

  const handleGoToPlanning = () => {
    Taro.switchTab({
      url: '/pages/cutPlanning/index'
    });
  };

  const handleGoToEntry = () => {
    Taro.switchTab({
      url: '/pages/stockScionEntry/index'
    });
  };

  if (!currentStock || !currentScion || !currentCutPlan) {
    return (
      <View className={styles.page}>
        <View className={styles.emptyState}>
          <Text className={styles.emptyIcon}>📊</Text>
          <Text className={styles.emptyTitle}>请先完成砧穗录入和切口规划</Text>
          <Text className={styles.emptyDesc}>
            请先在"砧穗录入"页面填写砧穗信息，然后在"切口规划"页面完成方案设计，系统将为您进行对位评估和成活预测
          </Text>
          <View style={{ display: 'flex', gap: '24rpx', marginTop: '48rpx' }}>
            <Button className={styles.emptyBtn} onClick={handleGoToEntry}>
              去录入砧穗
            </Button>
            <Button className={styles.emptyBtn} onClick={handleGoToPlanning}>
              去规划切口
            </Button>
          </View>
        </View>
      </View>
    );
  }

  const affinityClass = affinityInfo?.level === 'poor' ? 'danger' : 
                        affinityInfo?.level === 'fair' ? 'warning' : 'good';

  return (
    <View className={styles.page}>
      <View className={styles.probabilitySection}>
        {alignmentResult && (
          <ProbabilityRing
            value={alignmentResult.survivalProbability}
            label="成活概率预测"
            description={alignmentResult.confidenceLevel === 'high' ? '预测成活率高，可放心嫁接' : 
                        alignmentResult.confidenceLevel === 'medium' ? '成活率中等，建议加强管理' : 
                        '成活率较低，建议更换砧穗组合'}
          />
        )}
      </View>

      <ScrollView scrollY style={{ height: 'calc(100vh - 480rpx)' }}>
        {alignmentResult && (
          <View className={styles.section}>
            <View className={styles.sectionTitle}>
              <View className={styles.sectionIcon}>🎯</View>
              <Text>形成层对位评估</Text>
              <View className={classnames(styles.statusBadge, alignmentResult.meetsRequirement ? 'success' : 'error')}>
                {alignmentResult.meetsRequirement ? '✓ 达成活要求' : '✗ 未达成活要求'}
              </View>
            </View>
            
            <View className={styles.alignmentCard}>
              <View className={styles.progressItem}>
                <ProgressBar
                  value={alignmentResult.contactAreaRatio}
                  label="形成层接触面积占比"
                  autoColor={true}
                />
              </View>
              <View className={styles.progressItem}>
                <ProgressBar
                  value={alignmentResult.cambiumOverlap}
                  label="形成层重叠度"
                  colorLevel="info"
                  autoColor={false}
                />
              </View>
              <View className={styles.progressItem}>
                <ProgressBar
                  value={alignmentResult.contactArea}
                  label="实际接触面积"
                  max={alignmentResult.contactArea / (alignmentResult.contactAreaRatio / 100)}
                  unit="mm²"
                  colorLevel="info"
                  autoColor={false}
                />
              </View>

              <View className={styles.areaComparison}>
                <View className={styles.areaItem}>
                  <Text className={styles.areaLabel}>实际接触面积</Text>
                  <Text className={styles.areaValue}>
                    {alignmentResult.contactArea}
                    <Text className={styles.areaUnit}>mm²</Text>
                  </Text>
                </View>
                <Text className={styles.areaArrow}>→</Text>
                <View className={styles.areaItem}>
                  <Text className={styles.areaLabel}>最小需求面积</Text>
                  <Text className={styles.areaValue}>
                    {alignmentResult.minRequiredArea}
                    <Text className={styles.areaUnit}>mm²</Text>
                  </Text>
                </View>
              </View>

              <View className={styles.detailsGrid}>
                <View className={styles.detailCard}>
                  <Text className={styles.detailLabel}>错位量</Text>
                  <Text className={styles.detailValue}>
                    {alignmentResult.misalignment}
                    <Text className={styles.detailUnit}>mm</Text>
                  </Text>
                </View>
                <View className={styles.detailCard}>
                  <Text className={styles.detailLabel}>形成层重叠</Text>
                  <Text className={styles.detailValue}>
                    {alignmentResult.cambiumOverlap}
                    <Text className={styles.detailUnit}>%</Text>
                  </Text>
                </View>
              </View>
            </View>
          </View>
        )}

        {affinityInfo && (
          <View className={styles.section}>
            <View className={styles.sectionTitle}>
              <View className={styles.sectionIcon}>🔗</View>
              <Text>砧穗亲和力</Text>
            </View>
            
            <View className={classnames(styles.affinityCard, styles[affinityClass])}>
              <View className={styles.affinityHeader}>
                <Text className={styles.affinityTitle}>
                  {currentStock.variety} × {currentScion.variety}
                </Text>
                <View style={{ display: 'flex', alignItems: 'center', gap: '16rpx' }}>
                  <Text className={styles.affinityScore}>{affinityInfo.score}</Text>
                  <View className={styles.affinityLevel}>{getAffinityText(affinityInfo.level)}</View>
                </View>
              </View>
              
              {affinityInfo.message && (
                <Text className={styles.affinityMessage}>{affinityInfo.message}</Text>
              )}
              
              {affinityInfo.issues && affinityInfo.issues.length > 0 && (
                <View className={styles.affinityTips}>
                  <Text>⚠️ 常见问题：{affinityInfo.issues.join('；')}</Text>
                </View>
              )}
              
              {affinityInfo.recommendations && affinityInfo.recommendations.length > 0 && (
                <View className={styles.affinityTips} style={{ marginTop: '16rpx' }}>
                  <Text>💡 建议：{affinityInfo.recommendations.join('；')}</Text>
                </View>
              )}
            </View>
          </View>
        )}

        <View className={styles.section}>
          <View className={styles.sectionTitle}>
            <View className={styles.sectionIcon}>📅</View>
            <Text>物候期窗口</Text>
            <Picker
              mode="selector"
              range={regions}
              value={regions.indexOf(region)}
              onChange={(e) => {
                const idx = parseInt(e.detail.value);
                setRegion(regions[idx]);
              }}
            >
              <View className={styles.regionPicker}>{region} ▼</View>
            </Picker>
          </View>
          
          <View className={styles.phenologyCard}>
            <View className={styles.phenologyHeader}>
              <Text className={styles.phenologyTitle}>最佳嫁接时间</Text>
              <View className={styles.phaseBadge}>{phenologyWindow.currentPhase}</View>
            </View>

            <View className={styles.dateRange}>
              <View className={styles.dateItem}>
                <Text className={styles.dateLabel}>开始</Text>
                <Text className={styles.dateValue}>{phenologyWindow.bestStartDate.slice(5)}</Text>
              </View>
              <Text className={styles.dateArrow}>→</Text>
              <View className={styles.dateItem}>
                <Text className={styles.dateLabel}>结束</Text>
                <Text className={styles.dateValue}>{phenologyWindow.bestEndDate.slice(5)}</Text>
              </View>
            </View>

            <View className={styles.daysRemaining}>
              <Text className={styles.daysNumber}>
                {phenologyWindow.daysRemaining > 0 ? phenologyWindow.daysRemaining : nextWindow.daysToWait}
              </Text>
              <Text className={styles.daysLabel}>
                {phenologyWindow.daysRemaining > 0 ? '天后结束' : '天后开始'}
              </Text>
            </View>

            <View className={styles.conditions}>
              <View className={styles.conditionItem}>
                <Text className={styles.condLabel}>适宜温度</Text>
                <Text className={styles.condValue}>
                  {phenologyWindow.temperatureRange[0]}-{phenologyWindow.temperatureRange[1]}°C
                </Text>
              </View>
              <View className={styles.conditionItem}>
                <Text className={styles.condLabel}>适宜湿度</Text>
                <Text className={styles.condValue}>
                  {phenologyWindow.humidityRange[0]}-{phenologyWindow.humidityRange[1]}%
                </Text>
              </View>
            </View>

            <View className={styles.tipsList}>
              {phenologyWindow.tips.map((tip, idx) => (
                <Text key={idx} className={styles.tipItem}>{tip}</Text>
              ))}
            </View>
          </View>
        </View>

        {bindingSimulations && (
          <View className={styles.section}>
            <View className={styles.sectionTitle}>
              <View className={styles.sectionIcon}>🔗</View>
              <Text>绑缚方案对比</Text>
            </View>
            
            <View className={styles.bindingComparison}>
              <View className={classnames(styles.bindingOption, styles.loose, currentCutPlan.bindingTension === 'loose' && styles.active)}>
                <Text className={styles.optionTitle}>松绑</Text>
                <Text className={styles.optionValue}>
                  {bindingSimulations.loose.pressureKPa}
                  <Text className={styles.optionUnit}>kPa</Text>
                </Text>
                <Text className={classnames(styles.optionRate, bindingSimulations.loose.callusGrowthRate >= 80 ? styles.rateGood : styles.rateWarn)}>
                  愈伤 {bindingSimulations.loose.callusGrowthRate}%
                </Text>
              </View>
              <View className={classnames(styles.bindingOption, styles.normal, currentCutPlan.bindingTension === 'normal' && styles.active)}>
                <Text className={styles.optionTitle}>适中</Text>
                <Text className={styles.optionValue}>
                  {bindingSimulations.normal.pressureKPa}
                  <Text className={styles.optionUnit}>kPa</Text>
                </Text>
                <Text className={classnames(styles.optionRate, bindingSimulations.normal.callusGrowthRate >= 80 ? styles.rateGood : styles.rateWarn)}>
                  愈伤 {bindingSimulations.normal.callusGrowthRate}%
                </Text>
              </View>
              <View className={classnames(styles.bindingOption, styles.tight, currentCutPlan.bindingTension === 'tight' && styles.active)}>
                <Text className={styles.optionTitle}>紧绑</Text>
                <Text className={styles.optionValue}>
                  {bindingSimulations.tight.pressureKPa}
                  <Text className={styles.optionUnit}>kPa</Text>
                </Text>
                <Text className={classnames(styles.optionRate, bindingSimulations.tight.callusGrowthRate >= 80 ? styles.rateGood : styles.rateWarn)}>
                  愈伤 {bindingSimulations.tight.callusGrowthRate}%
                </Text>
              </View>
            </View>
          </View>
        )}

        <View className={styles.section}>
          <DataCard
            title="嫁接方案摘要"
            subtitle={`${currentStock.variety} × ${currentScion.variety}`}
            data={[
              { label: '嫁接方式', value: currentCutPlan.methodInfo.name },
              { label: '砧木直径', value: `${currentStock.diameter} mm` },
              { label: '接穗直径', value: `${currentScion.diameter} mm` },
              { label: '切面角度', value: `${currentCutPlan.stockCutAngle}° / ${currentCutPlan.scionCutAngle}°` },
              { label: '贴合面积', value: `${currentCutPlan.cambiumContactArea} mm²` },
              { label: '绑缚压力', value: `${currentCutPlan.bindingPressure} kPa` },
            ]}
          />
        </View>

        <View className={styles.section}>
          <View className={styles.sectionTitle}>
            <View className={styles.sectionIcon}>📝</View>
            <Text>记录信息</Text>
          </View>
          
          <View className={styles.alignmentCard}>
            <View className={styles.progressItem}>
              <Text className={styles.areaLabel}>操作人员</Text>
              <input 
                className={classnames(styles.optionTitle, styles.detailValue)}
                placeholder="请输入操作人员姓名"
                value={operator}
                onInput={(e) => setOperator(e.detail.value)}
              />
            </View>
            <View className={styles.progressItem}>
              <Text className={styles.areaLabel}>苗圃位置</Text>
              <input 
                className={classnames(styles.optionTitle, styles.detailValue)}
                placeholder="请输入苗圃位置（选填）"
                value={nursery}
                onInput={(e) => setNursery(e.detail.value)}
              />
            </View>
          </View>
        </View>
      </ScrollView>

      <View className={styles.footer}>
        <Button className={styles.btnSecondary} onClick={handleGoToPlanning}>
          重新规划
        </Button>
        <Button className={styles.btnPrimary} onClick={handleSaveToLedger}>
          保存到台账
        </Button>
      </View>
    </View>
  );
};

export default AlignmentEvalPage;
