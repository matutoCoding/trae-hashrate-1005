import React, { useMemo } from 'react';
import { View, Text } from '@tarojs/components';
import styles from './index.module.scss';
import classnames from 'classnames';

interface ProgressBarProps {
  value: number;
  label?: string;
  showValue?: boolean;
  max?: number;
  colorLevel?: 'high' | 'medium' | 'low' | 'info';
  autoColor?: boolean;
  unit?: string;
  steps?: string[];
  className?: string;
}

const ProgressBar: React.FC<ProgressBarProps> = ({
  value,
  label,
  showValue = true,
  max = 100,
  colorLevel,
  autoColor = true,
  unit = '%',
  steps,
  className
}) => {
  const percentage = Math.min(100, Math.max(0, (value / max) * 100));
  
  const level = useMemo(() => {
    if (colorLevel) return colorLevel;
    if (!autoColor) return 'info';
    if (percentage >= 80) return 'high';
    if (percentage >= 50) return 'medium';
    return 'low';
  }, [percentage, colorLevel, autoColor]);

  const displayValue = unit === '%' ? percentage.toFixed(1) : value.toFixed(1);

  return (
    <View className={classnames(styles.container, className)}>
      <View className={styles.barHeader}>
        {label && <Text className={styles.barLabel}>{label}</Text>}
        {showValue && (
          <Text className={styles.barValue}>
            {displayValue}{unit}
          </Text>
        )}
      </View>
      
      <View className={styles.barTrack}>
        <View
          className={classnames(styles.barFill, styles[level])}
          style={{ width: `${percentage}%` }}
        />
      </View>
      
      {steps && steps.length > 0 && (
        <View className={styles.stepMarkers}>
          {steps.map((step, index) => (
            <Text key={index} className={styles.stepLabel}>{step}</Text>
          ))}
        </View>
      )}
    </View>
  );
};

export default ProgressBar;
