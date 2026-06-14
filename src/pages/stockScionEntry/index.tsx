import React, { useState, useMemo, useEffect } from 'react';
import { View, Text, Input, Picker, Button } from '@tarojs/components';
import Taro from '@tarojs/taro';
import styles from './index.module.scss';
import classnames from 'classnames';
import dayjs from 'dayjs';

import { useGraftingStore } from '@/store/useGraftingStore';
import { getStockVarieties, getScionVarieties, checkAffinity, getAffinityText } from '@/utils/affinityChecker';
import { recommendGraftingMethod } from '@/utils/graftingCalculator';
import { mockStocks, mockScions } from '@/data/mockStockScion';
import type { Stock, Scion } from '@/types/grafting';

const StockScionEntryPage: React.FC = () => {
  const { setCurrentStock, setCurrentScion, clearCurrent } = useGraftingStore();

  const [stockVarietyId, setStockVarietyId] = useState<string>('');
  const [stockDiameter, setStockDiameter] = useState<string>('');
  const [stockCollectTime, setStockCollectTime] = useState<string>(dayjs().format('YYYY-MM-DD'));
  const [stockAge, setStockAge] = useState<string>('1');

  const [scionVarietyId, setScionVarietyId] = useState<string>('');
  const [scionDiameter, setScionDiameter] = useState<string>('');
  const [scionCollectTime, setScionCollectTime] = useState<string>(dayjs().format('YYYY-MM-DD'));
  const [scionBudCount, setScionBudCount] = useState<string>('3');
  const [scionBudOrientation, setScionBudOrientation] = useState<'up' | 'left' | 'right'>('up');

  const stockVarieties = useMemo(() => getStockVarieties(), []);
  const scionVarieties = useMemo(() => getScionVarieties(), []);

  const selectedStockVariety = useMemo(() => 
    stockVarieties.find(v => v.id === stockVarietyId),
    [stockVarieties, stockVarietyId]
  );

  const selectedScionVariety = useMemo(() => 
    scionVarieties.find(v => v.id === scionVarietyId),
    [scionVarieties, scionVarietyId]
  );

  const affinityResult = useMemo(() => {
    if (!stockVarietyId || !scionVarietyId) return null;
    return checkAffinity(stockVarietyId, scionVarietyId);
  }, [stockVarietyId, scionVarietyId]);

  const diameterDiff = useMemo(() => {
    if (!stockDiameter || !scionDiameter) return null;
    return Math.abs(parseFloat(stockDiameter) - parseFloat(scionDiameter));
  }, [stockDiameter, scionDiameter]);

  const recommendedMethod = useMemo(() => {
    if (!stockDiameter || !scionDiameter) return null;
    return recommendGraftingMethod(parseFloat(stockDiameter), parseFloat(scionDiameter));
  }, [stockDiameter, scionDiameter]);

  const autoPithDiameter = useMemo(() => {
    if (!selectedStockVariety || !stockDiameter) return null;
    return (parseFloat(stockDiameter) * selectedStockVariety.pithRatio).toFixed(1);
  }, [selectedStockVariety, stockDiameter]);

  const autoCambiumThickness = useMemo(() => {
    if (!selectedStockVariety) return null;
    const activity = selectedStockVariety.cambiumActivity === 'high' ? 1.3 : 
                     selectedStockVariety.cambiumActivity === 'medium' ? 1.0 : 0.8;
    return activity.toFixed(1);
  }, [selectedStockVariety]);

  const scionPithDiameter = useMemo(() => {
    if (!selectedScionVariety || !scionDiameter) return null;
    return (parseFloat(scionDiameter) * selectedScionVariety.pithRatio).toFixed(1);
  }, [selectedScionVariety, scionDiameter]);

  const scionCambiumThickness = useMemo(() => {
    if (!selectedScionVariety) return null;
    const activity = selectedScionVariety.cambiumActivity === 'high' ? 1.2 : 
                     selectedScionVariety.cambiumActivity === 'medium' ? 1.0 : 0.8;
    return activity.toFixed(1);
  }, [selectedScionVariety]);

  const isFormValid = useMemo(() => {
    return !!(
      stockVarietyId && 
      stockDiameter && parseFloat(stockDiameter) >= 3 && parseFloat(stockDiameter) <= 30 &&
      scionVarietyId &&
      scionDiameter && parseFloat(scionDiameter) >= 3 && parseFloat(scionDiameter) <= 20 &&
      scionBudCount && parseInt(scionBudCount) >= 1 && parseInt(scionBudCount) <= 5
    );
  }, [stockVarietyId, stockDiameter, scionVarietyId, scionDiameter, scionBudCount]);

  useEffect(() => {
    clearCurrent();
  }, [clearCurrent]);

  const handleQuickFill = () => {
    const randomStock = mockStocks[Math.floor(Math.random() * mockStocks.length)];
    const randomScion = mockScions[Math.floor(Math.random() * mockScions.length)];

    setStockVarietyId(randomStock.varietyId);
    setStockDiameter(randomStock.diameter.toString());
    setStockCollectTime(randomStock.collectTime);
    setStockAge(randomStock.age.toString());

    setScionVarietyId(randomScion.varietyId);
    setScionDiameter(randomScion.diameter.toString());
    setScionCollectTime(randomScion.collectTime);
    setScionBudCount(randomScion.budCount.toString());
    setScionBudOrientation(randomScion.budOrientation);

    Taro.showToast({ title: '已填充示例数据', icon: 'success' });
    console.log('[StockScionEntry] 快速填充数据:', { stock: randomStock, scion: randomScion });
  };

  const handleNext = () => {
    if (!isFormValid) {
      Taro.showToast({ title: '请填写完整信息', icon: 'none' });
      return;
    }

    if (affinityResult?.warning) {
      Taro.showModal({
        title: '亲和力警告',
        content: affinityResult.message || '该组合亲和力较低，是否继续？',
        confirmText: '继续',
        cancelText: '取消',
        success: (res) => {
          if (res.confirm) {
            saveAndProceed();
          }
        }
      });
      return;
    }

    saveAndProceed();
  };

  const saveAndProceed = () => {
    const stock: Stock = {
      id: `stock-${Date.now()}`,
      diameter: parseFloat(stockDiameter),
      variety: selectedStockVariety?.name || '',
      varietyId: stockVarietyId,
      collectTime: stockCollectTime,
      age: parseInt(stockAge) || 1,
      pithDiameter: parseFloat(autoPithDiameter || '2.5'),
      cambiumThickness: parseFloat(autoCambiumThickness || '1.0'),
    };

    const scion: Scion = {
      id: `scion-${Date.now()}`,
      diameter: parseFloat(scionDiameter),
      variety: selectedScionVariety?.name || '',
      varietyId: scionVarietyId,
      collectTime: scionCollectTime,
      budCount: parseInt(scionBudCount) || 3,
      budOrientation: scionBudOrientation,
      pithDiameter: parseFloat(scionPithDiameter || '2.0'),
      cambiumThickness: parseFloat(scionCambiumThickness || '1.0'),
    };

    setCurrentStock(stock);
    setCurrentScion(scion);

    console.log('[StockScionEntry] 保存砧穗信息:', { stock, scion });

    Taro.switchTab({
      url: '/pages/cutPlanning/index',
      success: () => {
        Taro.showToast({ title: '信息已保存', icon: 'success' });
      },
      fail: (err) => {
        console.error('[StockScionEntry] 跳转失败:', err);
        Taro.showToast({ title: '跳转失败', icon: 'none' });
      }
    });
  };

  const stockVarietyRange = useMemo(() => 
    stockVarieties.map(v => v.name),
    [stockVarieties]
  );

  const scionVarietyRange = useMemo(() => 
    scionVarieties.map(v => v.name),
    [scionVarieties]
  );

  const affinityLevel = affinityResult?.level || 'good';

  return (
    <View className={styles.page}>
      <View className={styles.header}>
        <Text className={styles.title}>砧穗信息录入</Text>
        <Text className={styles.subtitle}>请输入砧木和接穗的详细信息，系统将自动计算最优嫁接方案</Text>
      </View>

      <View className={styles.section}>
        <View className={styles.sectionHeader}>
          <View className={classnames(styles.sectionIcon, styles.stockIcon)}>🌳</View>
          <Text className={styles.sectionTitle}>砧木信息</Text>
        </View>
        
        <View className={styles.formCard}>
          <View className={styles.formItem}>
            <View className={styles.formLabel}>
              <Text>砧木品种<Text className={styles.required}>*</Text></Text>
            </View>
            <Picker
              mode="selector"
              range={stockVarietyRange}
              value={stockVarieties.findIndex(v => v.id === stockVarietyId)}
              onChange={(e) => {
                const idx = parseInt(e.detail.value);
                setStockVarietyId(stockVarieties[idx].id);
                console.log('[StockScionEntry] 选择砧木品种:', stockVarieties[idx]);
              }}
            >
              <View className={classnames(styles.formInput, stockVarietyId && styles.hasValue)}>
                <Text>{selectedStockVariety?.name || '请选择砧木品种'}</Text>
              </View>
            </Picker>
          </View>

          <View className={styles.formItem}>
            <View className={styles.formLabel}>
              <Text>砧木直径<Text className={styles.required}>*</Text></Text>
              {selectedStockVariety && <Text className={styles.autoCalcTag}>推荐: {selectedStockVariety.type}</Text>}
            </View>
            <View className={styles.inputWithUnit}>
              <Input
                className={classnames(styles.formInput, stockDiameter && styles.hasValue)}
                type="digit"
                placeholder="请输入直径 (3-30mm)"
                value={stockDiameter}
                onInput={(e) => setStockDiameter(e.detail.value)}
              />
              <Text className={styles.unit}>mm</Text>
            </View>
          </View>

          <View className={styles.formItem}>
            <View className={styles.formLabel}>
              <Text>采集时间</Text>
            </View>
            <Picker
              mode="date"
              value={stockCollectTime}
              onChange={(e) => setStockCollectTime(e.detail.value)}
            >
              <View className={classnames(styles.formInput, styles.hasValue)}>
                <Text>{stockCollectTime}</Text>
              </View>
            </Picker>
          </View>

          <View className={styles.formItem}>
            <View className={styles.formLabel}>
              <Text>树龄</Text>
            </View>
            <View className={styles.inputWithUnit}>
              <Input
                className={classnames(styles.formInput, stockAge && styles.hasValue)}
                type="number"
                placeholder="请输入树龄"
                value={stockAge}
                onInput={(e) => setStockAge(e.detail.value)}
              />
              <Text className={styles.unit}>年</Text>
            </View>
          </View>

          {selectedStockVariety && autoPithDiameter && (
            <View className={styles.formItem}>
              <View className={styles.formLabel}>
                <Text>髓心直径</Text>
                <Text className={styles.autoCalcTag}>自动计算</Text>
              </View>
              <View className={classnames(styles.formInput, styles.hasValue)}>
                <Text>{autoPithDiameter} mm</Text>
              </View>
            </View>
          )}

          {selectedStockVariety && autoCambiumThickness && (
            <View className={styles.formItem}>
              <View className={styles.formLabel}>
                <Text>形成层厚度</Text>
                <Text className={styles.autoCalcTag}>自动计算</Text>
              </View>
              <View className={classnames(styles.formInput, styles.hasValue)}>
                <Text>{autoCambiumThickness} mm</Text>
              </View>
            </View>
          )}
        </View>
      </View>

      <View className={styles.section}>
        <View className={styles.sectionHeader}>
          <View className={classnames(styles.sectionIcon, styles.scionIcon)}>🌱</View>
          <Text className={styles.sectionTitle}>接穗信息</Text>
        </View>
        
        <View className={styles.formCard}>
          <View className={styles.formItem}>
            <View className={styles.formLabel}>
              <Text>接穗品种<Text className={styles.required}>*</Text></Text>
            </View>
            <Picker
              mode="selector"
              range={scionVarietyRange}
              value={scionVarieties.findIndex(v => v.id === scionVarietyId)}
              onChange={(e) => {
                const idx = parseInt(e.detail.value);
                setScionVarietyId(scionVarieties[idx].id);
                console.log('[StockScionEntry] 选择接穗品种:', scionVarieties[idx]);
              }}
            >
              <View className={classnames(styles.formInput, scionVarietyId && styles.hasValue)}>
                <Text>{selectedScionVariety?.name || '请选择接穗品种'}</Text>
              </View>
            </Picker>
          </View>

          <View className={styles.formItem}>
            <View className={styles.formLabel}>
              <Text>接穗直径<Text className={styles.required}>*</Text></Text>
            </View>
            <View className={styles.inputWithUnit}>
              <Input
                className={classnames(styles.formInput, scionDiameter && styles.hasValue)}
                type="digit"
                placeholder="请输入直径 (3-20mm)"
                value={scionDiameter}
                onInput={(e) => setScionDiameter(e.detail.value)}
              />
              <Text className={styles.unit}>mm</Text>
            </View>
          </View>

          <View className={styles.formItem}>
            <View className={styles.formLabel}>
              <Text>采集时间</Text>
            </View>
            <Picker
              mode="date"
              value={scionCollectTime}
              onChange={(e) => setScionCollectTime(e.detail.value)}
            >
              <View className={classnames(styles.formInput, styles.hasValue)}>
                <Text>{scionCollectTime}</Text>
              </View>
            </Picker>
          </View>

          <View className={styles.formItem}>
            <View className={styles.formLabel}>
              <Text>芽眼数量<Text className={styles.required}>*</Text></Text>
            </View>
            <View className={styles.inputWithUnit}>
              <Input
                className={classnames(styles.formInput, scionBudCount && styles.hasValue)}
                type="number"
                placeholder="请输入芽眼数量 (1-5)"
                value={scionBudCount}
                onInput={(e) => setScionBudCount(e.detail.value)}
              />
              <Text className={styles.unit}>个</Text>
            </View>
          </View>

          <View className={styles.formItem}>
            <View className={styles.formLabel}>
              <Text>芽眼朝向</Text>
            </View>
            <View className={styles.orientationSelector}>
              <Button
                className={classnames(styles.orientationBtn, scionBudOrientation === 'up' && styles.active)}
                onClick={() => setScionBudOrientation('up')}
              >
                朝上 ↑
              </Button>
              <Button
                className={classnames(styles.orientationBtn, scionBudOrientation === 'left' && styles.active)}
                onClick={() => setScionBudOrientation('left')}
              >
                朝左 ←
              </Button>
              <Button
                className={classnames(styles.orientationBtn, scionBudOrientation === 'right' && styles.active)}
                onClick={() => setScionBudOrientation('right')}
              >
                朝右 →
              </Button>
            </View>
          </View>

          {selectedScionVariety && scionPithDiameter && (
            <View className={styles.formItem}>
              <View className={styles.formLabel}>
                <Text>髓心直径</Text>
                <Text className={styles.autoCalcTag}>自动计算</Text>
              </View>
              <View className={classnames(styles.formInput, styles.hasValue)}>
                <Text>{scionPithDiameter} mm</Text>
              </View>
            </View>
          )}

          {selectedScionVariety && scionCambiumThickness && (
            <View className={styles.formItem}>
              <View className={styles.formLabel}>
                <Text>形成层厚度</Text>
                <Text className={styles.autoCalcTag}>自动计算</Text>
              </View>
              <View className={classnames(styles.formInput, styles.hasValue)}>
                <Text>{scionCambiumThickness} mm</Text>
              </View>
            </View>
          )}
        </View>
      </View>

      {diameterDiff !== null && recommendedMethod && (
        <View className={styles.diameterPreview}>
          <View className={styles.previewRow}>
            <Text className={styles.previewLabel}>直径差</Text>
            <Text className={styles.previewValue}>{diameterDiff.toFixed(1)} mm</Text>
          </View>
          <View className={styles.previewRow}>
            <Text className={styles.previewLabel}>推荐嫁接方式</Text>
            <Text className={classnames(styles.previewValue, styles.methodPreview)}>{recommendedMethod.name}</Text>
          </View>
        </View>
      )}

      {affinityResult && (
        <View className={classnames(styles.affinityCard, styles[affinityLevel === 'excellent' ? 'good' : affinityLevel])}>
          <View className={styles.affinityHeader}>
            <Text className={styles.affinityTitle}>砧穗亲和力检测</Text>
            <View className={styles.affinityScore}>
              <Text className={styles.scoreValue}>{affinityResult.score}</Text>
              <View className={styles.scoreLevel}>{getAffinityText(affinityResult.level)}</View>
            </View>
          </View>
          {affinityResult.message && (
            <Text className={styles.affinityMessage}>{affinityResult.message}</Text>
          )}
          {affinityResult.issues && affinityResult.issues.length > 0 && (
            <View className={styles.affinityTips}>
              <Text>常见问题：{affinityResult.issues.join('；')}</Text>
            </View>
          )}
          {affinityResult.recommendations && affinityResult.recommendations.length > 0 && (
            <View className={styles.affinityTips} style={{ marginTop: '16rpx' }}>
              <Text>建议：{affinityResult.recommendations.join('；')}</Text>
            </View>
          )}
        </View>
      )}

      <View className={styles.footer}>
        <Button className={styles.btnSecondary} onClick={handleQuickFill}>
          快速填充
        </Button>
        <Button 
          className={styles.btnPrimary} 
          onClick={handleNext}
          disabled={!isFormValid}
        >
          下一步，规划切口
        </Button>
      </View>
    </View>
  );
};

export default StockScionEntryPage;
