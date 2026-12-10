import React, { useState, useEffect, useRef } from 'react';
import {
  View, Text, TextInput, TouchableOpacity, StyleSheet,
  KeyboardAvoidingView, Platform, Alert, ScrollView,
  Animated, StatusBar,
} from 'react-native';
import { colors } from '../theme/colors';
import { upiService } from '../services/upiService';
import { validateUpiId } from '../utils/validators';
import CustomInput from '../components/ui/CustomInput';
import PrimaryButton from '../components/ui/PrimaryButton';

const REASONS = [
  '💸  Fake merchant / shop',
  '📱  Impersonating a contact',
  '🎁  Fake prize / lottery',
  '👮  Fake government official',
  '🛒  Online purchase scam',
  '💼  Job / investment fraud',
];

export default function ReportScreen({ route, navigation }) {
  const prefill = route?.params?.prefillUpiId || '';
  const [upiId, setUpiId] = useState(prefill);
  const [reason, setReason] = useState('');
  const [selectedTag, setSelectedTag] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [upiError, setUpiError] = useState('');

  const slideAnim = useRef(new Animated.Value(50)).current;
  const fadeAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, { toValue: 1, duration: 400, useNativeDriver: true }),
      Animated.spring(slideAnim, { toValue: 0, tension: 50, friction: 8, useNativeDriver: true }),
    ]).start();
  }, []);

  const submitReport = async () => {
    const validation = validateUpiId(upiId);
    if (!validation.isValid) {
      setUpiError(validation.error);
      return;
    }
    setUpiError('');
    setIsSubmitting(true);

    const fullReason = [selectedTag, reason].filter(Boolean).join(' — ');

    try {
      await upiService.reportUpiId(upiId.trim().toLowerCase(), fullReason || undefined);
      Alert.alert(
        '✅ Report Submitted',
        'Thank you for protecting the community. This UPI ID has been flagged in our database.',
        [{ text: 'Done', onPress: () => navigation.goBack() }]
      );
    } catch (error) {
      Alert.alert('Submission Failed', 'Could not reach the server. Please try again later.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <StatusBar barStyle="light-content" backgroundColor={colors.background} />

      <View style={styles.topBar}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
          <Text style={styles.backIcon}>‹</Text>
          <Text style={styles.backText}>Back</Text>
        </TouchableOpacity>
      </View>

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <Animated.View style={{ opacity: fadeAnim, transform: [{ translateY: slideAnim }] }}>
          {/* Header */}
          <View style={styles.header}>
            <View style={styles.iconBadge}>
              <Text style={styles.iconText}>🚨</Text>
            </View>
            <Text style={styles.title}>Report a Scammer</Text>
            <Text style={styles.subtitle}>
              Help protect millions of users by flagging fraudulent UPI addresses.
              Every report strengthens our AI model.
            </Text>
          </View>

          {/* Form Card */}
          <View style={styles.card}>
            <CustomInput
              value={upiId}
              onChangeText={(t) => { setUpiId(t); setUpiError(''); }}
              placeholder="e.g. fake@ybl"
              label="Scammer's UPI ID"
              error={upiError}
              editable={!isSubmitting}
            />

            {/* Quick reason tags */}
            <Text style={styles.sectionLabel}>Scam Type  (optional)</Text>
            <View style={styles.tagsGrid}>
              {REASONS.map((tag) => (
                <TouchableOpacity
                  key={tag}
                  style={[
                    styles.tag,
                    selectedTag === tag && styles.tagSelected,
                  ]}
                  onPress={() => setSelectedTag(selectedTag === tag ? null : tag)}
                  disabled={isSubmitting}
                >
                  <Text style={[styles.tagText, selectedTag === tag && styles.tagTextSelected]}>
                    {tag}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>

            {/* Description */}
            <Text style={styles.sectionLabel}>Additional Details  (optional)</Text>
            <View style={styles.textAreaWrapper}>
              <TextInput
                style={styles.textArea}
                placeholder="Describe what happened..."
                placeholderTextColor={colors.textMuted}
                value={reason}
                onChangeText={setReason}
                multiline={true}
                numberOfLines={4}
                editable={!isSubmitting}
                textAlignVertical="top"
              />
            </View>
          </View>

          {/* Disclaimer */}
          <View style={styles.disclaimer}>
            <Text style={styles.disclaimerText}>
              🔒  Reports are anonymous and stored securely. False reports may be removed by our moderation system.
            </Text>
          </View>

          <PrimaryButton
            title="Submit Report"
            onPress={submitReport}
            loading={isSubmitting}
            variant="danger"
          />
        </Animated.View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  topBar: {
    paddingHorizontal: 20, paddingTop: 60, paddingBottom: 10,
  },
  backBtn: { flexDirection: 'row', alignItems: 'center', gap: 4, alignSelf: 'flex-start' },
  backIcon: { fontSize: 26, color: colors.textSecondary, lineHeight: 26 },
  backText: { fontSize: 16, color: colors.textSecondary },

  scrollContent: { padding: 24, paddingTop: 8 },

  header: { alignItems: 'center', marginBottom: 28 },
  iconBadge: {
    width: 70, height: 70, borderRadius: 35,
    backgroundColor: colors.dangerSurface,
    borderWidth: 1.5, borderColor: colors.dangerBorder,
    alignItems: 'center', justifyContent: 'center', marginBottom: 16,
  },
  iconText: { fontSize: 32 },
  title: { fontSize: 24, fontWeight: '800', color: colors.text, marginBottom: 10, textAlign: 'center' },
  subtitle: {
    fontSize: 14, color: colors.textSecondary, textAlign: 'center',
    lineHeight: 22, paddingHorizontal: 20,
  },

  card: {
    backgroundColor: colors.surface, borderRadius: 20, padding: 20,
    borderWidth: 1, borderColor: colors.borderSubtle, marginBottom: 16,
  },

  sectionLabel: {
    fontSize: 11, fontWeight: '700', color: colors.textSecondary,
    letterSpacing: 1, textTransform: 'uppercase', marginBottom: 10,
  },

  tagsGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 20 },
  tag: {
    paddingHorizontal: 12, paddingVertical: 8, borderRadius: 20,
    borderWidth: 1, borderColor: colors.borderSubtle,
    backgroundColor: colors.surfaceElevated,
  },
  tagSelected: {
    borderColor: colors.dangerBorder,
    backgroundColor: colors.dangerSurface,
  },
  tagText: { fontSize: 12, color: colors.textSecondary, fontWeight: '500' },
  tagTextSelected: { color: colors.danger, fontWeight: '700' },

  textAreaWrapper: {
    borderWidth: 1.5, borderColor: colors.border,
    borderRadius: 12, backgroundColor: colors.surfaceElevated,
    marginBottom: 4,
  },
  textArea: {
    padding: 14, fontSize: 15, color: colors.text,
    minHeight: 100,
  },

  disclaimer: {
    backgroundColor: colors.surfaceElevated, borderRadius: 12,
    padding: 14, marginBottom: 20,
    borderWidth: 1, borderColor: colors.borderSubtle,
  },
  disclaimerText: { fontSize: 12, color: colors.textSecondary, lineHeight: 18 },
});