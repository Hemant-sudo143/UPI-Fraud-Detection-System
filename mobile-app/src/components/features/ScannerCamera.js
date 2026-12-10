// src/screens/ScanScreen.js
import React, { useState, useEffect, useRef } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Animated, Dimensions } from 'react-native';
import { CameraView, useCameraPermissions } from 'expo-camera';
import { colors } from '../theme/colors';

// Get the screen width so we can perfectly size our scanner box
const { width } = Dimensions.get('window');
const SCAN_BOX_SIZE = width * 0.7; 

export default function ScanScreen({ navigation }) {
  const [permission, requestPermission] = useCameraPermissions();
  const [scanned, setScanned] = useState(false);
  
  // Animation engine for the laser line
  const laserAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    // Loop the laser animation up and down continuously
    Animated.loop(
      Animated.sequence([
        Animated.timing(laserAnim, {
          toValue: SCAN_BOX_SIZE - 4, // move to bottom of the box
          duration: 1500,
          useNativeDriver: true,
        }),
        Animated.timing(laserAnim, {
          toValue: 0, // move back to top
          duration: 1500,
          useNativeDriver: true,
        })
      ])
    ).start();
  }, [laserAnim]);

  // 1. Wait for permissions to load
  if (!permission) return <View style={styles.container} />;
  
  // 2. Ask for permission if denied
  if (!permission.granted) {
    return (
      <View style={styles.centered}>
        <Text style={styles.permissionText}>We need camera access to protect your payments.</Text>
        <TouchableOpacity style={styles.permissionBtn} onPress={requestPermission}>
          <Text style={styles.permissionBtnText}>Allow Camera Access</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.cancelLink} onPress={() => navigation.goBack()}>
           <Text style={styles.cancelLinkText}>Go Back</Text>
        </TouchableOpacity>
      </View>
    );
  }

  // 3. The function that runs the millisecond a QR code is detected
  const handleBarCodeScanned = ({ type, data }) => {
    setScanned(true);
    
    // Standard UPI QR codes look like: upi://pay?pa=scammer@ybl&pn=Scam...
    // We use "Regex" to pull out just the 'pa=' (Payee Address) part!
    const vpaMatch = data.match(/pa=([^&]+)/);
    const upiId = vpaMatch ? vpaMatch[1] : data; 

    // We add a tiny 500ms delay before navigating so the user feels the "Scan" happen
    setTimeout(() => {
      navigation.replace('Result', { upiIdToTest: upiId });
    }, 500);
  };

  return (
    <View style={styles.container}>
      {/* The actual live camera feed */}
      <CameraView 
        style={StyleSheet.absoluteFillObject} 
        facing="back"
        onBarcodeScanned={scanned ? undefined : handleBarCodeScanned}
        barcodeScannerSettings={{ barcodeTypes: ["qr"] }}
      />
      
      {/* The Dark Overlay that focuses the user's eye on the center box */}
      <View style={styles.overlay}>
        <View style={styles.topOverlay} />
        
        <View style={styles.middleRow}>
          <View style={styles.sideOverlay} />
          
          <View style={styles.scanBox}>
            {/* The Animated Scanning Laser */}
            <Animated.View style={[styles.laser, { transform: [{ translateY: laserAnim }] }]} />
            
            {/* The 4 Corner Brackets */}
            <View style={[styles.corner, styles.topLeft]} />
            <View style={[styles.corner, styles.topRight]} />
            <View style={[styles.corner, styles.bottomLeft]} />
            <View style={[styles.corner, styles.bottomRight]} />
          </View>
          
          <View style={styles.sideOverlay} />
        </View>

        <View style={styles.bottomOverlay}>
          <Text style={styles.scanText}>Position UPI QR Code within the frame</Text>
          <TouchableOpacity style={styles.cancelBtn} onPress={() => navigation.goBack()}>
            <Text style={styles.cancelBtnText}>Cancel Scan</Text>
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#000' },
  centered: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 20, backgroundColor: colors.background },
  permissionText: { fontSize: 16, color: colors.textMuted, textAlign: 'center', marginBottom: 20, lineHeight: 24 },
  permissionBtn: { backgroundColor: colors.primary, padding: 16, borderRadius: 12, width: '100%', alignItems: 'center' },
  permissionBtnText: { color: 'white', fontWeight: 'bold', fontSize: 16 },
  cancelLink: { marginTop: 20 },
  cancelLinkText: { color: colors.primary, fontWeight: '600', fontSize: 16 },
  
  // Overlay Styles to create the "Cutout" effect
  overlay: { flex: 1, position: 'absolute', top: 0, left: 0, right: 0, bottom: 0 },
  topOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.6)' },
  bottomOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.6)', alignItems: 'center', paddingTop: 30 },
  middleRow: { flexDirection: 'row', height: SCAN_BOX_SIZE },
  sideOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.6)' },
  
  // The transparent box where the camera shows through
  scanBox: { width: SCAN_BOX_SIZE, height: SCAN_BOX_SIZE, backgroundColor: 'transparent', overflow: 'hidden' },
  
  // The Laser
  laser: { width: '100%', height: 3, backgroundColor: colors.primary, shadowColor: colors.primary, shadowOffset: { width: 0, height: 0 }, shadowOpacity: 1, shadowRadius: 10, elevation: 5 },
  
  // The Corner Brackets
  corner: { position: 'absolute', width: 40, height: 40, borderColor: colors.primary },
  topLeft: { top: 0, left: 0, borderTopWidth: 4, borderLeftWidth: 4, borderTopLeftRadius: 12 },
  topRight: { top: 0, right: 0, borderTopWidth: 4, borderRightWidth: 4, borderTopRightRadius: 12 },
  bottomLeft: { bottom: 0, left: 0, borderBottomWidth: 4, borderLeftWidth: 4, borderBottomLeftRadius: 12 },
  bottomRight: { bottom: 0, right: 0, borderBottomWidth: 4, borderRightWidth: 4, borderBottomRightRadius: 12 },
  
  scanText: { color: 'white', fontSize: 16, fontWeight: '600', marginBottom: 40 },
  cancelBtn: { padding: 15, backgroundColor: 'rgba(255,255,255,0.2)', borderRadius: 10, paddingHorizontal: 30 },
  cancelBtnText: { color: 'white', fontWeight: 'bold', fontSize: 16 }
});