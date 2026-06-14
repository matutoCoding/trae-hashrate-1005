import React, { useMemo } from 'react';
import { View, Text } from '@tarojs/components';
import styles from './index.module.scss';
import type { CutPlan } from '@/types/grafting';

interface GraftingVisualizerProps {
  cutPlan: CutPlan;
  stockDiameter: number;
  scionDiameter: number;
}

const GraftingVisualizer: React.FC<GraftingVisualizerProps> = ({
  cutPlan,
  stockDiameter,
  scionDiameter
}) => {
  const svgContent = useMemo(() => {
    const centerX = 200;
    const centerY = 200;
    const scale = 8;
    
    const stockRadius = (stockDiameter / 2) * scale;
    const scionRadius = (scionDiameter / 2) * scale;
    
    const stockCutAngleRad = (cutPlan.stockCutAngle * Math.PI) / 180;
    const scionCutAngleRad = (cutPlan.scionCutAngle * Math.PI) / 180;
    
    const stockCutLength = stockRadius / Math.sin(stockCutAngleRad);
    const scionCutLength = scionRadius / Math.sin(scionCutAngleRad);
    
    const stockStartX = centerX - stockRadius;
    const stockStartY = centerY;
    const stockEndX = centerX + Math.tan(stockCutAngleRad) * stockRadius;
    const stockEndY = centerY - stockRadius;
    
    const scionStartX = centerX + scionRadius;
    const scionStartY = centerY - stockCutLength * 0.3;
    const scionEndX = centerX - Math.tan(scionCutAngleRad) * scionRadius;
    const scionEndY = scionStartY - scionRadius;
    
    const contactStartX = centerX - 2;
    const contactStartY = centerY - 10;
    const contactEndX = centerX + 2;
    const contactEndY = centerY - stockCutLength * 0.85;
    
    return (
      <svg className={styles.graftingSvg} viewBox="0 0 400 400">
        <defs>
          <linearGradient id="stockGradient" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#8D6E63" />
            <stop offset="100%" stopColor="#A1887F" />
          </linearGradient>
          <linearGradient id="scionGradient" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#4CAF50" />
            <stop offset="100%" stopColor="#66BB6A" />
          </linearGradient>
          <linearGradient id="cambiumGradient" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#2E7D32" stopOpacity="0.9" />
            <stop offset="100%" stopColor="#4CAF50" stopOpacity="0.9" />
          </linearGradient>
          <pattern id="pithPattern" patternUnits="userSpaceOnUse" width="6" height="6">
            <circle cx="3" cy="3" r="1.5" fill="#BCAAA4" />
          </pattern>
        </defs>
        
        <path
          d={`M ${stockStartX} ${stockStartY} 
              L ${stockEndX} ${stockEndY} 
              L ${stockEndX + 4} ${stockEndY} 
              L ${stockStartX + 4} ${stockStartY} Z`}
          fill="url(#stockGradient)"
          stroke="#6D4C41"
          strokeWidth="1"
        />
        
        <path
          d={`M ${stockStartX + stockRadius * 0.7} ${stockStartY} 
              L ${stockEndX * 0.85 + centerX * 0.15} ${stockEndY} 
              L ${stockEndX * 0.85 + centerX * 0.15 + 2} ${stockEndY} 
              L ${stockStartX + stockRadius * 0.7 + 2} ${stockStartY} Z`}
          fill="url(#pithPattern)"
          opacity="0.6"
        />
        
        <path
          d={`M ${scionStartX} ${scionStartY} 
              L ${scionEndX} ${scionEndY} 
              L ${scionEndX - 4} ${scionEndY} 
              L ${scionStartX - 4} ${scionStartY} Z`}
          fill="url(#scionGradient)"
          stroke="#2E7D32"
          strokeWidth="1"
        />
        
        <path
          d={`M ${contactStartX} ${contactStartY} 
              L ${contactEndX} ${contactEndY}`}
          stroke="url(#cambiumGradient)"
          strokeWidth="6"
          strokeLinecap="round"
        />
        
        <circle cx={centerX + scionRadius - 15} cy={scionEndY + 25} r="8" fill="#FF9800" stroke="#E65100" strokeWidth="1.5" />
        <ellipse cx={centerX + scionRadius - 15} cy={scionEndY + 25} rx="4" ry="8" fill="#FFB74D" opacity="0.7" />
        
        <text x="60" y="370" fontSize="14" fill="#5D4037" fontWeight="bold">砧木</text>
        <text x="280" y="80" fontSize="14" fill="#1B5E20" fontWeight="bold">接穗</text>
        
        <path d="M 210 120 L 210 180" stroke="#2E7D32" strokeWidth="2" strokeDasharray="4,2" markerEnd="url(#arrowhead)" />
        <text x="220" y="155" fontSize="11" fill="#2E7D32">形成层贴合区</text>
        
        <defs>
          <marker id="arrowhead" markerWidth="10" markerHeight="7" refX="9" refY="3.5" orient="auto">
            <polygon points="0 0, 10 3.5, 0 7" fill="#2E7D32" />
          </marker>
        </defs>
      </svg>
    );
  }, [cutPlan, stockDiameter, scionDiameter]);

  return (
    <View className={styles.container}>
      <Text className={styles.title}>{cutPlan.methodInfo.name}示意图</Text>
      
      <View className={styles.svgContainer}>
        {svgContent}
      </View>
      
      <View className={styles.legend}>
        <View className={styles.legendItem}>
          <View className={styles.legendColor} style={{ background: '#8D6E63' }} />
          <Text className={styles.legendText}>砧木木质部</Text>
        </View>
        <View className={styles.legendItem}>
          <View className={styles.legendColor} style={{ background: '#4CAF50' }} />
          <Text className={styles.legendText}>接穗木质部</Text>
        </View>
        <View className={styles.legendItem}>
          <View className={styles.legendColor} style={{ background: '#2E7D32' }} />
          <Text className={styles.legendText}>形成层贴合</Text>
        </View>
        <View className={styles.legendItem}>
          <View className={styles.legendColor} style={{ background: '#FF9800' }} />
          <Text className={styles.legendText}>芽眼</Text>
        </View>
      </View>
      
      <View className={styles.paramsGrid}>
        <View className={styles.paramCard}>
          <Text className={styles.paramLabel}>砧木切面角度</Text>
          <Text className={styles.paramValue}>{cutPlan.stockCutAngle}<Text className={styles.paramUnit}>°</Text></Text>
        </View>
        <View className={styles.paramCard}>
          <Text className={styles.paramLabel}>接穗切面角度</Text>
          <Text className={styles.paramValue}>{cutPlan.scionCutAngle}<Text className={styles.paramUnit}>°</Text></Text>
        </View>
        <View className={styles.paramCard}>
          <Text className={styles.paramLabel}>砧木切面长度</Text>
          <Text className={styles.paramValue}>{cutPlan.stockCutLength.toFixed(1)}<Text className={styles.paramUnit}>mm</Text></Text>
        </View>
        <View className={styles.paramCard}>
          <Text className={styles.paramLabel}>接穗切面长度</Text>
          <Text className={styles.paramValue}>{cutPlan.scionCutLength.toFixed(1)}<Text className={styles.paramUnit}>mm</Text></Text>
        </View>
      </View>
    </View>
  );
};

export default GraftingVisualizer;
