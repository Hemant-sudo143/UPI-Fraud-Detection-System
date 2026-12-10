import React, { useState, useEffect, useRef } from 'react';
import {
  View, Text, StyleSheet, TouchableOpacity,
  Animated, Dimensions, StatusBar,
} from 'react-native';
import { CameraView, useCameraPermissions } from 'expo-camera';
import * as Haptics from 'expo-haptics';
import { colors } from '../theme/colors';

const { width, height } = Dimensions.get('window');
const BOX_SIZE = width * 0.72;

// Animated corner bracket
function Corner({ style }) {
  return <View style={[scanStyles.corner, style]} />;
}

// Animated status badge
function StatusBadge({ scanned }) {
  const anim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.timing(anim, { toValue: 1, duration: 300, useNativeDriver: true }).start();
  }, [scanned]);

  return (
    <Animated.View style={[scanStyles.badge, { opacity: anim, transform: [{ scale: anim }] }]}>
      <View style={[scanStyles.badgeDot, { backgroundColor: scanned ? colors.success : colors.primary }]} />
      <Text style={[scanStyles.badgeText, { color: scanned ? colors.success : colors.primary }]}>
        {scanned ? 'QR FOUND — ANALYZING...' : 'SCANNING FOR QR CODE'}
      </Text>
    </Animated.View>
  );
}

const scanStyles = StyleSheet.create({
  corner: {
    position: 'absolute', width: 28, height: 28,
    borderColor: colors.primary, borderWidth: 3,
  },
  badge: {
    flexDirection: 'row', alignItems: 'center', gap: 8,
    backgroundColor: 'rgba(13, 22, 38, 0.85)',
    paddingHorizontal: 16, paddingVertical: 10,
    borderRadius: 30, borderWidth: 1,
    borderColor: colors.primaryBorder,
    marginBottom: 16,
  },
  badgeDot: { width: 7, height: 7, borderRadius: 4 },
  badgeText: { fontSize: 11, fontWeight: '800', letterSpacing: 1.5 },
});

