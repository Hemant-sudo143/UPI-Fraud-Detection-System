import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { colors } from '../../theme/colors';

export default function RiskBadge({ risk, confidence }) {
  const isSafe = risk === 'LOW';
  const color = isSafe ? colors.success : colors.danger;
  const bg = isSafe ? colors.successSurface : colors.dangerSurface;
  const border = isSafe ? colors.successBorder : colors.dangerBorder;

  return (
    <View style={[styles.badge, { backgroundColor: bg, borderColor: border }]}>
      <View style={[styles.dot, { backgroundColor: color }]} />
      <Text style={[styles.label, { color }]}>
        {isSafe ? 'SAFE' : 'HIGH RISK'}
      </Text>
      {confidence != null && (
        <Text style={[styles.confidence, { color }]}> · {Math.round(confidence)}%</Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
    borderWidth: 1,
    alignSelf: 'flex-start',
  },
  dot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    marginRight: 6,
  },
  label: {
    fontSize: 12,
    fontWeight: '800',
    letterSpacing: 1.2,
  },
  confidence: {
    fontSize: 12,
    fontWeight: '600',
  },
});