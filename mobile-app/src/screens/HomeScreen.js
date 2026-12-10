import React, { useState, useEffect, useRef } from 'react';
import {
  View, Text, TouchableOpacity, StyleSheet, KeyboardAvoidingView,
  Platform, Animated, ScrollView, Alert, StatusBar,
} from 'react-native';
import { colors } from '../theme/colors';
import { useAppContext } from '../context/AppContext';
import { validateUpiId } from '../utils/validators';
import RecentScanCard from '../components/features/RecentScanCard';
import CustomInput from '../components/ui/CustomInput';

// Animated pulsing ring component
function PulseRing({ delay = 0, size = 300 }) {
  const anim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.loop(
      Animated.sequence([
        Animated.delay(delay),
        Animated.timing(anim, { toValue: 1, duration: 2500, useNativeDriver: true }),
        Animated.delay(500),
      ])
    ).start();
  }, []);

  const scale = anim.interpolate({ inputRange: [0, 1], outputRange: [0.6, 1.4] });
  const opacity = anim.interpolate({ inputRange: [0, 0.5, 1], outputRange: [0.4, 0.15, 0] });

  return (
    <Animated.View
      pointerEvents="none"
      style={{
        position: 'absolute',
        width: size,
        height: size,
        borderRadius: size / 2,
        borderWidth: 1.5,
        borderColor: colors.primary,
        transform: [{ scale }],
        opacity,
        alignSelf: 'center',
      }}
    />
  );
}

// Animated shield logo
function ShieldLogo() {
  const scaleAnim = useRef(new Animated.Value(0)).current;
  const rotateAnim = useRef(new Animated.Value(0)).current;
  const glowAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.spring(scaleAnim, { toValue: 1, tension: 60, friction: 6, useNativeDriver: true }).start();

    Animated.loop(
      Animated.sequence([
        Animated.timing(glowAnim, { toValue: 1, duration: 2000, useNativeDriver: true }),
        Animated.timing(glowAnim, { toValue: 0, duration: 2000, useNativeDriver: true }),
      ])
    ).start();
  }, []);

  const glowOpacity = glowAnim.interpolate({ inputRange: [0, 1], outputRange: [0.3, 0.9] });

  return (
    <Animated.View style={[styles.shieldContainer, { transform: [{ scale: scaleAnim }] }]}>
      <Animated.View style={[styles.shieldGlow, { opacity: glowOpacity }]} />
      <View style={styles.shieldInner}>
        <Text style={styles.shieldEmoji}>🛡️</Text>
      </View>
    </Animated.View>
  );
}

