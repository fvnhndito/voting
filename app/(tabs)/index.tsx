import { auth, db } from '@/api/firebaseConfig';
import { getJSON, removeItem, setJSON } from '@/api/storage';
import { CandidateCard } from '@/components/candidate-card';
import { ResultsBox } from '@/components/results-box';
import { Candidate, INITIAL_CANDIDATES } from '@/constants/candidates';
import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import { onAuthStateChanged, signOut } from 'firebase/auth';
import { addDoc, collection, doc, getDocs, increment, onSnapshot, setDoc } from 'firebase/firestore';
import React, { useEffect, useState } from 'react';
import { Alert, Keyboard, Pressable, SafeAreaView, ScrollView, StyleSheet, Text, View } from 'react-native';

type Mahasiswa = {
  id: string;
  nama: string;
  nim: string;
  prodi: string;
  angkatan: number;
  email: string;
};

export default function HomeScreen() {
  const [votersName, setVotersName] = useState('');
  const [votersNim, setVotersNim] = useState('');
  const [candidates, setCandidates] = useState<Candidate[]>(INITIAL_CANDIDATES);
  const [votedList, setVotedList] = useState<Record<string, boolean>>({});
  const [fieldsLocked, setFieldsLocked] = useState(false);

  // 🔹 tambahan untuk tugas Firebase + Firestore
  const [userEmail, setUserEmail] = useState<string | null>(null);
  const [mahasiswa, setMahasiswa] = useState<Mahasiswa[]>([]);
  const [loadingMahasiswa, setLoadingMahasiswa] = useState(true);

  // Auth state listener; redirect if not logged in
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (currentUser) => {
      if (currentUser?.email) {
        setUserEmail(currentUser.email);
        await setJSON('user', { email: currentUser.email, uid: currentUser.uid });
      } else {
        setUserEmail(null);
      }
    });
    return unsubscribe;
  }, []);

  useEffect(() => {
    // On mount, check cached user; if none and no auth user -> go to login
    (async () => {
      const cached = await getJSON<{ email: string }>('user');
      if (!cached?.email && !userEmail) {
        router.replace('/login');
      }
    })();
  }, [userEmail]);

  useEffect(() => {
    const fetchMahasiswa = async () => {
      try {
        setLoadingMahasiswa(true);
        const colRef = collection(db, 'mahasiswa');
        const snapshot = await getDocs(colRef);

        const data: Mahasiswa[] = snapshot.docs.map((doc) => {
          const d = doc.data() as Omit<Mahasiswa, 'id'>;
          return {
            id: doc.id,
            ...d,
          };
        });

        setMahasiswa(data);
      } catch (error) {
        console.log('Error fetch mahasiswa:', error);
        Alert.alert('Error', 'Gagal memuat data mahasiswa');
      } finally {
        setLoadingMahasiswa(false);
      }
    };

    fetchMahasiswa();
  }, []);

  // Real-time vote listener from Firestore
  useEffect(() => {
    console.log('[voteTally] Setting up listener...');
    const votesRef = collection(db, 'voteTally');
    const unsubscribe = onSnapshot(
      votesRef, 
      (snapshot) => {
        console.log('[voteTally] Snapshot received, docs count:', snapshot.size);
        const tallies: Record<number, number> = {};
        snapshot.forEach((docSnap) => {
          const data = docSnap.data();
          console.log('[voteTally] Doc:', docSnap.id, JSON.stringify(data));
          
          // Try to get candidateId from data or parse from doc ID (candidate1 -> 1)
          const candidateId = data.candidateId || parseInt(docSnap.id.replace('candidate', ''));
          const count = typeof data.count === 'number' ? data.count : 0;
          
          if (!isNaN(candidateId)) {
            tallies[candidateId] = count;
            console.log('[voteTally] Mapped candidate', candidateId, 'to count', count);
          }
        });
        
        console.log('[voteTally] Final tallies:', JSON.stringify(tallies));
        
        setCandidates((prev) => {
          const updated = prev.map((c) => ({
            ...c,
            votes: tallies[c.id] ?? 0,
          }));
          console.log('[voteTally] Updated candidates:', updated.map(c => `${c.name}: ${c.votes}`));
          return updated;
        });
      },
      (error) => {
        console.error('[voteTally] Listener error:', error);
        Alert.alert('Error', 'Gagal memuat data vote real-time');
      }
    );

    return unsubscribe;
  }, []);

  // Load voted NIMs from Firestore to prevent duplicate votes across sessions
  useEffect(() => {
    const votesRef = collection(db, 'votes');
    const unsubscribe = onSnapshot(votesRef, (snapshot) => {
      const nimsVoted: Record<string, boolean> = {};
      snapshot.forEach((docSnap) => {
        const data = docSnap.data();
        if (data.voterNim) {
          nimsVoted[data.voterNim] = true;
        }
      });
      console.log('[votes] NIMs that have voted:', Object.keys(nimsVoted));
      setVotedList(nimsVoted);
    });

    return unsubscribe;
  }, []);

  // Prefill Nama & NIM dari data mahasiswa berdasarkan email user
  useEffect(() => {
    if (!userEmail || mahasiswa.length === 0) return;
    const match = mahasiswa.find(
      (m) => m.email?.toLowerCase() === userEmail.toLowerCase()
    );
    if (match) {
      setVotersName(match.nama || '');
      setVotersNim(match.nim || '');
      setFieldsLocked(true);
    } else {
      setFieldsLocked(false);
    }
  }, [userEmail, mahasiswa]);

  const handleLogout = async () => {
    try {
      await signOut(auth);
    } catch (error) {
      Alert.alert('Logout gagal', 'Silakan coba lagi.');
    } finally {
      await removeItem('user');
      router.replace('/login');
    }
  };

  const handleVote = async (candidateId: number) => {
    const nameTrim = votersName.trim();
    const nimTrim = votersNim.trim();


    if (votedList[nimTrim]) {
      Alert.alert(
        'Duplikat Suara',
        'NIM ini sudah terdaftar memberi suara. Satu NIM = satu suara.'
      );
      return;
    }

    const chosen = candidates.find((c) => c.id === candidateId);
    Alert.alert(
      'Konfirmasi Voting',
      `Kamu akan memilih: ${chosen?.name}\nNama pemilih: ${nameTrim}\nNIM: ${nimTrim}`,
      [
        { text: 'Batal', style: 'cancel' },
        {
          text: 'Konfirmasi',
          onPress: async () => {
            try {
              console.log('[handleVote] Starting vote for candidate:', candidateId, 'by NIM:', nimTrim);
              
              // Save vote to Firestore
              const voteDoc = await addDoc(collection(db, 'votes'), {
                candidateId,
                candidateName: chosen?.name,
                voterName: nameTrim,
                voterNim: nimTrim,
                timestamp: new Date(),
              });
              console.log('[handleVote] Vote saved with ID:', voteDoc.id);

              // Update tally - use setDoc with merge to create if not exists
              const tallyRef = doc(db, 'voteTally', `candidate${candidateId}`);
              
              // First try to read current count
              const currentCount = chosen?.votes ?? 0;
              console.log('[handleVote] Current count for candidate', candidateId, ':', currentCount);
              
              await setDoc(tallyRef, {
                candidateId,
                candidateName: chosen?.name,
                count: increment(1),
              }, { merge: true });
              
              console.log('[handleVote] Tally updated successfully');

              // Local state will be updated by the onSnapshot listener automatically
              Keyboard.dismiss();
              Alert.alert('Terima kasih', 'Suara kamu sudah tercatat ✅');
            } catch (error: any) {
              console.error('[handleVote] Vote error:', error);
              console.error('[handleVote] Error details:', error.message, error.code);
              Alert.alert('Error', `Gagal menyimpan suara: ${error.message || 'Coba lagi.'}`);
            }
          },
        },
      ]
    );
  };

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView
        style={styles.scrollContainer}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={true}
      >
        {/* 🔹 Header user + logout */}
        {userEmail ? (
          <LinearGradient
            colors={['#1e3a8a', '#1e293b']}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={styles.headerGradient}
          >
            <View style={styles.header}>
              <View>
                <Text style={styles.welcome}>Selamat Datang</Text>
                <Text style={styles.userEmail}>{votersName || userEmail}</Text>
              </View>
              <Pressable style={styles.logoutBtn} onPress={handleLogout}>
                <Text style={styles.logoutText}>Logout</Text>
              </Pressable>
            </View>
          </LinearGradient>
        ) : (
          <Text style={styles.authNotice}>Mengalihkan ke halaman login...</Text>
        )}

        {/*  Bagian data mahasiswa di UI dihilangkan sesuai permintaan */}

        {/*  Bagian voting (kode lama kamu, tidak diubah) */}
        <Text style={styles.title}>Pemilihan Ketua Himpunan Informatika</Text>
        <Text style={styles.subtitle}>
          Pilih Calon Ketua Himpunan mu. Setiap Mahasiswa hanya dapat memberikan satu suara.
        </Text>

        {/* Data pemilih tidak ditampilkan; prefill tetap berjalan di background */}

        <View style={styles.cardRow}>
          {candidates.map((cand) => (
            <CandidateCard key={cand.id} candidate={cand} onVote={handleVote} />
          ))}
        </View>

        <ResultsBox candidates={candidates} />

        <View style={styles.noteBox}>
          <Text style={styles.note}>
            Pemilihan ini diperuntukan untuk Pemilihan Ketua Himpunan Informatika UNDIP 2025.
          </Text>
        </View>

        <View style={styles.footerBox}>
          <Text style={styles.note}>
            Favian Hanindito Prodjosudjadi
            24060123140203
          </Text>
        </View>

      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: '#0a0e27',
  },
  scrollContainer: {
    flex: 1,
  },
  scrollContent: {
    padding: 20,
    paddingBottom: 40,
  },
  // HEADER LOGIN
  headerGradient: {
    borderRadius: 16,
    marginBottom: 20,
    padding: 16,
    shadowColor: '#3b82f6',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 6,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  welcome: {
    color: '#e2e8f0',
    fontSize: 16,
    fontWeight: '700',
  },
  userEmail: {
    color: '#94a3b8',
    fontSize: 13,
    marginTop: 2,
  },
  logoutBtn: {
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderRadius: 999,
    backgroundColor: '#ef4444',
    shadowColor: '#ef4444',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.4,
    shadowRadius: 6,
    elevation: 5,
  },
  logoutText: {
    color: '#fff',
    fontSize: 13,
    fontWeight: '600',
  },
  // MAHASISWA SECTION
  mhsSection: {
    marginBottom: 20,
    backgroundColor: '#020617',
    borderRadius: 12,
    padding: 12,
    borderWidth: 1,
    borderColor: '#1e293b',
  },
  mhsTitle: {
    color: '#e2e8f0',
    fontSize: 15,
    fontWeight: '700',
    marginBottom: 8,
  },
  mhsLoading: {
    color: '#94a3b8',
    fontSize: 13,
  },
  mhsCard: {
    marginTop: 8,
    paddingVertical: 8,
    borderTopWidth: 1,
    borderTopColor: '#1e293b',
  },
  mhsName: {
    color: '#f9fafb',
    fontWeight: '600',
    fontSize: 14,
  },
  mhsLine: {
    color: '#94a3b8',
    fontSize: 12,
  },

  container: {
    padding: 20,
    flex: 1,
  },
  title: {
    color: '#fff',
    fontSize: 30,
    fontWeight: '800',
    marginBottom: 10,
    marginTop: 8,
    textAlign: 'center',
    letterSpacing: 0.8,
    textShadowColor: 'rgba(59, 130, 246, 0.8)',
    textShadowOffset: { width: 0, height: 3 },
    textShadowRadius: 12,
  },
  subtitle: {
    color: '#cbd5e1',
    textAlign: 'center',
    marginBottom: 28,
    fontSize: 15,
    lineHeight: 22,
    paddingHorizontal: 12,
  },
  inputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 20,
  },
  formSection: {
    marginBottom: 20,
  },
  label: {
    color: '#e2e8f0',
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 8,
  },
  input: {
    backgroundColor: '#1e293b',
    borderRadius: 12,
    paddingHorizontal: 16,
    height: 50,
    color: '#fff',
    fontSize: 15,
    borderWidth: 2,
    borderColor: '#334155',
  },
  inputDisabled: {
    opacity: 0.6,
  },
  resetBtn: {
    marginLeft: 10,
    backgroundColor: '#ef4444',
    paddingVertical: 14,
    paddingHorizontal: 18,
    borderRadius: 12,
    shadowColor: '#ef4444',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 5,
  },
  resetText: {
    color: '#fff',
    fontWeight: '700',
    fontSize: 14,
  },
  cardRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 14,
    marginBottom: 28,
  },
  noteBox: {
    marginTop: 20,
    padding: 16,
    backgroundColor: '#0f172a',
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#334155',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 4,
    elevation: 3,
  },
  note: {
    color: '#94a3b8',
    fontSize: 12,
    lineHeight: 18,
    textAlign: 'center',
  },
  autoNote: {
    color: '#94a3b8',
    fontSize: 12,
    marginTop: 8,
  },
  profileBox: {
    marginBottom: 20,
    backgroundColor: '#0f172a',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#1e293b',
    padding: 14,
  },
  profileTitle: {
    color: '#e2e8f0',
    fontSize: 15,
    fontWeight: '700',
    marginBottom: 6,
  },
  profileLine: {
    color: '#cbd5e1',
    fontSize: 13,
  },
  warnText: {
    color: '#f87171',
    fontSize: 12,
    marginTop: 8,
  },
  authNotice: {
    color: '#94a3b8',
    fontSize: 13,
    marginBottom: 12,
    textAlign: 'center',
  },
});
