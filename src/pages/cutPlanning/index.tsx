import React, { useState, useMemo, useEffect } from 'react';
import { View, Text, ScrollView, Slider, Button } from '@tarojs/components';
import Taro from '@tarojs/taro';
import styles from './index.module.scss';
import classnames from 'classnames';

import { useGraftingStore } from '@/store/useGraftingStore';
import { GRAFTING_METHODS, generateCutPlan, calculateCutAngle, simulateBinding } from '@/utils/graftingCalculator';
import GraftingVisualizer from '@/components/GraftingVisualizer';
import type { GraftingMethod, CutPlan, BindingSimulation } from '@/types/grafting';

const CutPlanningPage: React.FC = () => {
  const { 
    currentStock, 
    currentScion, 
    currentCutPlan,
    setCurrentCutPlan 
  } = useGraftingStore();

  const [selectedMethod, setSelectedMethod] = useState<GraftingMethod>('cleft');
  const [bindingTension, setBindingTension] = useState<'loose' | 'normal' | 'tight'>('normal');
  const [customAngle, setCustomAngle] = useState<{ stock: number; scion: number } | null>(null);

  useEffect(() => {
    if (currentStock && currentScion) {
      const plan = generateCutPlan(currentStock, currentScion);
      setSelectedMethod(plan.method);
      setCurrentCutPlan(plan);
      console.log('[CutPlanning] 初始化切口方案:', plan);
    }
  }, [currentStock, currentScion, setCurrentCutPlan]);

  const cutPlan = useMemo((): CutPlan | null => {
    if (!currentStock || !currentScion) return null;
    
    const methodInfo = GRAFTING_METHODS.find(m => m.id === selectedMethod) || GRAFTING_METHODS[0];
    const { stockAngle, scionAngle } = calculateCutAngle(
      selectedMethod,
      currentStock.diameter,
      currentScion.diameter
    );

    const stockCutLength = currentStock.diameter / Math.sin((stockAngle * Math.PI) / 180);
    const scionCutLength = currentScion.diameter / Math.sin((scionAngle * Math.PI) / 180);
    const effectiveContactLength = Math.min(stockCutLength, scionCutLength) * 0.85;
    const avgCambiumThickness = (currentStock.cambiumThickness + currentScion.cambiumThickness) / 2;
    const contactArea = effectiveContactLength * avgCambiumThickness * 2;

    const pithRadius = currentScion.pithDiameter / 2;
    const angleRad = (scionAngle * Math.PI) / 180;
    const avoidPithOffset = pithRadius * Math.tan(angleRad / 2) * 0.8;

    const tensionPressure = bindingTension === 'loose' ? 15 : bindingTension === 'tight' ? 40 : 25;

    return {
      method: selectedMethod,
      methodInfo,
      stockCutAngle: customAngle?.stock || stockAngle,
      scionCutAngle: customAngle?.scion || scionAngle,
      stockCutLength: Math.round(stockCutLength * 10) / 10,
      scionCutLength: Math.round(scionCutLength * 10) / 10,
      cambiumContactLength: Math.round(effectiveContactLength * 10) / 10,
      cambiumContactArea: Math.round(contactArea * 10) / 10,
      avoidPithOffset: Math.round(avoidPithOffset * 10) / 10,
      budProtection: currentScion.budOrientation !== 'up',
      bindingTension,
      bindingPressure: tensionPressure
    };
  }, [currentStock, currentScion, selectedMethod, bindingTension, customAngle]);

  const bindingSimulation = useMemo((): BindingSimulation | null => {
    if (!currentStock || !currentScion) return null;
    return simulateBinding(bindingTension, currentStock.diameter, currentScion.diameter);
  }, [currentStock, currentScion, bindingTension]);

  const tensionPosition = useMemo(() => {
    if (bindingTension === 'loose') return 0;
    if (bindingTension === 'tight') return 100;
    return 50;
  }, [bindingTension]);

  const handleMethodSelect = (method: GraftingMethod) => {
    setSelectedMethod(method);
    setCustomAngle(null);
    console.log('[CutPlanning] 切换嫁接方式:', method);
    Taro.showToast({ title: `已选择${GRAFTING_METHODS.find(m => m.id === method)?.name}`, icon: 'none' });
  };

  const handleTensionChange = (value: number) => {
    let tension: 'loose' | 'normal' | 'tight';
    if (value < 33) tension = 'loose';
    else if (value > 66) tension = 'tight';
    else tension = 'normal';
    setBindingTension(tension);
  };

  const handleTensionBtnClick = (tension: 'loose' | 'normal' | 'tight') => {
    setBindingTension(tension);
  };

  const handleSaveAndNext = () => {
    if (!cutPlan) {
      Taro.showToast({ title: '请先录入砧穗信息', icon: 'none' });
      return;
    }

    setCurrentCutPlan(cutPlan);
    console.log('[CutPlanning] 保存切口方案:', cutPlan);

    Taro.switchTab({
      url: '/pages/alignmentEval/index',
      success: () => {
        Taro.showToast({ title: '方案已保存', icon: 'success' });
      },
      fail: (err) => {
        console.error('[CutPlanning] 跳转失败:', err);
        Taro.showToast({ title: '跳转失败', icon: 'none' });
      }
    });
  };

  const handleGoToEntry = () => {
    Taro.switchTab({
      url: '/pages/stockScionEntry/index'
    });
  };

  if (!currentStock || !currentScion) {
    return (
      <View className={styles.page}>
        <View className={styles.emptyState}>
          <Text className={styles.emptyIcon}>🌱</Text>
          <Text className={styles.emptyTitle}>请先录入砧穗信息</Text>
          <Text className={styles.emptyDesc}>
            请先在"砧穗录入"页面填写砧木和接穗的详细信息，系统将为您智能规划最优切口方案
          </Text>
          <Button className={styles.emptyBtn} onClick={handleGoToEntry}>
            去录入砧穗信息
          </Button>
        </View>
      </View>
    );
  }

  return (
    <View className={styles.page}>
      <View className={styles.summaryCard}>
        <View className={styles.summaryItem}>
          <Text className={styles.summaryLabel}>砧木</Text>
          <Text className={classnames(styles.summaryValue, styles.stock)}>
            {currentStock.variety} φ{currentStock.diameter}mm
          </Text>
        </View>
        <View className={styles.summaryDivider} />
        <View className={styles.summaryItem}>
          <Text className={styles.summaryLabel}>接穗</Text>
          <Text className={classnames(styles.summaryValue, styles.scion)}>
            {currentScion.variety} φ{currentScion.diameter}mm
          </Text>
        </View>
      </View>

      <ScrollView scrollY style={{ height: 'calc(100vh - 240rpx)' }}>
        <View className={styles.section}>
          <View className={styles.sectionTitle}>
            <View className={styles.sectionIcon}>✂️</View>
            <Text>选择嫁接方式</Text>
          </View>
          
          <ScrollView scrollX className={styles.methodScroll}>
            {GRAFTING_METHODS.map((method) => (
              <View
                key={method.id}
                className={classnames(styles.methodCard, selectedMethod === method.id && styles.active)}
                onClick={() => handleMethodSelect(method.id)}
              >
                <Text className={styles.methodName}>{method.name}</Text>
                <Text className={styles.methodRange}>
                  直径差 {method.diameterDiffRange[0]}-{method.diameterDiffRange[1]}mm
                </Text>
                <View className={styles.methodBaseRate}>
                  <Text className={styles.rateLabel}>基准成活率</Text>
                  <Text className={styles.rateValue}>{method.survivalRateBase}%</Text>
                </View>
                <View className={classnames(styles.difficultyTag, styles[method.difficulty])}>
                  {method.difficulty === 'easy' ? '简单' : method.difficulty === 'medium' ? '中等' : '较难'}
                </View>
              </View>
            ))}
          </ScrollView>
        </View>

        {cutPlan && (
          <>
            <GraftingVisualizer
              cutPlan={cutPlan}
              stockDiameter={currentStock.diameter}
              scionDiameter={currentScion.diameter}
            />

            <View className={styles.section}>
              <View className={styles.sectionTitle}>
                <View className={styles.sectionIcon}>📐</View>
                <Text>切口参数</Text>
              </View>
              
              <View className={styles.paramsGrid}>
                <View className={styles.paramCard}>
                  <Text className={styles.paramLabel}>砧木切面角度</Text>
                  <Text className={styles.paramValue}>
                    {cutPlan.stockCutAngle}
                    <Text className={styles.paramUnit}>°</Text>
                  </Text>
                </View>
                <View className={styles.paramCard}>
                  <Text className={styles.paramLabel}>接穗切面角度</Text>
                  <Text className={styles.paramValue}>
                    {cutPlan.scionCutAngle}
                    <Text className={styles.paramUnit}>°</Text>
                  </Text>
                </View>
                <View className={styles.paramCard}>
                  <Text className={styles.paramLabel}>砧木切面长度</Text>
                  <Text className={styles.paramValue}>
                    {cutPlan.stockCutLength}
                    <Text className={styles.paramUnit}>mm</Text>
                  </Text>
                </View>
                <View className={styles.paramCard}>
                  <Text className={styles.paramLabel}>接穗切面长度</Text>
                  <Text className={styles.paramValue}>
                    {cutPlan.scionCutLength}
                    <Text className={styles.paramUnit}>mm</Text>
                  </Text>
                </View>
              </View>

              <View className={styles.contactCard}>
                <Text className={styles.contactLabel}>形成层贴合面积</Text>
                <Text className={styles.contactValue}>
                  {cutPlan.cambiumContactArea}
                  <Text className={styles.contactUnit}>mm²</Text>
                </Text>
                <Text className={styles.contactDesc}>
                  贴合长度 {cutPlan.cambiumContactLength}mm，占比 {(cutPlan.cambiumContactLength / Math.min(cutPlan.stockCutLength, cutPlan.scionCutLength) * 100).toFixed(1)}%
                </Text>
              </View>
            </View>

            <View className={styles.section}>
              <View className={styles.sectionTitle}>
                <View className={styles.sectionIcon}>🛡️</View>
                <Text>髓心避让与芽眼保护</Text>
              </View>
              
              <View className={styles.pithCard}>
                <View className={styles.pithRow}>
                  <View className={styles.pithInfo}>
                    <Text className={styles.pithLabel}>髓心避让偏移量</Text>
                    <Text className={styles.pithDesc}>切口向外侧偏移，避开髓心区域</Text>
                  </View>
                  <Text className={styles.pithValue}>{cutPlan.avoidPithOffset} mm</Text>
                </View>
                <View className={styles.pithRow}>
                  <View className={styles.pithInfo}>
                    <View style={{ display: 'flex', alignItems: 'center' }}>
                      <Text className={styles.pithLabel}>芽眼保护</Text>
                      {cutPlan.budProtection && (
                        <View className={styles.budProtection}>需特殊保护</View>
                      )}
                    </View>
                    <Text className={styles.pithDesc}>
                      芽眼朝向：{currentScion.budOrientation === 'up' ? '朝上' : currentScion.budOrientation === 'left' ? '朝左' : '朝右'}
                    </Text>
                  </View>
                  <Text className={styles.pithValue}>
                    {cutPlan.budProtection ? '⚠️ 注意' : '✓ 正常'}
                  </Text>
                </View>
              </View>
            </View>

            <View className={styles.section}>
              <View className={styles.sectionTitle}>
                <View className={styles.sectionIcon}>🔗</View>
                <Text>绑缚参数</Text>
              </View>
              
              <View className={styles.bindingCard}>
                <View className={styles.bindingHeader}>
                  <Text className={styles.bindingTitle}>绑缚松紧度</Text>
                  <Text className={styles.bindingValue}>{cutPlan.bindingPressure} kPa</Text>
                </View>

                <Slider
                  min={0}
                  max={100}
                  value={tensionPosition}
                  step={1}
                  activeColor="#2E7D32"
                  backgroundColor="#E0E0E0"
                  blockSize={24}
                  onChange={(e) => handleTensionChange(e.detail.value)}
                />
                
                <View className={styles.bindingLabels}>
                  <Text className={styles.bindingLabel}>松 (15kPa)</Text>
                  <Text className={styles.bindingLabel}>适中 (25kPa)</Text>
                  <Text className={styles.bindingLabel}>紧 (40kPa)</Text>
                </View>

                <View className={styles.tensionBtns}>
                  <Button
                    className={classnames(styles.tensionBtn, bindingTension === 'loose' && styles.active)}
                    onClick={() => handleTensionBtnClick('loose')}
                  >
                    松绑
                  </Button>
                  <Button
                    className={classnames(styles.tensionBtn, bindingTension === 'normal' && styles.active)}
                    onClick={() => handleTensionBtnClick('normal')}
                  >
                    适中
                  </Button>
                  <Button
                    className={classnames(styles.tensionBtn, bindingTension === 'tight' && styles.active)}
                    onClick={() => handleTensionBtnClick('tight')}
                  >
                    紧绑
                  </Button>
                </View>

                {bindingSimulation && (
                  <View className={styles.simulationResult}>
                    <View className={styles.simRow}>
                      <Text className={styles.simLabel}>愈伤组织生成率</Text>
                      <Text className={classnames(styles.simValue, bindingSimulation.callusGrowthRate >= 80 ? 'good' : 'warning')}>
                        {bindingSimulation.callusGrowthRate}%
                      </Text>
                    </View>
                    <View className={styles.simRow}>
                      <Text className={styles.simLabel}>木质部连接度</Text>
                      <Text className={classnames(styles.simValue, bindingSimulation.xylemConnection >= 80 ? 'good' : 'warning')}>
                        {bindingSimulation.xylemConnection}%
                      </Text>
                    </View>
                    <View className={styles.simRow}>
                      <Text className={styles.simLabel}>韧皮部连接度</Text>
                      <Text className={classnames(styles.simValue, bindingSimulation.phloemConnection >= 80 ? 'good' : 'warning')}>
                        {bindingSimulation.phloemConnection}%
                      </Text>
                    </View>
                    <View className={classnames(
                      styles.recommendation,
                      bindingSimulation.riskLevel === 'medium' && styles.warningRec,
                      bindingSimulation.riskLevel === 'high' && styles.dangerRec
                    )}>
                      💡 {bindingSimulation.recommendation}
                    </View>
                  </View>
                )}
              </View>
            </View>
          </>
        )}
      </ScrollView>

      <View className={styles.footer}>
        <Button className={styles.emptyBtn} onClick={handleSaveAndNext}>
          下一步，评估对位
        </Button>
      </View>
    </View>
  );
};

export default CutPlanningPage;
