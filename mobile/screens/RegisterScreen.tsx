import React, { useState } from 'react';
import {
  View, Text, TextInput, TouchableOpacity, StyleSheet,
  ActivityIndicator, KeyboardAvoidingView, Platform, ScrollView,
} from 'react-native';
import { supabase } from '../lib/supabase';
import { colors, radius, spacing } from '../theme';

type Props = {
  onGoLogin: () => void;
  onRegistered: (email: string) => void;
};

export default function RegisterScreen({ onGoLogin, onRegistered }: Props) {
  const [email, setEmail]       = useState('');
  const [password, setPassword] = useState('');
  const [password2, setPassword2] = useState('');
  const [error, setError]       = useState<string | null>(null);
  const [loading, setLoading]   = useState(false);

  async function handleRegister() {
    setError(null);
    if (!email.trim() || !password) return setError('E-posta ve şifre zorunludur.');
    if (password !== password2)     return setError('Şifreler eşleşmiyor.');
    if (password.length < 6)        return setError('Şifre en az 6 karakter olmalıdır.');

    setLoading(true);
    const { error } = await supabase.auth.signUp({
      email: email.trim(),
      password,
    });
    setLoading(false);

    if (error) {
      setError(error.message);
      return;
    }
    onRegistered(email.trim());
  }

  return (
    <KeyboardAvoidingView
      style={{ flex: 1 }}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">
        <View style={styles.card}>
          <View style={styles.header}>
            <Text style={styles.icon}>🚀</Text>
            <Text style={styles.title}>Kayıt Ol</Text>
            <Text style={styles.subtitle}>Yeni hesap oluşturun</Text>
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
              placeholder="En az 6 karakter"
              secureTextEntry
              value={password}
              onChangeText={setPassword}
              editable={!loading}
              placeholderTextColor={colors.subtle}
            />

            <Text style={styles.label}>ŞİFRE TEKRAR</Text>
            <TextInput
              style={styles.input}
              placeholder="Şifreyi tekrar girin"
              secureTextEntry
              value={password2}
              onChangeText={setPassword2}
              editable={!loading}
              placeholderTextColor={colors.subtle}
              onSubmitEditing={handleRegister}
            />

            <TouchableOpacity
              style={[styles.btnPrimary, loading && styles.btnDisabled]}
              onPress={handleRegister}
              disabled={loading}
            >
              {loading
                ? <ActivityIndicator color="#fff" />
                : <Text style={styles.btnPrimaryText}>Kayıt Ol</Text>}
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.btnGhost}
              onPress={onGoLogin}
              disabled={loading}
            >
              <Text style={styles.btnGhostText}>Zaten hesabım var</Text>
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
  icon:      { fontSize: 44, marginBottom: 6 },
  title:     { color: '#fff', fontSize: 22, fontWeight: '700' },
  subtitle:  { color: 'rgba(255,255,255,0.82)', fontSize: 13, marginTop: 4 },
  body:      { padding: spacing.xl },
  label:     { fontSize: 11, fontWeight: '700', color: colors.muted, letterSpacing: 0.8, marginBottom: 6, marginTop: spacing.md },
  input:     { borderWidth: 2, borderColor: colors.border, borderRadius: radius.md, padding: 11, fontSize: 15, color: colors.text, marginBottom: spacing.xs },
  btnPrimary:{ backgroundColor: colors.primary, padding: 13, borderRadius: radius.md, alignItems: 'center', marginTop: spacing.xl },
  btnDisabled:{ opacity: 0.6 },
  btnPrimaryText:{ color: '#fff', fontSize: 15, fontWeight: '700' },
  btnGhost:  { padding: 12, borderRadius: radius.md, alignItems: 'center', marginTop: spacing.sm, borderWidth: 2, borderColor: colors.primaryLight },
  btnGhostText: { color: colors.primary, fontSize: 14, fontWeight: '700' },
  alertError:{ backgroundColor: colors.errorBg, borderRadius: radius.sm, padding: 10, marginBottom: spacing.md },
  alertErrorText: { color: colors.errorText, fontSize: 13 },
});
