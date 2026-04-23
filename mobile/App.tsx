import React, { useEffect, useState } from 'react';
import { View, ActivityIndicator, StyleSheet, StatusBar } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import type { Session } from '@supabase/supabase-js';
import { supabase } from './lib/supabase';
import LoginScreen from './screens/LoginScreen';
import RegisterScreen from './screens/RegisterScreen';
import OtpScreen from './screens/OtpScreen';
import TodoScreen from './screens/TodoScreen';
import { colors } from './theme';

type AuthScreen = 'login' | 'register' | 'otp';

export default function App() {
  const [session, setSession] = useState<Session | null>(null);
  const [ready, setReady]     = useState(false);
  const [screen, setScreen]   = useState<AuthScreen>('login');
  const [otpEmail, setOtpEmail] = useState('');

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      setSession(data.session);
      setReady(true);
    });

    const { data: listener } = supabase.auth.onAuthStateChange((_event, s) => {
      setSession(s);
    });

    return () => { listener.subscription.unsubscribe(); };
  }, []);

  if (!ready) {
    return (
      <View style={styles.splash}>
        <ActivityIndicator color={colors.primary} size="large" />
      </View>
    );
  }

  if (session?.user) {
    return (
      <SafeAreaProvider>
        <StatusBar barStyle="light-content" backgroundColor={colors.primary} />
        <TodoScreen
          userEmail={session.user.email ?? ''}
          userId={session.user.id}
        />
      </SafeAreaProvider>
    );
  }

  return (
    <SafeAreaProvider>
      <StatusBar barStyle="light-content" backgroundColor={colors.primary} />
      {screen === 'login' && (
        <LoginScreen
          onGoRegister={() => setScreen('register')}
          onNeedConfirm={(email) => { setOtpEmail(email); setScreen('otp'); }}
        />
      )}
      {screen === 'register' && (
        <RegisterScreen
          onGoLogin={() => setScreen('login')}
          onRegistered={(email) => { setOtpEmail(email); setScreen('otp'); }}
        />
      )}
      {screen === 'otp' && (
        <OtpScreen
          email={otpEmail}
          onBack={() => setScreen('login')}
        />
      )}
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  splash: {
    flex: 1,
    backgroundColor: colors.bg,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
