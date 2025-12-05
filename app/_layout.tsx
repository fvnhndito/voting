import { auth } from '@/api/firebaseConfig';
import { removeItem, setJSON } from '@/api/storage';
import { Stack, useRouter, useSegments } from 'expo-router';
import { onAuthStateChanged, User } from 'firebase/auth';
import { useEffect, useState } from 'react';

export default function RootLayout() {
  const router = useRouter();
  const segments = useSegments();
  const [initializing, setInitializing] = useState(true);
  const [user, setUser] = useState<User | null>(null);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (currentUser) => {
      setUser(currentUser);
      if (currentUser) {
        await setJSON('user', { uid: currentUser.uid, email: currentUser.email });
      } else {
        await removeItem('user');
      }
      setInitializing(false);
    });

    return unsubscribe;
  }, []);

  useEffect(() => {
    if (initializing) return;

    const inProtectedGroup = segments[0] === '(tabs)';

    if (!user && inProtectedGroup) {
      router.replace('/login');
    } else if (user && (segments[0] === 'login' || segments[0] === 'register' || !segments[0])) {
      router.replace('/(tabs)');
    }
  }, [initializing, router, segments, user]);

  if (initializing) {
    return null;
  }

  return (
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Screen name="(tabs)" />
      <Stack.Screen name="login" />
      <Stack.Screen name="register" />
      <Stack.Screen name="modal" options={{ presentation: 'modal' }} />
    </Stack>
  );
}