export default function ScanScreen({ navigation }) {
  const [permission, requestPermission] = useCameraPermissions();
  const [scanned, setScanned] = useState(false);

  const laserAnim = useRef(new Animated.Value(0)).current;
  const cornerPulse = useRef(new Animated.Value(1)).current;
  const overlayFade = useRef(new Animated.Value(0)).current;
  const scanTimeoutRef = useRef(null);

  useEffect(() => {
    Animated.timing(overlayFade, { toValue: 1, duration: 500, useNativeDriver: true }).start();

    const laserLoop = Animated.loop(
      Animated.sequence([
        Animated.timing(laserAnim, { toValue: BOX_SIZE - 4, duration: 1600, useNativeDriver: true }),
        Animated.timing(laserAnim, { toValue: 0, duration: 1600, useNativeDriver: true }),
      ])
    );
    laserLoop.start();

    const cornerLoop = Animated.loop(
      Animated.sequence([
        Animated.timing(cornerPulse, { toValue: 1.08, duration: 800, useNativeDriver: true }),
        Animated.timing(cornerPulse, { toValue: 1, duration: 800, useNativeDriver: true }),
      ])
    );
    cornerLoop.start();

    return () => {
      laserLoop.stop();
      cornerLoop.stop();
      if (scanTimeoutRef.current) clearTimeout(scanTimeoutRef.current);
    };
  }, []);

  if (!permission) return <View style={styles.container} />;

  if (!permission.granted) {
    return (
      <View style={styles.permissionScreen}>
        <StatusBar barStyle="light-content" />
        <View style={styles.permIcon}>
          <Text style={{ fontSize: 48 }}>📷</Text>
        </View>
        <Text style={styles.permTitle}>Camera Access Needed</Text>
        <Text style={styles.permSubtitle}>
          We need camera permission to scan UPI QR codes and protect your payments.
        </Text>
        <TouchableOpacity style={styles.permButton} onPress={requestPermission}>
          <Text style={styles.permButtonText}>Allow Camera Access</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.cancelLink} onPress={() => navigation.goBack()}>
          <Text style={styles.cancelLinkText}>Go Back</Text>
        </TouchableOpacity>
      </View>
    );
  }

  const handleBarCodeScanned = ({ data }) => {
    if (scanned) return;
    setScanned(true);
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);

    const vpaMatch = data.match(/pa=([^&]+)/);
    const upiId = vpaMatch ? vpaMatch[1] : data;

    scanTimeoutRef.current = setTimeout(() => {
      navigation.replace('Result', { upiIdToTest: decodeURIComponent(upiId) });
    }, 600);
  };

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" />

      <CameraView
        style={StyleSheet.absoluteFillObject}
        facing="back"
        onBarcodeScanned={scanned ? undefined : handleBarCodeScanned}
        barcodeScannerSettings={{ barcodeTypes: ['qr'] }}
      />

      <Animated.View style={[styles.overlay, { opacity: overlayFade }]}>
        {/* Top overlay */}
        <View style={styles.topOverlay}>
          <TouchableOpacity style={styles.closeBtn} onPress={() => navigation.goBack()}>
            <Text style={styles.closeBtnText}>✕</Text>
          </TouchableOpacity>
          <Text style={styles.topTitle}>Scan UPI QR Code</Text>
          <View style={{ width: 44 }} />
        </View>

        {/* Middle row */}
        <View style={styles.middleRow}>
          <View style={styles.sideOverlay} />

          {/* Scan box */}
          <Animated.View style={[styles.scanBox, { transform: [{ scale: cornerPulse }] }]}>
            {/* Laser */}
            <Animated.View
              style={[styles.laser, { transform: [{ translateY: laserAnim }] }]}
            />

            {/* Corners */}
            <Corner style={[{ top: 0, left: 0, borderBottomWidth: 0, borderRightWidth: 0, borderTopLeftRadius: 6 }]} />
            <Corner style={[{ top: 0, right: 0, borderBottomWidth: 0, borderLeftWidth: 0, borderTopRightRadius: 6 }]} />
            <Corner style={[{ bottom: 0, left: 0, borderTopWidth: 0, borderRightWidth: 0, borderBottomLeftRadius: 6 }]} />
            <Corner style={[{ bottom: 0, right: 0, borderTopWidth: 0, borderLeftWidth: 0, borderBottomRightRadius: 6 }]} />

            {/* Center crosshair */}
            {!scanned && (
              <View style={styles.crosshair}>
                <View style={styles.crosshairH} />
                <View style={styles.crosshairV} />
              </View>
            )}

            {/* Success flash */}
            {scanned && <View style={styles.successFlash} />}
          </Animated.View>

          <View style={styles.sideOverlay} />
        </View>

        {/* Bottom overlay */}
        <View style={styles.bottomOverlay}>
          <StatusBadge scanned={scanned} />
          <Text style={styles.hint}>
            Position the QR code within the frame
          </Text>
          <TouchableOpacity style={styles.manualBtn} onPress={() => navigation.goBack()}>
            <Text style={styles.manualBtnText}>Enter UPI ID manually instead</Text>
          </TouchableOpacity>
        </View>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#000' },

  permissionScreen: {
    flex: 1, backgroundColor: colors.background,
    justifyContent: 'center', alignItems: 'center', padding: 40,
  },
  permIcon: {
    width: 90, height: 90, borderRadius: 45,
    backgroundColor: colors.surfaceElevated,
    borderWidth: 1.5, borderColor: colors.primaryBorder,
    alignItems: 'center', justifyContent: 'center', marginBottom: 24,
  },
  permTitle: { fontSize: 22, fontWeight: '800', color: colors.text, marginBottom: 12, textAlign: 'center' },
  permSubtitle: { fontSize: 14, color: colors.textSecondary, textAlign: 'center', lineHeight: 22, marginBottom: 32 },
  permButton: {
    backgroundColor: colors.primary, borderRadius: 14,
    paddingVertical: 16, paddingHorizontal: 32, marginBottom: 16, width: '100%', alignItems: 'center',
  },
  permButtonText: { color: colors.background, fontWeight: '800', fontSize: 16 },
  cancelLink: { paddingVertical: 8 },
  cancelLinkText: { color: colors.textSecondary, fontSize: 15 },

  overlay: { flex: 1 },

  topOverlay: {
    backgroundColor: 'rgba(5, 11, 24, 0.85)',
    paddingTop: 60, paddingBottom: 20, paddingHorizontal: 20,
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
  },
  closeBtn: {
    width: 44, height: 44, borderRadius: 22,
    backgroundColor: 'rgba(255,255,255,0.12)',
    alignItems: 'center', justifyContent: 'center',
  },
  closeBtnText: { color: '#fff', fontSize: 16, fontWeight: '700' },
  topTitle: { fontSize: 17, fontWeight: '700', color: '#fff' },

  middleRow: { flexDirection: 'row', height: BOX_SIZE },
  sideOverlay: { flex: 1, backgroundColor: 'rgba(5, 11, 24, 0.75)' },

  scanBox: {
    width: BOX_SIZE, height: BOX_SIZE,
    backgroundColor: 'transparent', overflow: 'hidden',
    position: 'relative',
  },
  laser: {
    width: '100%', height: 2.5,
    backgroundColor: colors.primary,
    shadowColor: colors.primary,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 1, shadowRadius: 12,
  },
  crosshair: {
    position: 'absolute', top: '50%', left: '50%',
    transform: [{ translateX: -15 }, { translateY: -15 }],
    width: 30, height: 30,
    alignItems: 'center', justifyContent: 'center',
  },
  crosshairH: {
    position: 'absolute', width: 30, height: 1,
    backgroundColor: 'rgba(0, 212, 255, 0.4)',
  },
  crosshairV: {
    position: 'absolute', width: 1, height: 30,
    backgroundColor: 'rgba(0, 212, 255, 0.4)',
  },
  successFlash: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0, 255, 157, 0.25)',
  },

  bottomOverlay: {
    flex: 1, backgroundColor: 'rgba(5, 11, 24, 0.85)',
    alignItems: 'center', paddingTop: 36, paddingHorizontal: 30,
  },
  hint: {
    fontSize: 14, color: 'rgba(255,255,255,0.5)',
    textAlign: 'center', marginBottom: 32,
  },
  manualBtn: {
    paddingVertical: 14, paddingHorizontal: 24,
    borderRadius: 12, borderWidth: 1,
    borderColor: 'rgba(0, 212, 255, 0.3)',
    backgroundColor: 'rgba(0, 212, 255, 0.08)',
  },
  manualBtnText: { color: colors.primary, fontSize: 14, fontWeight: '600' },
});