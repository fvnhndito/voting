import * as SecureStore from 'expo-secure-store';

// Expo Go compatible async storage helpers using SecureStore
export async function setItem(key: string, value: string): Promise<void> {
  await SecureStore.setItemAsync(key, value);
}

export async function getItem(key: string): Promise<string | null> {
  return await SecureStore.getItemAsync(key);
}

export async function removeItem(key: string): Promise<void> {
  await SecureStore.deleteItemAsync(key);
}

export async function setJSON(key: string, value: any): Promise<void> {
  await setItem(key, JSON.stringify(value));
}

export async function getJSON<T = unknown>(key: string): Promise<T | null> {
  const raw = await getItem(key);
  if (!raw) return null;
  try {
    return JSON.parse(raw) as T;
  } catch {
    return null;
  }
}