export default function HomeScreen({ navigation }) {
  const [upiId, setUpiId] = useState('');
  const [inputError, setInputError] = useState('');
  const { recentScans, clearHistory } = useAppContext();

  const headerAnim = useRef(new Animated.Value(0)).current;
  const cardAnim = useRef(new Animated.Value(60)).current;
  const cardOpacity = useRef(new Animated.Value(0)).current;
  const statsAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.stagger(150, [
      Animated.timing(headerAnim, { toValue: 1, duration: 700, useNativeDriver: true }),
      Animated.parallel([
        Animated.spring(cardAnim, { toValue: 0, tension: 50, friction: 8, useNativeDriver: true }),
        Animated.timing(cardOpacity, { toValue: 1, duration: 500, useNativeDriver: true }),
      ]),
      Animated.timing(statsAnim, { toValue: 1, duration: 500, useNativeDriver: true }),
    ]).start();
  }, []);

  const handleManualCheck = () => {
    const validation = validateUpiId(upiId);
    if (!validation.isValid) {
      setInputError(validation.error);
      return;
    }
    setInputError('');
    navigation.navigate('Result', { upiIdToTest: upiId.trim().toLowerCase() });
  };

  const handleTextChange = (text) => {
    setUpiId(text);
    if (inputError) setInputError('');
  };

  const scansToday = recentScans.filter(s => {
    const d = new Date(s.date);
    const now = new Date();
    return d.toDateString() === now.toDateString();
  }).length;

  const flaggedCount = recentScans.filter(s => s.risk === 'HIGH').length;

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <StatusBar barStyle="light-content" backgroundColor={colors.background} />

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        {/* Header */}
        <Animated.View style={[styles.header, { opacity: headerAnim }]}>
          <View style={styles.headerTop}>
            <View>
              <Text style={styles.headerGreeting}>UPI Shield</Text>
              <Text style={styles.headerSub}>Fraud Detection System</Text>
            </View>
            <View style={styles.statusPill}>
              <View style={styles.statusDot} />
              <Text style={styles.statusText}>LIVE</Text>
            </View>
          </View>
        </Animated.View>

        {/* Hero Shield */}
        <View style={styles.heroContainer}>
          <PulseRing delay={0} size={280} />
          <PulseRing delay={900} size={220} />
          <PulseRing delay={1800} size={160} />
          <ShieldLogo />
        </View>

        {/* Stats Row */}
        <Animated.View style={[styles.statsRow, { opacity: statsAnim }]}>
          <View style={styles.statCard}>
            <Text style={styles.statNumber}>{recentScans.length}</Text>
            <Text style={styles.statLabel}>Total Scans</Text>
          </View>
          <View style={[styles.statCard, styles.statCardCenter]}>
            <Text style={styles.statNumber}>{scansToday}</Text>
            <Text style={styles.statLabel}>Today</Text>
          </View>
          <View style={styles.statCard}>
            <Text style={[styles.statNumber, flaggedCount > 0 && { color: colors.danger }]}>
              {flaggedCount}
            </Text>
            <Text style={styles.statLabel}>Flagged</Text>
          </View>
        </Animated.View>

        {/* Main Card */}
        <Animated.View
          style={[
            styles.card,
            { opacity: cardOpacity, transform: [{ translateY: cardAnim }] },
          ]}
        >
          <Text style={styles.cardTitle}>Verify a UPI ID</Text>
          <Text style={styles.cardSubtitle}>
            Enter a VPA to check against our AI fraud database in real-time
          </Text>

          <CustomInput
            value={upiId}
            onChangeText={handleTextChange}
            placeholder="e.g. merchant@okhdfc"
            label="UPI / VPA Address"
            error={inputError}
          />

          <TouchableOpacity
            style={styles.primaryButton}
            onPress={handleManualCheck}
            activeOpacity={0.85}
          >
            <View style={styles.primaryButtonInner}>
              <Text style={styles.primaryButtonIcon}>⚡</Text>
              <Text style={styles.primaryButtonText}>Verify Instantly</Text>
            </View>
          </TouchableOpacity>

          <View style={styles.dividerRow}>
            <View style={styles.divider} />
            <Text style={styles.dividerText}>OR</Text>
            <View style={styles.divider} />
          </View>

          <TouchableOpacity
            style={styles.secondaryButton}
            onPress={() => navigation.navigate('Scan')}
            activeOpacity={0.8}
          >
            <Text style={styles.secondaryButtonText}>📷  Scan QR Code</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.linkButton}
            onPress={() => navigation.navigate('Report')}
          >
            <Text style={styles.linkText}>🚨  Report a scammer</Text>
          </TouchableOpacity>
        </Animated.View>

        {/* Recent Scans */}
        {recentScans.length > 0 && (
          <View style={styles.historySection}>
            <View style={styles.historyHeader}>
              <Text style={styles.historyTitle}>Recent Scans</Text>
              <TouchableOpacity onPress={() => Alert.alert('Clear History', 'Remove all scan history?', [
                { text: 'Cancel', style: 'cancel' },
                { text: 'Clear', style: 'destructive', onPress: clearHistory },
              ])}>
                <Text style={styles.clearText}>Clear All</Text>
              </TouchableOpacity>
            </View>
            {recentScans.map((scan, index) => (
              <RecentScanCard
                key={scan.id}
                upiId={scan.upiId}
                risk={scan.risk}
                confidence={scan.confidence}
                date={scan.date}
                index={index}
                onPress={() => navigation.navigate('Result', { upiIdToTest: scan.upiId })}
              />
            ))}
          </View>
        )}

        <View style={styles.footer}>
          <Text style={styles.footerText}>Powered by ML · Secured by Community Reports</Text>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  scrollContent: { paddingBottom: 50 },

  header: { paddingHorizontal: 24, paddingTop: 60, paddingBottom: 10 },
  headerTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' },
  headerGreeting: { fontSize: 26, fontWeight: '800', color: colors.text, letterSpacing: -0.5 },
  headerSub: { fontSize: 13, color: colors.textSecondary, marginTop: 2 },
  statusPill: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: colors.successSurface,
    borderWidth: 1, borderColor: colors.successBorder,
    paddingHorizontal: 10, paddingVertical: 5, borderRadius: 20,
  },
  statusDot: {
    width: 6, height: 6, borderRadius: 3,
    backgroundColor: colors.success, marginRight: 5,
  },
  statusText: { fontSize: 10, fontWeight: '800', color: colors.success, letterSpacing: 1.2 },

  heroContainer: {
    height: 200, alignItems: 'center', justifyContent: 'center',
    marginVertical: 10,
  },
  shieldContainer: { alignItems: 'center', justifyContent: 'center' },
  shieldGlow: {
    position: 'absolute', width: 90, height: 90, borderRadius: 45,
    backgroundColor: colors.primary,
  },
  shieldInner: {
    width: 80, height: 80, borderRadius: 40,
    backgroundColor: colors.surfaceElevated,
    borderWidth: 2, borderColor: colors.primaryBorder,
    alignItems: 'center', justifyContent: 'center',
  },
  shieldEmoji: { fontSize: 36 },

  statsRow: {
    flexDirection: 'row', marginHorizontal: 24, marginBottom: 20,
    backgroundColor: colors.surface,
    borderRadius: 16, borderWidth: 1, borderColor: colors.borderSubtle,
    overflow: 'hidden',
  },
  statCard: { flex: 1, alignItems: 'center', paddingVertical: 16 },
  statCardCenter: {
    borderLeftWidth: 1, borderRightWidth: 1,
    borderColor: colors.borderSubtle,
  },
  statNumber: { fontSize: 24, fontWeight: '800', color: colors.primary },
  statLabel: { fontSize: 11, color: colors.textSecondary, marginTop: 2, letterSpacing: 0.5 },

  card: {
    marginHorizontal: 24,
    backgroundColor: colors.surface,
    borderRadius: 20,
    padding: 24,
    borderWidth: 1, borderColor: colors.borderSubtle,
    marginBottom: 24,
  },
  cardTitle: { fontSize: 20, fontWeight: '800', color: colors.text, marginBottom: 6 },
  cardSubtitle: { fontSize: 13, color: colors.textSecondary, marginBottom: 24, lineHeight: 20 },

  primaryButton: {
    backgroundColor: colors.primary,
    borderRadius: 14, padding: 17,
    alignItems: 'center', marginBottom: 16,
  },
  primaryButtonInner: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  primaryButtonIcon: { fontSize: 16 },
  primaryButtonText: { fontSize: 16, fontWeight: '800', color: colors.background, letterSpacing: 0.3 },

  dividerRow: { flexDirection: 'row', alignItems: 'center', marginVertical: 16 },
  divider: { flex: 1, height: 1, backgroundColor: colors.borderSubtle },
  dividerText: { marginHorizontal: 14, fontSize: 12, color: colors.textMuted, fontWeight: '600' },

  secondaryButton: {
    borderWidth: 1.5, borderColor: colors.primaryBorder,
    borderRadius: 14, padding: 16,
    alignItems: 'center', backgroundColor: colors.primaryGlow,
    marginBottom: 12,
  },
  secondaryButtonText: { fontSize: 15, fontWeight: '700', color: colors.primary },

  linkButton: { alignItems: 'center', paddingVertical: 10 },
  linkText: { fontSize: 14, color: colors.textSecondary },

  historySection: { paddingHorizontal: 24, marginBottom: 20 },
  historyHeader: {
    flexDirection: 'row', justifyContent: 'space-between',
    alignItems: 'center', marginBottom: 12,
  },
  historyTitle: { fontSize: 17, fontWeight: '700', color: colors.text },
  clearText: { fontSize: 13, color: colors.danger, fontWeight: '600' },

  footer: { alignItems: 'center', paddingBottom: 10 },
  footerText: { fontSize: 11, color: colors.textMuted, letterSpacing: 0.5 },
});