import React, { useEffect, useRef } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Animated } from 'react-native';
import { colors } from '../../theme/colors';

export default function RecentScanCard({ upiId, risk, confidence, date, onPress, index = 0 }) {
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(20)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 400,
        delay: index * 80,
        useNativeDriver: true,
      }),
      Animated.timing(slideAnim, {
        toValue: 0,
        duration: 400,
        delay: index * 80,
        useNativeDriver: true,
      }),
    ]).start();
  }, []);

  const isSafe = risk === 'LOW';
  const accentColor = isSafe ? colors.success : colors.danger;
  const bgColor = isSafe ? colors.successSurface : colors.dangerSurface;

  const formatDate = (iso) => {
    const d = new Date(iso);
    const now = new Date();
    const diffMs = now - d;
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);
    const diffDays = Math.floor(diffMs / 86400000);

    if (diffMins < 1) return 'Just now';
    if (diffMins < 60) return `${diffMins}m ago`;
    if (diffHours < 24) return `${diffHours}h ago`;
    return `${diffDays}d ago`;
  };

  return (
    <Animated.View style={{ opacity: fadeAnim, transform: [{ translateY: slideAnim }] }}>
      <TouchableOpacity
        style={[styles.card, { borderLeftColor: accentColor, backgroundColor: bgColor }]}
        onPress={onPress}
        activeOpacity={0.7}
      >
        <View style={[styles.dot, { backgroundColor: accentColor }]} />
        <View style={styles.content}>
          <Text style={styles.upiId} numberOfLines={1}>{upiId}</Text>
          <Text style={styles.date}>{formatDate(date)}</Text>
        </View>
        <View style={styles.right}>
          <Text style={[styles.riskLabel, { color: accentColor }]}>
            {isSafe ? 'SAFE' : 'RISK'}
          </Text>
          {confidence !== null && confidence !== undefined && (
            <Text style={[styles.confidence, { color: accentColor }]}>
              {Math.round(confidence)}%
            </Text>
          )}
        </View>
        <Text style={styles.arrow}>›</Text>
      </TouchableOpacity>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 14,
    borderRadius: 12,
    borderLeftWidth: 3,
    marginBottom: 8,
    borderWidth: 1,
    borderColor: colors.borderSubtle,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginRight: 12,
  },
  content: {
    flex: 1,
  },
  upiId: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.text,
    marginBottom: 2,
    fontFamily: 'monospace',
  },
  date: {
    fontSize: 11,
    color: colors.textMuted,
  },
  right: {
    alignItems: 'flex-end',
    marginRight: 8,
  },
  riskLabel: {
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 1,
  },
  confidence: {
    fontSize: 13,
    fontWeight: '700',
    marginTop: 1,
  },
  arrow: {
    fontSize: 18,
    color: colors.textMuted,
  },
});