import React, { useState, useMemo, useEffect } from 'react';
import { View, Text, ScrollView, Button, Picker } from '@tarojs/components';
import Taro, { useDidShow } from '@tarojs/taro';
import styles from './index.module.scss';
import classnames from 'classnames';
import dayjs from 'dayjs';

import { useGraftingStore } from '@/store/useGraftingStore';
import { mockLedgerRecords } from '@/data/mockLedger';
import { getStatusText } from '@/utils/graftingCalculator';
import ProbabilityRing from '@/components/ProbabilityRing';
import ProgressBar from '@/components/ProgressBar';
import type { GraftingRecord, HealingCheck } from '@/types/grafting';

const STATUS_FILTERS = [
  { key: 'all', label: '全部' },
  { key: 'grafted', label: '已嫁接' },
  { key: 'healing', label: '愈合中' },
  { key: 'survived', label: '已成活' },
  { key: 'dead', label: '已死亡' }
];

const SurvivalLedgerPage: React.FC = () => {
  const { records, updateRecord, addRecord } = useGraftingStore();

  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [varietyFilter, setVarietyFilter] = useState<string>('all');
  const [selectedRecord, setSelectedRecord] = useState<GraftingRecord | null>(null);
  const [showDetail, setShowDetail] = useState<boolean>(false);
  const [showAddCheck, setShowAddCheck] = useState<boolean>(false);

  const [checkDate, setCheckDate] = useState<string>(dayjs().format('YYYY-MM-DD'));
  const [callusFormation, setCallusFormation] = useState<string>('');
  const [budCondition, setBudCondition] = useState<'good' | 'normal' | 'bad'>('normal');
  const [leafCount, setLeafCount] = useState<string>('');
  const [shootLength, setShootLength] = useState<string>('');
  const [checkNotes, setCheckNotes] = useState<string>('');

  useEffect(() => {
    if (records.length === 0) {
      mockLedgerRecords.forEach(record => {
        addRecord(record);
      });
      console.log('[SurvivalLedger] 初始化Mock台账数据');
    }
  }, [records.length, addRecord]);

  useDidShow(() => {
    console.log('[SurvivalLedger] 页面显示，记录数:', records.length);
  });

  const allVarieties = useMemo(() => {
    const varieties = new Set<string>();
    records.forEach(r => {
      varieties.add(r.stock.variety);
      varieties.add(r.scion.variety);
    });
    return Array.from(varieties);
  }, [records]);

  const filteredRecords = useMemo(() => {
    return records.filter(r => {
      if (statusFilter !== 'all' && r.status !== statusFilter) return false;
      if (varietyFilter !== 'all' && 
          r.stock.variety !== varietyFilter && 
          r.scion.variety !== varietyFilter) return false;
      return true;
    });
  }, [records, statusFilter, varietyFilter]);

  const stats = useMemo(() => {
    const total = records.length;
    const survived = records.filter(r => r.status === 'survived').length;
    const dead = records.filter(r => r.status === 'dead').length;
    const healing = records.filter(r => r.status === 'healing' || r.status === 'grafted').length;
    const survivalRate = total > 0 ? ((survived / (survived + dead)) * 100).toFixed(1) : '0.0';
    
    const healingRecords = records.filter(r => r.checkRecords.length > 0);
    const avgHealingDays = healingRecords.length > 0 
      ? Math.round(healingRecords.reduce((sum, r) => {
          if (r.checkRecords.length > 0) {
            const start = dayjs(r.graftingDate);
            const end = dayjs(r.checkRecords[r.checkRecords.length - 1].date);
            return sum + end.diff(start, 'day');
          }
          return sum;
        }, 0) / healingRecords.length)
      : 0;

    return { total, survived, healing, dead, survivalRate, avgHealingDays };
  }, [records]);

  const handleViewDetail = (record: GraftingRecord) => {
    setSelectedRecord(record);
    setShowDetail(true);
  };

  const handleCloseDetail = () => {
    setShowDetail(false);
    setSelectedRecord(null);
  };

  const handleAddCheck = (record: GraftingRecord) => {
    setSelectedRecord(record);
    setCheckDate(dayjs().format('YYYY-MM-DD'));
    setCallusFormation('');
    setBudCondition('normal');
    setLeafCount('');
    setShootLength('');
    setCheckNotes('');
    setShowAddCheck(true);
  };

  const handleSaveCheck = () => {
    if (!selectedRecord) return;

    if (!callusFormation || isNaN(parseFloat(callusFormation))) {
      Taro.showToast({ title: '请输入愈伤组织形成率', icon: 'none' });
      return;
    }

    const callus = parseFloat(callusFormation);
    if (callus < 0 || callus > 100) {
      Taro.showToast({ title: '愈伤率应在0-100之间', icon: 'none' });
      return;
    }

    const newCheck: HealingCheck = {
      id: `check-${Date.now()}`,
      date: checkDate,
      callusFormation: callus,
      budCondition: budCondition,
      leafCount: parseInt(leafCount) || 0,
      shootLength: parseFloat(shootLength) || 0,
      notes: checkNotes.trim() || undefined
    };

    const newCheckRecords = [...selectedRecord.checkRecords, newCheck];
    const maxCallus = Math.max(...newCheckRecords.map(c => c.callusFormation));
    
    let newStatus: GraftingRecord['status'] = selectedRecord.status;
    if (maxCallus >= 95 && budCondition === 'good') {
      newStatus = 'survived';
    } else if (callus === 0 && budCondition === 'bad' && newCheckRecords.length >= 3) {
      newStatus = 'dead';
    } else if (maxCallus > 0) {
      newStatus = 'healing';
    }

    const updates: Partial<GraftingRecord> = {
      checkRecords: newCheckRecords,
      healingProgress: maxCallus,
      status: newStatus,
      finalSurvival: newStatus === 'survived' ? true : (newStatus === 'dead' ? false : undefined),
      survivalDays: newStatus === 'survived' 
        ? dayjs(checkDate).diff(dayjs(selectedRecord.graftingDate), 'day') 
        : undefined
    };

    updateRecord(selectedRecord.id, updates);
    setShowAddCheck(false);
    
    Taro.showToast({
      title: '检查记录已保存',
      icon: 'success'
    });

    console.log('[SurvivalLedger] 新增检查记录:', newCheck);
  };

  const handleGoToEntry = () => {
    Taro.switchTab({
      url: '/pages/stockScionEntry/index'
    });
  };

  const getBudConditionText = (condition: string) => {
    const map: Record<string, string> = {
      good: '良好',
      normal: '一般',
      bad: '较差'
    };
    return map[condition] || condition;
  };

  const getVarietyOptions = () => {
    const options = ['全部品种', ...allVarieties];
    return options;
  };

  return (
    <View className={styles.page}>
      <View className={styles.statsSection}>
        <View className={classnames(styles.statCard, styles.highlight)}>
          <Text className={styles.statValue}>
            {stats.total}
            <Text className={styles.statUnit}>株</Text>
          </Text>
          <Text className={styles.statLabel}>总株数</Text>
        </View>
        <View className={styles.statCard}>
          <Text className={styles.statValue}>
            {stats.survivalRate}
            <Text className={styles.statUnit}>%</Text>
          </Text>
          <Text className={styles.statLabel}>成活率</Text>
        </View>
        <View className={styles.statCard}>
          <Text className={styles.statValue}>
            {stats.avgHealingDays}
            <Text className={styles.statUnit}>天</Text>
          </Text>
          <Text className={styles.statLabel}>平均愈合</Text>
        </View>
      </View>

      <View className={styles.filterSection}>
        <View className={styles.filterRow}>
          {STATUS_FILTERS.map(filter => (
            <View
              key={filter.key}
              className={classnames(styles.filterTag, statusFilter === filter.key && styles.active)}
              onClick={() => setStatusFilter(filter.key)}
            >
              {filter.label}
            </View>
          ))}
        </View>
        <View className={styles.filterRow}>
          <Picker
            mode="selector"
            range={getVarietyOptions()}
            value={varietyFilter === 'all' ? 0 : allVarieties.indexOf(varietyFilter) + 1}
            onChange={(e) => {
              const idx = parseInt(e.detail.value);
              setVarietyFilter(idx === 0 ? 'all' : getVarietyOptions()[idx]);
            }}
          >
            <View className={styles.filterPicker}>
              {varietyFilter === 'all' ? '全部品种' : varietyFilter} ▼
            </View>
          </Picker>
        </View>
      </View>

      {filteredRecords.length === 0 ? (
        <View className={styles.emptyState}>
          <Text className={styles.emptyIcon}>📋</Text>
          <Text className={styles.emptyTitle}>暂无嫁接记录</Text>
          <Text className={styles.emptyDesc}>
            {records.length === 0 
              ? '还没有任何嫁接记录，快去录入砧穗信息并完成嫁接规划吧！'
              : '没有符合筛选条件的记录，请调整筛选条件'
            }
          </Text>
          {records.length === 0 && (
            <Button className={styles.emptyBtn} onClick={handleGoToEntry}>
              去录入砧穗
            </Button>
          )}
        </View>
      ) : (
        <ScrollView scrollY style={{ height: 'calc(100vh - 420rpx)' }}>
          <View className={styles.listSection}>
            {filteredRecords.map(record => (
              <View 
                key={record.id} 
                className={styles.recordCard}
                onClick={() => handleViewDetail(record)}
              >
                <View className={styles.recordHeader}>
                  <View className={styles.recordTitle}>
                    <Text className={styles.comboText}>
                      {record.stock.variety} × {record.scion.variety}
                    </Text>
                    <Text className={styles.metaText}>
                      {record.cutPlan.methodInfo.name} · {record.graftingDate} · {record.operator}
                    </Text>
                  </View>
                  <View className={classnames(styles.statusBadge, styles[record.status])}>
                    {getStatusText(record.status)}
                  </View>
                </View>

                <View className={styles.recordBody}>
                  <View className={styles.probabilityWrap}>
                    <ProbabilityRing
                      value={record.alignmentResult.survivalProbability}
                      size={140}
                      strokeWidth={12}
                      showLabel={false}
                    />
                  </View>
                  <View className={styles.recordInfo}>
                    <View className={styles.infoRow}>
                      <Text className={styles.infoLabel}>砧/穗直径</Text>
                      <Text className={styles.infoValue}>
                        {record.stock.diameter} / {record.scion.diameter} mm
                      </Text>
                    </View>
                    <View className={styles.infoRow}>
                      <Text className={styles.infoLabel}>贴合面积</Text>
                      <Text className={styles.infoValue}>
                        {record.cutPlan.cambiumContactArea} mm²
                      </Text>
                    </View>
                    <View className={styles.infoRow}>
                      <Text className={styles.infoLabel}>苗圃位置</Text>
                      <Text className={styles.infoValue}>{record.nursery}</Text>
                    </View>
                  </View>
                </View>

                <View className={styles.progressWrap}>
                  <ProgressBar
                    value={record.healingProgress}
                    label="愈合进度"
                    autoColor={true}
                  />
                </View>

                {record.alignmentResult.affinityWarning && (
                  <View className={styles.affinityWarn}>
                    <Text className={styles.warnIcon}>⚠️</Text>
                    <Text className={styles.warnText}>
                      {record.alignmentResult.affinityWarningMsg || '砧穗亲和力较低'}
                    </Text>
                  </View>
                )}

                <View className={styles.recordFooter}>
                  <Text className={styles.checkCount}>
                    已有 <Text className={styles.count}>{record.checkRecords.length}</Text> 次检查
                  </Text>
                  <View className={styles.actionBtns} onClick={(e) => e.stopPropagation()}>
                    <Button 
                      className={classnames(styles.actionBtn, styles.primary)}
                      onClick={() => handleAddCheck(record)}
                    >
                      + 检查
                    </Button>
                  </View>
                </View>
              </View>
            ))}
          </View>
        </ScrollView>
      )}

      {showDetail && selectedRecord && (
        <View className={styles.detailMask} onClick={handleCloseDetail}>
          <View className={styles.detailSheet} onClick={(e) => e.stopPropagation()}>
            <View className={styles.sheetHeader}>
              <Text className={styles.sheetTitle}>嫁接详情</Text>
              <View className={styles.closeBtn} onClick={handleCloseDetail}>×</View>
            </View>

            <ScrollView scrollY className={styles.sheetContent}>
              <View className={styles.detailSection}>
                <View className={styles.detailSectionTitle}>
                  <View className={styles.sectionIcon}>🌳</View>
                  <Text>砧穗信息</Text>
                </View>
                <View className={styles.detailGrid}>
                  <View className={styles.detailItem}>
                    <Text className={styles.detailItemLabel}>砧木品种</Text>
                    <Text className={styles.detailItemValue}>{selectedRecord.stock.variety}</Text>
                  </View>
                  <View className={styles.detailItem}>
                    <Text className={styles.detailItemLabel}>砧木直径</Text>
                    <Text className={styles.detailItemValue}>{selectedRecord.stock.diameter} mm</Text>
                  </View>
                  <View className={styles.detailItem}>
                    <Text className={styles.detailItemLabel}>接穗品种</Text>
                    <Text className={styles.detailItemValue}>{selectedRecord.scion.variety}</Text>
                  </View>
                  <View className={styles.detailItem}>
                    <Text className={styles.detailItemLabel}>接穗直径</Text>
                    <Text className={styles.detailItemValue}>{selectedRecord.scion.diameter} mm</Text>
                  </View>
                  <View className={styles.detailItem}>
                    <Text className={styles.detailItemLabel}>嫁接方式</Text>
                    <Text className={styles.detailItemValue}>{selectedRecord.cutPlan.methodInfo.name}</Text>
                  </View>
                  <View className={styles.detailItem}>
                    <Text className={styles.detailItemLabel}>嫁接日期</Text>
                    <Text className={styles.detailItemValue}>{selectedRecord.graftingDate}</Text>
                  </View>
                </View>
              </View>

              <View className={styles.detailSection}>
                <View className={styles.detailSectionTitle}>
                  <View className={styles.sectionIcon}>📊</View>
                  <Text>成活评估</Text>
                </View>
                <View className={styles.detailGrid}>
                  <View className={styles.detailItem}>
                    <Text className={styles.detailItemLabel}>成活概率</Text>
                    <Text className={styles.detailItemValue}>{selectedRecord.alignmentResult.survivalProbability}%</Text>
                  </View>
                  <View className={styles.detailItem}>
                    <Text className={styles.detailItemLabel}>接触面积</Text>
                    <Text className={styles.detailItemValue}>{selectedRecord.alignmentResult.contactArea} mm²</Text>
                  </View>
                  <View className={styles.detailItem}>
                    <Text className={styles.detailItemLabel}>亲和力评分</Text>
                    <Text className={styles.detailItemValue}>{selectedRecord.alignmentResult.affinityScore}分</Text>
                  </View>
                  <View className={styles.detailItem}>
                    <Text className={styles.detailItemLabel}>当前状态</Text>
                    <Text className={styles.detailItemValue}>{getStatusText(selectedRecord.status)}</Text>
                  </View>
                </View>
              </View>

              <View className={styles.detailSection}>
                <View className={styles.detailSectionTitle}>
                  <View className={styles.sectionIcon}>📝</View>
                  <Text>愈合检查记录</Text>
                </View>
                {selectedRecord.checkRecords.length === 0 ? (
                  <Text style={{ color: '#86909C', textAlign: 'center', padding: '40rpx' }}>
                    暂无检查记录
                  </Text>
                ) : (
                  <View className={styles.timeline}>
                    {[...selectedRecord.checkRecords].reverse().map((check, idx) => (
                      <View 
                        key={check.id} 
                        className={classnames(styles.timelineItem, styles[check.budCondition])}
                      >
                        <Text className={styles.timelineDate}>{check.date}</Text>
                        <View className={styles.timelineContent}>
                          <View className={styles.timelineRow}>
                            <Text className={styles.timelineLabel}>愈伤组织</Text>
                            <Text className={styles.timelineValue}>{check.callusFormation}%</Text>
                          </View>
                          <View className={styles.timelineRow}>
                            <Text className={styles.timelineLabel}>芽眼状态</Text>
                            <View className={classnames(styles.budConditionTag, styles[check.budCondition])}>
                              {getBudConditionText(check.budCondition)}
                            </View>
                          </View>
                          <View className={styles.timelineRow}>
                            <Text className={styles.timelineLabel}>叶片数</Text>
                            <Text className={styles.timelineValue}>{check.leafCount} 片</Text>
                          </View>
                          <View className={styles.timelineRow}>
                            <Text className={styles.timelineLabel}>新梢长度</Text>
                            <Text className={styles.timelineValue}>{check.shootLength} cm</Text>
                          </View>
                          {check.notes && (
                            <Text className={styles.timelineNotes}>备注：{check.notes}</Text>
                          )}
                        </View>
                      </View>
                    ))}
                  </View>
                )}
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
                onClick={() => {
                  handleCloseDetail();
                  setTimeout(() => handleAddCheck(selectedRecord), 300);
                }}
              >
                新增检查
              </Button>
            </View>
          </View>
        </View>
      )}

      {showAddCheck && selectedRecord && (
        <View className={styles.addCheckMask} onClick={() => setShowAddCheck(false)}>
          <View className={styles.addCheckSheet} onClick={(e) => e.stopPropagation()}>
            <Text className={styles.formTitle}>新增愈合检查</Text>
            
            <View className={styles.formItem}>
              <Text className={styles.formLabel}>检查日期</Text>
              <Picker
                mode="date"
                value={checkDate}
                onChange={(e) => setCheckDate(e.detail.value)}
              >
                <View className={styles.formInput}>{checkDate} ▼</View>
              </Picker>
            </View>

            <View className={styles.formItem}>
              <Text className={styles.formLabel}>愈伤组织形成率 (%)</Text>
              <input
                className={styles.formInput}
                type="digit"
                placeholder="请输入0-100的数值"
                value={callusFormation}
                onInput={(e) => setCallusFormation(e.detail.value)}
              />
            </View>

            <View className={styles.formItem}>
              <Text className={styles.formLabel}>芽眼状态</Text>
              <View className={styles.conditionOptions}>
                <View
                  className={classnames(styles.conditionOption, budCondition === 'good' && styles.active, styles.good)}
                  onClick={() => setBudCondition('good')}
                >
                  良好
                </View>
                <View
                  className={classnames(styles.conditionOption, budCondition === 'normal' && styles.active, styles.normal)}
                  onClick={() => setBudCondition('normal')}
                >
                  一般
                </View>
                <View
                  className={classnames(styles.conditionOption, budCondition === 'bad' && styles.active, styles.bad)}
                  onClick={() => setBudCondition('bad')}
                >
                  较差
                </View>
              </View>
            </View>

            <View className={styles.formItem}>
              <Text className={styles.formLabel}>叶片数</Text>
              <input
                className={styles.formInput}
                type="number"
                placeholder="请输入叶片数量"
                value={leafCount}
                onInput={(e) => setLeafCount(e.detail.value)}
              />
            </View>

            <View className={styles.formItem}>
              <Text className={styles.formLabel}>新梢长度 (cm)</Text>
              <input
                className={styles.formInput}
                type="digit"
                placeholder="请输入新梢长度"
                value={shootLength}
                onInput={(e) => setShootLength(e.detail.value)}
              />
            </View>

            <View className={styles.formItem}>
              <Text className={styles.formLabel}>备注</Text>
              <textarea
                className={styles.formTextarea}
                placeholder="请输入备注信息（选填）"
                value={checkNotes}
                onInput={(e) => setCheckNotes(e.detail.value)}
              />
            </View>

            <View className={styles.formBtns}>
              <Button 
                className={classnames(styles.formBtn, styles.cancel)}
                onClick={() => setShowAddCheck(false)}
              >
                取消
              </Button>
              <Button 
                className={classnames(styles.formBtn, styles.confirm)}
                onClick={handleSaveCheck}
              >
                保存
              </Button>
            </View>
          </View>
        </View>
      )}
    </View>
  );
};

export default SurvivalLedgerPage;
