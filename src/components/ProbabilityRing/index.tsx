import React, { useMemo } from 'react';
import { View, Text } from '@tarojs/components';
import styles from './index.module.scss';
import classnames from 'classnames';

interface ProbabilityRingProps {
  value: number;
  label: string;
  description?: string;
  showStatusTag?: boolean;
}

const ProbabilityRing: React.FC<ProbabilityRingProps> = ({
  value,
  label,
  description,
  showStatusTag = true
}) => {
  const level = useMemo(() => {
    if (value >= 85) return 'high';
    if (value >= 70) return 'medium';
    return 'low';
  }, [value]);

  const statusText = useMemo(() => {
    if (value >= 85) return '高置信度';
    if (value >= 70) return '中置信度';
    return '低置信度';
  }, [value]);

  const radius = 116;
  const circumference = 2 * Math.PI * radius;
  const dashOffset = circumference - (value / 100) * circumference;

  return (
    <View className={styles.container}>
      <View className={styles.ringWrapper}>
        <svg className={styles.ringSvg} viewBox="0 0 280 280">
          <circle
            className={styles.ringBg}
            cx="140"
            cy="140"
            r={radius}
          />
          <circle
            className={classnames(styles.ringProgress, styles[level])}
            cx="140"
            cy="140"
            r={radius}
            strokeDasharray={circumference}
            strokeDashoffset={dashOffset}
          />
        </svg>
        <View className={classnames(styles.centerContent, styles[level])}>
          <Text className={styles.probabilityValue}>{value.toFixed(1)}</Text>
          <Text className={styles.probabilityUnit}>%</Text>
        </View>
      </View>
      
      <Text className={styles.label}>{label}</Text>
      
      {description && <Text className={styles.description}>{description}</Text>}
      
      {showStatusTag && (
        <View className={classnames(styles.statusTag, styles[level])}>
          {statusText}
        </View>
      )}
    </View>
  );
};

export default ProbabilityRing;
