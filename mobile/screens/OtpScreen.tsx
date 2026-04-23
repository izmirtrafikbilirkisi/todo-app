import React, { useState } from 'react';
import {
  View, Text, TextInput, TouchableOpacity, StyleSheet,
  ActivityIndicator, KeyboardAvoidingView, Platform, ScrollView,
} from 'react-native';
import { supabase } from '../lib/supabase';
import { colors, radius, spacing } from '../theme';

type Props = {
  email: string;
  onBack: () => void;
};

export default function OtpScreen({ email, onBack }: Props) {
  const [code, setCode]         = useState('');
  const [error, setError]       = useState<string | null>(null);
  const [info, setInfo]         = useState<string | null>(null);
  const [loading, setLoading]   = useState(false);
  const [resending, setResending] = useState(false);

  async function handleVerify() {
    setError(null); setInfo(null);
    if (code.length < 6) { setError('6 haneli kodu girin.'); return; }

    setLoading(true);
    const { error } = await supabase.auth.verifyOtp({
      email,
      token: code,
      type: 'signup',
    });
    setLoading(false);

    if (error) {
      if (error.message.includes('expired') || error.message.includes('invalid')) {
        setError('Kod geçersiz veya süresi dolmuş. Yeniden kod isteyebilirsiniz.');
      } else {
        setError(error.message);
      }
      return;
    }
    // Başarılı — App.tsx listener tarafından otomatik todo ekranına geçilecek.
  }

  async function handleResend() {
    setError(null); setInfo(null); setResending(true);
    const { error } = await supabase.auth.resend({ type: 'signup', email });
    setResending(false);
    if (error) setError(error.message);
    else setInfo('Yeni kod e-postanıza gönderildi.');
  }

  return (
    <KeyboardAvoidingView
      style={{ flex: 1 }}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">
        <View style={styles.card}>
          <View style={styles.header}>
            <Text style={styles.icon}>📬</Text>
            <Text style={styles.title}>Kodu Girin</Text>
            <Text style={styles.subtitle}>E-postanızdaki 6 haneli kodu yazın</Text>
          </View>

          <View style={styles.body}>
            <Text style={styles.emailLabel}>Kod şu adrese gönderildi:</Text>
            <Text style={styles.emailValue}>{email}</Text>

            {error && (
              <View style={styles.alertError}>
                <Text style={styles.alertErrorText}>{error}</Text>
              </View>
            )}
            {info && (
              <View style={styles.alertInfo}>
                <Text style={styles.alertInfoText}>{info}</Text>
              </View>
            )}

            <TextInput
              style={styles.otpInput}
              placeholder="● ● ● ● ● ●"
              keyboardType="number-pad"
              maxLength={6}
              value={code}
              onChangeText={(t) => setCode(t.replace(/\D/g, ''))}
              editable={!loading}
              placeholderTextColor={colors.subtle}
              autoFocus
            />

            <TouchableOpacity
              style={[styles.btnPrimary, loading && styles.btnDisabled]}
              onPress={handleVerify}
              disabled={loading || code.length !== 6}
            >
              {loading
                ? <ActivityIndicator color="#fff" />
                : <Text style={styles.btnPrimaryText}>Doğrula</Text>}
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.resendBtn}
              onPress={handleResend}
              disabled={resending || loading}
            >
              <Text style={styles.resendText}>
                {resending ? 'Gönderiliyor...' : 'Kodu tekrar gönder'}
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.backBtn}
              onPress={onBack}
              disabled={loading}
            >
              <Text style={styles.backText}>← Giriş ekranına dön</Text>
            </TouchableOpacity>
          </View>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flexGrow: 1, justifyContent: 'center', padding: spacing.lg, backgroundColor: colors.bg },
  card:      { backgroundColor: colors.card, borderRadius: radius.xl, overflow: 'hidden', elevation: 4, shadowColor: '#000', shadowOpacity: 0.08, shadowRadius: 12, shadowOffset: { width: 0, height: 4 } },
  header:    { backgroundColor: colors.primary, padding: spacing.xl, alignItems: 'center' },
  icon:      { fontSize: 50, marginBottom: 6 },
  title:     { color: '#fff', fontSize: 22, fontWeight: '700' },
  subtitle:  { color: 'rgba(255,255,255,0.82)', fontSize: 13, marginTop: 4, textAlign: 'center' },
  body:      { padding: spacing.xl },
  emailLabel:{ fontSize: 12, color: colors.muted, textAlign: 'center' },
  emailValue:{ fontSize: 15, color: colors.primary, fontWeight: '700', textAlign: 'center', marginTop: 2, marginBottom: spacing.xl },
  otpInput:  {
    borderWidth: 2, borderColor: colors.primaryLight, borderRadius: radius.md,
    padding: 14, fontSize: 30, fontWeight: '700', letterSpacing: 14,
    color: colors.primary, textAlign: 'center',
    marginBottom: spacing.xl, marginTop: spacing.md,
    fontFamily: Platform.OS === 'ios' ? 'Courier' : 'monospace',
  },
  btnPrimary:{ backgroundColor: colors.primary, padding: 13, borderRadius: radius.md, alignItems: 'center' },
  btnDisabled:{ opacity: 0.5 },
  btnPrimaryText:{ color: '#fff', fontSize: 15, fontWeight: '700' },
  resendBtn: { padding: spacing.md, alignItems: 'center', marginTop: spacing.sm },
  resendText:{ color: colors.primary, fontSize: 14, fontWeight: '600', textDecorationLine: 'underline' },
  backBtn:   { padding: spacing.sm, alignItems: 'center', marginTop: spacing.xs },
  backText:  { color: colors.muted, fontSize: 13 },
  alertError:{ backgroundColor: colors.errorBg, borderRadius: radius.sm, padding: 10, marginBottom: spacing.sm },
  alertErrorText: { color: colors.errorText, fontSize: 13 },
  alertInfo: { backgroundColor: colors.successBg, borderRadius: radius.sm, padding: 10, marginBottom: spacing.sm },
  alertInfoText: { color: '#065f46', fontSize: 13 },
});
