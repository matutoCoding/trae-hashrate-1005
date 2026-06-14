import React from 'react';
import { View, Text } from '@tarojs/components';
import styles from './index.module.scss';
import classnames from 'classnames';

interface DataItem {
  label: string;
  value: string | number;
  highlight?: boolean;
}

interface DataCardProps {
  title: string;
  subtitle?: string;
  data: DataItem[];
  className?: string;
  onClick?: () => void;
  footer?: React.ReactNode;
}

const DataCard: React.FC<DataCardProps> = ({
  title,
  subtitle,
  data,
  className,
  onClick,
  footer
}) => {
  return (
    <View
      className={classnames(styles.card, className)}
      onClick={onClick}
    >
      <View className={styles.cardHeader}>
        <View>
          <Text className={styles.cardTitle}>{title}</Text>
          {subtitle && <Text className={styles.cardSubtitle}>{subtitle}</Text>}
        </View>
      </View>
      
      <View className={styles.cardContent}>
        {data.map((item, index) => (
          <View key={index} className={styles.dataRow}>
            <Text className={styles.dataLabel}>{item.label}</Text>
            <Text className={classnames(styles.dataValue, item.highlight && styles.highlightValue)}>
              {item.value}
            </Text>
          </View>
        ))}
      </View>
      
      {footer && <View className={styles.cardFooter}>{footer}</View>}
    </View>
  );
};

export default DataCard;
