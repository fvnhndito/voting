import { auth, db } from '@/api/firebaseConfig';
import { setJSON } from '@/api/storage';
import { router } from 'expo-router';
import { collection, addDoc } from 'firebase/firestore';
import { createUserWithEmailAndPassword } from 'firebase/auth';
import React, { useState } from 'react';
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

export default function RegisterScreen() {
  const [fullName, setFullName] = useState('');
  const [nim, setNim] = useState('');
  const [email, setEmail] = useState('');
  const [prodi, setProdi] = useState('Informatika');
  const [angkatan, setAngkatan] = useState('2025');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState<boolean>(false);

  const validateForm = () => {
    if (!fullName.trim() || !nim.trim() || !email.trim() || !password) {
      Alert.alert(
        'Lengkapi data',
        'Nama lengkap, NIM, email, dan password wajib diisi.'
      );
      return false;
    }
    return true;
  };

  const handleSuccess = async (userEmail: string | null, uid: string) => {
    await setJSON('user', { uid, email: userEmail });
    router.replace('/(tabs)');
  };

  const onRegister = async () => {
    if (!validateForm()) return;
    try {
      setSubmitting(true);

      const nameTrim = fullName.trim();
      const nimTrim = nim.trim();

      // Buat user di Authentication
      const credential = await createUserWithEmailAndPassword(
        auth,
        email.trim(),
        password
      );

      // Simpan data mahasiswa di Firestore
      await addDoc(collection(db, 'mahasiswa'), {
        uid: credential.user.uid,
        email: credential.user.email,
        nama: nameTrim,
        nim: nimTrim,
        prodi: prodi.trim(),
        angkatan: Number(angkatan) || 2025,
        createdAt: new Date().toISOString(),
      });

      Alert.alert('Registrasi berhasil', 'Akun dan data mahasiswa berhasil dibuat.');
      await handleSuccess(credential.user.email, credential.user.uid);
    } catch (error: any) {
      Alert.alert(
        'Registrasi gagal',
        error.message ?? 'Terjadi kesalahan saat registrasi.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  const backToLogin = () => {
    router.replace('/login');
  };

  return (
    <SafeAreaView style={styles.safe}>
      <KeyboardAvoidingView
        behavior={Platform.select({ ios: 'padding', android: undefined })}
        style={styles.flex}
      >
        <View style={styles.container}>
          <Text style={styles.title}>Daftar Akun Mahasiswa</Text>
          <Text style={styles.subtitle}>
            Isi data diri kamu untuk mengikuti sistem voting.
          </Text>

          <View style={styles.field}>
            <Text style={styles.label}>Nama Lengkap</Text>
            <TextInput
              style={styles.input}
              placeholder="Nama lengkap kamu"
              placeholderTextColor="#94a3b8"
              value={fullName}
              onChangeText={setFullName}
            />
          </View>

          <View style={styles.field}>
            <Text style={styles.label}>NIM</Text>
            <TextInput
              style={styles.input}
              placeholder="NIM kamu"
              placeholderTextColor="#94a3b8"
              value={nim}
              keyboardType='numeric'
              onChangeText={setNim}
            />
          </View>

          <View style={styles.field}>
            <Text style={styles.label}>Angkatan</Text>
            <TextInput
              style={styles.input}
              placeholder="2025"
              placeholderTextColor="#94a3b8"
              value={angkatan}
              onChangeText={setAngkatan}
              keyboardType="numeric"
            />
          </View>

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
            style={[styles.button, submitting && styles.buttonDisabled]}
            onPress={onRegister}
            disabled={submitting}
          >
            <Text style={styles.buttonText}>
              {submitting ? 'Mendaftarkan...' : 'Daftar'}
            </Text>
          </Pressable>

          <Pressable style={styles.linkButton} onPress={backToLogin}>
            <Text style={styles.linkText}>Sudah punya akun? Login</Text>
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
    marginBottom: 24,
  },
  field: { marginBottom: 14 },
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
    backgroundColor: '#22c55e',
    borderRadius: 12,
    paddingVertical: 14,
    alignItems: 'center',
    marginTop: 16,
  },
  buttonText: { color: '#f8fafc', fontWeight: '700', fontSize: 15 },
  buttonDisabled: { opacity: 0.7 },
  linkButton: { marginTop: 16, alignItems: 'center' },
  linkText: { color: '#93c5fd', fontSize: 14 },
});