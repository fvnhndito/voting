import { auth } from '@/api/firebaseConfig';
import { getJSON, setJSON } from '@/api/storage';
import { router } from 'expo-router';
import { signInWithEmailAndPassword } from 'firebase/auth';
import React, { useEffect, useState } from 'react';
import {
  Alert,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  SafeAreaView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';

export default function LoginScreen() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState<'login' | null>(null);

  // auto-login kalau sudah ada user di storage
  useEffect(() => {
    (async () => {
      const cached = await getJSON<{ uid: string; email: string }>('user');
      if (cached?.email) {
        router.replace('/(tabs)');
      }
    })();
  }, []);

  const handleSuccess = async (userEmail: string | null, uid: string) => {
    await setJSON('user', { uid, email: userEmail });
    router.replace('/(tabs)');
  };

  const validateForm = () => {
    if (!email.trim() || !password) {
      Alert.alert('Lengkapi data', 'Email dan password wajib diisi.');
      return false;
    }
    return true;
  };

  const onLogin = async () => {
    if (!validateForm()) return;
    try {
      setSubmitting('login');
      const credential = await signInWithEmailAndPassword(
        auth,
        email.trim(),
        password
      );
      await handleSuccess(credential.user.email, credential.user.uid);
    } catch (error: any) {
      Alert.alert(
        'Login gagal',
        error.message ?? 'Terjadi kesalahan saat login.'
      );
    } finally {
      setSubmitting(null);
    }
  };

  const goToRegister = () => {
    router.push('/register');
  };

  return (
    <SafeAreaView style={styles.safe}>
      <KeyboardAvoidingView
        behavior={Platform.select({ ios: 'padding', android: undefined })}
        style={styles.flex}
      >
        <View style={styles.container}>
          <Text style={styles.title}>Selamat Datang Informatics</Text>
          <Text style={styles.subtitle}>Masukan Email dan Password.</Text>

          <View style={styles.field}>
            <Text style={styles.label}>Email</Text>
            <TextInput
              style={styles.input}
              placeholder="contoh@email.com"
              placeholderTextColor="#94a3b8"
              autoCapitalize="none"
              keyboardType="email-address"
              value={email}
              onChangeText={setEmail}
            />
          </View>

          <View style={styles.field}>
            <Text style={styles.label}>Password</Text>
            <TextInput
              style={styles.input}
              placeholder="Password"
              placeholderTextColor="#94a3b8"
              secureTextEntry
              value={password}
              onChangeText={setPassword}
            />
          </View>

          <Pressable
            style={[styles.button, submitting === 'login' && styles.buttonDisabled]}
            onPress={onLogin}
            disabled={submitting !== null}
          >
            <Text style={styles.buttonText}>
              {submitting === 'login' ? 'Memproses...' : 'Login'}
            </Text>
          </Pressable>

          <Pressable style={[styles.linkButton]} onPress={goToRegister}>
            <Text style={styles.linkText}>
              Belum punya akun? Daftar di sini
            </Text>
          </Pressable>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  safe: { flex: 1, backgroundColor: '#0a0e27' },
  container: { flex: 1, padding: 24, justifyContent: 'center' },
  title: {
    fontSize: 26,
    fontWeight: '800',
    color: '#f8fafc',
    marginBottom: 8,
    textAlign: 'center',
  },
  subtitle: {
    fontSize: 14,
    color: '#94a3b8',
    textAlign: 'center',
    marginBottom: 32,
  },
  field: { marginBottom: 16 },
  label: { color: '#cbd5f5', marginBottom: 6, fontWeight: '600' },
  input: {
    backgroundColor: '#1e1b4b',
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 14,
    color: '#fff',
    borderWidth: 1,
    borderColor: '#2e226a',
  },
  button: {
    backgroundColor: '#2563eb',
    borderRadius: 12,
    paddingVertical: 14,
    alignItems: 'center',
    marginTop: 12,
  },
  buttonText: { color: '#f8fafc', fontWeight: '700', fontSize: 15 },
  buttonDisabled: { opacity: 0.7 },
  linkButton: { marginTop: 16, alignItems: 'center' },
  linkText: { color: '#93c5fd', fontSize: 14 },
});