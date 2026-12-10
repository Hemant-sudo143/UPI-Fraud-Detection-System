import React, { useEffect, useState, useRef } from 'react';
import {
  View, Text, StyleSheet, ActivityIndicator, Animated,
  TouchableOpacity, Linking, Alert, StatusBar, Platform,
} from 'react-native';
import { colors } from '../theme/colors';
import { upiService } from '../services/upiService';
import { useAppContext } from '../context/AppContext';
import * as Haptics from 'expo-haptics';

// Animated confidence bar
function ConfidenceBar({ value, isSafe }) {
  const barAnim = useRef(new Animated.Value(0)).current;
  const color = isSafe ? colors.success : colors.danger;

  useEffect(() => {
    Animated.timing(barAnim, {
      toValue: value / 100,
      duration: 1200,
      delay: 400,
      useNativeDriver: false,
    }).start();
  }, [value]);

  return (
    <View style={confStyles.container}>
      <View style={confStyles.track}>
        <Animated.View
          style={[
            confStyles.fill,
            {
              backgroundColor: color,
              width: barAnim.interpolate({
                inputRange: [0, 1],
                outputRange: ['0%', '100%'],
              }),
            },
          ]}
        />
      </View>
      <Text style={[confStyles.label, { color }]}>{Math.round(value)}%</Text>
    </View>
  );
}

const confStyles = StyleSheet.create({
  container: { flexDirection: 'row', alignItems: 'center', gap: 12, marginTop: 8 },
  track: {
    flex: 1, height: 6, borderRadius: 3,
    backgroundColor: colors.surfaceHigh, overflow: 'hidden',
  },
  fill: { height: '100%', borderRadius: 3 },
  label: { fontSize: 14, fontWeight: '700', minWidth: 42, textAlign: 'right' },
});

// Animated status icon
function StatusIcon({ isSafe }) {
  const scaleAnim = useRef(new Animated.Value(0)).current;
  const rotateAnim = useRef(new Animated.Value(0)).current;
  const pulseAnim = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    Animated.sequence([
      Animated.spring(scaleAnim, { toValue: 1, tension: 50, friction: 5, useNativeDriver: true }),
      Animated.delay(300),
    ]).start(() => {
      if (!isSafe) {
        Animated.loop(
          Animated.sequence([
            Animated.timing(pulseAnim, { toValue: 1.08, duration: 600, useNativeDriver: true }),
            Animated.timing(pulseAnim, { toValue: 1, duration: 600, useNativeDriver: true }),
          ])
        ).start();
      }
    });
  }, [isSafe]);

  const color = isSafe ? colors.success : colors.danger;
  const glow = isSafe ? colors.successGlow : colors.dangerGlow;

  return (
    <Animated.View style={{ transform: [{ scale: scaleAnim }, { scale: pulseAnim }] }}>
      <View style={[iconStyles.outer, { borderColor: isSafe ? colors.successBorder : colors.dangerBorder }]}>
        <View style={[iconStyles.inner, { backgroundColor: glow }]}>
          <Text style={iconStyles.emoji}>{isSafe ? '✅' : '⚠️'}</Text>
        </View>
      </View>
    </Animated.View>
  );
}

const iconStyles = StyleSheet.create({
  outer: {
    width: 110, height: 110, borderRadius: 55,
    borderWidth: 2, alignItems: 'center', justifyContent: 'center',
  },
  inner: {
    width: 90, height: 90, borderRadius: 45,
    alignItems: 'center', justifyContent: 'center',
  },
  emoji: { fontSize: 44 },
});

// Scan line loading animation
function ScanAnimation() {
  const scanAnim = useRef(new Animated.Value(0)).current;
  const fadeAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.timing(fadeAnim, { toValue: 1, duration: 400, useNativeDriver: true }).start();
    Animated.loop(
      Animated.sequence([
        Animated.timing(scanAnim, { toValue: 1, duration: 1400, useNativeDriver: true }),
        Animated.timing(scanAnim, { toValue: 0, duration: 1400, useNativeDriver: true }),
      ])
    ).start();
  }, []);

  const translateY = scanAnim.interpolate({ inputRange: [0, 1], outputRange: [-60, 60] });

  return (
    <Animated.View style={[loadStyles.container, { opacity: fadeAnim }]}>
      <View style={loadStyles.box}>
        <Animated.View style={[loadStyles.scanLine, { transform: [{ translateY }] }]} />
        <Text style={loadStyles.icon}>🛡️</Text>
      </View>
      <Text style={loadStyles.text}>Analyzing patterns...</Text>
      <Text style={loadStyles.sub}>Checking AI database & community reports</Text>
    </Animated.View>
  );
}

