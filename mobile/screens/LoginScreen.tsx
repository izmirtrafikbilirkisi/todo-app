import React, { useState } from 'react';
import {
  View, Text, TextInput, TouchableOpacity, StyleSheet,
  ActivityIndicator, KeyboardAvoidingView, Platform, ScrollView,
} from 'react-native';
import { supabase } from '../lib/supabase';
import { colors, radius, spacing } from '../theme';

type Props = {
  onGoRegister: () => void;
  onNeedConfirm: (email: string) => void;
};

export default function LoginScreen({ onGoRegister, onNeedConfirm }: Props) {
  const [email, setEmail]       = useState('');
  const [password, setPassword] = useState('');
  const [error, setError]       = useState<string | null>(null);
  const [loading, setLoading]   = useState(false);

  async function handleLogin() {
    setError(null);
    if (!email.trim() || !password) {
      setError('E-posta ve şifre zorunludur.');
      return;
    }
    setLoading(true);
    const { error } = await supabase.auth.signInWithPassword({
      email: email.trim(),
      password,
    });
    setLoading(false);

    if (error) {
      if (error.message.includes('Email not confirmed')) {
        onNeedConfirm(email.trim());
        return;
      }
      if (error.message.includes('Invalid login')) {
        setError('E-posta veya şifre hatalı.');
      } else {
        setError(error.message);
      }
    }
    // Başarılı ise App.tsx'teki onAuthStateChange listener ekranı değiştirir.
  }

  return (
    <KeyboardAvoidingView
      style={{ flex: 1 }}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">
        <View style={styles.card}>
          <View style={styles.header}>
            <Text style={styles.icon}>📝</Text>
            <Text style={styles.title}>Yapılacaklar</Text>
            <Text style={styles.subtitle}>Hesabınıza giriş yapın</Text>
          </View>

          <View style={styles.body}>
            {error && (
              <View style={styles.alertError}>
                <Text style={styles.alertErrorText}>{error}</Text>
              </View>
            )}

            <Text style={styles.label}>E-POSTA</Text>
            <TextInput
              style={styles.input}
              placeholder="ornek@email.com"
              autoCapitalize="none"
              keyboardType="email-address"
              value={email}
              onChangeText={setEmail}
              editable={!loading}
              placeholderTextColor={colors.subtle}
            />

            <Text style={styles.label}>ŞİFRE</Text>
            <TextInput
              style={styles.input}
              placeholder="Şifreniz"
              secureTextEntry
              value={password}
              onChangeText={setPassword}
              editable={!loading}
              placeholderTextColor={colors.subtle}
              onSubmitEditing={handleLogin}
            />

            <TouchableOpacity
              style={[styles.btnPrimary, loading && styles.btnDisabled]}
              onPress={handleLogin}
              disabled={loading}
            >
              {loading
                ? <ActivityIndicator color="#fff" />
                : <Text style={styles.btnPrimaryText}>Giriş Yap</Text>}
            </TouchableOpacity>

            <View style={styles.divider} />

            <View style={styles.footer}>
              <Text style={styles.footerText}>Hesabınız yok mu?</Text>
              <TouchableOpacity onPress={onGoRegister} disabled={loading}>
                <Text style={styles.footerLink}>Kayıt Ol</Text>
              </TouchableOpacity>
            </View>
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
  icon:      { fontSize: 44, marginBottom: 6 },
  title:     { color: '#fff', fontSize: 22, fontWeight: '700' },
  subtitle:  { color: 'rgba(255,255,255,0.82)', fontSize: 13, marginTop: 4 },
  body:      { padding: spacing.xl },
  label:     { fontSize: 11, fontWeight: '700', color: colors.muted, letterSpacing: 0.8, marginBottom: 6, marginTop: spacing.md },
  input:     { borderWidth: 2, borderColor: colors.border, borderRadius: radius.md, padding: 11, fontSize: 15, color: colors.text, marginBottom: spacing.xs },
  btnPrimary:{ backgroundColor: colors.primary, padding: 13, borderRadius: radius.md, alignItems: 'center', marginTop: spacing.xl },
  btnDisabled:{ opacity: 0.6 },
  btnPrimaryText:{ color: '#fff', fontSize: 15, fontWeight: '700' },
  divider:   { height: 1, backgroundColor: colors.border, marginVertical: spacing.lg },
  footer:    { flexDirection: 'row', justifyContent: 'center', alignItems: 'center', gap: 6 },
  footerText:{ color: colors.muted, fontSize: 14 },
  footerLink:{ color: colors.primary, fontSize: 14, fontWeight: '700' },
  alertError:{ backgroundColor: colors.errorBg, borderRadius: radius.sm, padding: 10, marginBottom: spacing.md },
  alertErrorText: { color: colors.errorText, fontSize: 13 },
});