const loadStyles = StyleSheet.create({
  container: { alignItems: 'center' },
  box: {
    width: 120, height: 120, borderRadius: 20,
    backgroundColor: colors.surfaceElevated,
    borderWidth: 1.5, borderColor: colors.primaryBorder,
    alignItems: 'center', justifyContent: 'center',
    overflow: 'hidden', marginBottom: 28,
  },
  scanLine: {
    position: 'absolute', width: '100%', height: 2,
    backgroundColor: colors.primary,
    shadowColor: colors.primary, shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 1, shadowRadius: 8,
  },
  icon: { fontSize: 48 },
  text: { fontSize: 18, fontWeight: '700', color: colors.text, marginBottom: 8 },
  sub: { fontSize: 13, color: colors.textSecondary, textAlign: 'center' },
});

export default function ResultScreen({ route, navigation }) {
  const { upiIdToTest } = route.params;
  const [loading, setLoading] = useState(true);
  const [result, setResult] = useState(null);
  const { addScanToHistory } = useAppContext();

  const contentAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(40)).current;

  useEffect(() => {
    checkFraud();
  }, []);

  const checkFraud = async () => {
    try {
      const data = await upiService.checkFraudRisk(upiIdToTest);
      setResult(data);
      setLoading(false);
      addScanToHistory(upiIdToTest, data.risk || 'HIGH', data.confidence || null);

      if (data.risk === 'LOW') {
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      } else {
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
        await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
      }

      Animated.parallel([
        Animated.timing(contentAnim, { toValue: 1, duration: 500, useNativeDriver: true }),
        Animated.spring(slideAnim, { toValue: 0, tension: 50, friction: 8, useNativeDriver: true }),
      ]).start();

    } catch (error) {
      setLoading(false);
      Alert.alert('Connection Error', 'Could not reach the verification server. Please check your connection.');
    }
  };

  const handlePayment = async () => {
    if (Platform.OS === 'ios') {
      Alert.alert('Android Only', 'UPI payments are only supported on Android devices.');
      return;
    }
    const upiUrl = `upi://pay?pa=${encodeURIComponent(upiIdToTest)}&pn=Merchant&cu=INR`;
    try {
      const supported = await Linking.canOpenURL(upiUrl);
      if (supported) {
        await Linking.openURL(upiUrl);
      } else {
        Alert.alert('No UPI App Found', 'Please install GPay, PhonePe, or Paytm to proceed.');
      }
    } catch (error) {
      Alert.alert('Error', 'Could not open a UPI payment application.');
    }
  };

  if (loading) {
    return (
      <View style={styles.centered}>
        <StatusBar barStyle="light-content" backgroundColor={colors.background} />
        <ScanAnimation />
      </View>
    );
  }

  const isSafe = result?.risk === 'LOW';
  const accentColor = isSafe ? colors.success : colors.danger;
  const source = result?.source || 'AI Analysis';
  const confidence = result?.confidence ?? null;

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor={colors.background} />

      {/* Top bar */}
      <View style={styles.topBar}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
          <Text style={styles.backIcon}>‹</Text>
          <Text style={styles.backText}>Back</Text>
        </TouchableOpacity>
        <View style={[styles.sourcePill, { borderColor: isSafe ? colors.successBorder : colors.dangerBorder }]}>
          <Text style={[styles.sourceText, { color: isSafe ? colors.success : colors.danger }]}>
            {source}
          </Text>
        </View>
      </View>

      <Animated.View
        style={[
          styles.content,
          { opacity: contentAnim, transform: [{ translateY: slideAnim }] },
        ]}
      >
        {/* Status Icon */}
        <View style={styles.iconRow}>
          <StatusIcon isSafe={isSafe} />
        </View>

        {/* UPI ID */}
        <View style={styles.upiContainer}>
          <Text style={styles.upiLabel}>UPI ADDRESS</Text>
          <Text style={styles.upiId}>{upiIdToTest}</Text>
        </View>

        {/* Verdict */}
        <View style={[styles.verdictCard, { borderColor: isSafe ? colors.successBorder : colors.dangerBorder, backgroundColor: isSafe ? colors.successSurface : colors.dangerSurface }]}>
          <Text style={[styles.verdictText, { color: accentColor }]}>
            {isSafe ? 'SAFE TO PAY' : 'HIGH FRAUD RISK'}
          </Text>
          <Text style={styles.verdictMessage}>{result?.message || 'Proceed with caution.'}</Text>

          {confidence !== null && (
            <View style={styles.confidenceSection}>
              <Text style={styles.confidenceLabel}>
                {isSafe ? 'Safety Confidence' : 'Fraud Likelihood'}
              </Text>
              <ConfidenceBar value={confidence} isSafe={isSafe} />
            </View>
          )}
        </View>

        {/* Warning details for HIGH risk */}
        {!isSafe && (
          <View style={styles.warningBox}>
            <Text style={styles.warningTitle}>⚠️  Do Not Pay</Text>
            <Text style={styles.warningBody}>
              Our AI and community reports have flagged this UPI address as potentially fraudulent.
              Never transfer money to unverified addresses.
            </Text>
          </View>
        )}

        {/* Actions */}
        <View style={styles.actions}>
          {isSafe && (
            <TouchableOpacity style={styles.payButton} onPress={handlePayment}>
              <Text style={styles.payButtonText}>🔒  Proceed to Pay Securely</Text>
            </TouchableOpacity>
          )}

          {!isSafe && (
            <TouchableOpacity
              style={styles.reportButton}
              onPress={() => navigation.navigate('Report', { prefillUpiId: upiIdToTest })}
            >
              <Text style={styles.reportButtonText}>🚨  Report This Scammer</Text>
            </TouchableOpacity>
          )}

          <TouchableOpacity
            style={[styles.outlineButton, { borderColor: isSafe ? colors.successBorder : colors.dangerBorder }]}
            onPress={() => navigation.goBack()}
          >
            <Text style={[styles.outlineButtonText, { color: accentColor }]}>
              Scan Another ID
            </Text>
          </TouchableOpacity>
        </View>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  centered: {
    flex: 1, justifyContent: 'center', alignItems: 'center',
    backgroundColor: colors.background, padding: 40,
  },

  topBar: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    paddingHorizontal: 20, paddingTop: 60, paddingBottom: 10,
  },
  backBtn: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  backIcon: { fontSize: 26, color: colors.textSecondary, lineHeight: 26 },
  backText: { fontSize: 16, color: colors.textSecondary },
  sourcePill: {
    borderWidth: 1, paddingHorizontal: 10, paddingVertical: 4,
    borderRadius: 20,
  },
  sourceText: { fontSize: 11, fontWeight: '700', letterSpacing: 0.8 },

  content: { flex: 1, paddingHorizontal: 24, paddingTop: 20 },

  iconRow: { alignItems: 'center', marginBottom: 24 },

  upiContainer: { alignItems: 'center', marginBottom: 20 },
  upiLabel: {
    fontSize: 10, fontWeight: '700', color: colors.textMuted,
    letterSpacing: 2, marginBottom: 6,
  },
  upiId: {
    fontSize: 18, fontWeight: '700', color: colors.text,
    fontFamily: 'monospace', textAlign: 'center',
  },

  verdictCard: {
    borderRadius: 16, borderWidth: 1.5, padding: 20, marginBottom: 16,
  },
  verdictText: {
    fontSize: 22, fontWeight: '900', letterSpacing: 1, marginBottom: 8,
  },
  verdictMessage: {
    fontSize: 14, color: colors.textSecondary, lineHeight: 22,
  },
  confidenceSection: { marginTop: 16 },
  confidenceLabel: {
    fontSize: 11, color: colors.textMuted, fontWeight: '600',
    letterSpacing: 0.8, textTransform: 'uppercase',
  },

  warningBox: {
    backgroundColor: colors.dangerSurface,
    borderRadius: 12, borderWidth: 1, borderColor: colors.dangerBorder,
    padding: 16, marginBottom: 16,
  },
  warningTitle: { fontSize: 14, fontWeight: '700', color: colors.danger, marginBottom: 6 },
  warningBody: { fontSize: 13, color: colors.textSecondary, lineHeight: 20 },

  actions: { gap: 12, paddingBottom: 40 },

  payButton: {
    backgroundColor: colors.success, borderRadius: 14,
    padding: 17, alignItems: 'center',
  },
  payButtonText: { fontSize: 16, fontWeight: '800', color: colors.background },

  reportButton: {
    backgroundColor: colors.dangerSurface,
    borderWidth: 1.5, borderColor: colors.dangerBorder,
    borderRadius: 14, padding: 17, alignItems: 'center',
  },
  reportButtonText: { fontSize: 16, fontWeight: '700', color: colors.danger },

  outlineButton: {
    borderWidth: 1.5, borderRadius: 14,
    padding: 16, alignItems: 'center',
    backgroundColor: 'transparent',
  },
  outlineButtonText: { fontSize: 15, fontWeight: '600' },
});