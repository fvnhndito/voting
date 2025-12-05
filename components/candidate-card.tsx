import { Candidate } from '@/constants/candidates';
import React from 'react';
import { Image, StyleSheet, Text, TouchableOpacity, View } from 'react-native';

interface CandidateCardProps {
  candidate: Candidate;
  onVote: (id: number) => void;
}

export const CandidateCard: React.FC<CandidateCardProps> = ({
  candidate,
  onVote,
}) => {
  // Handle both local require() and URL strings
  const photoSource = typeof candidate.photo === 'string' 
    ? { uri: candidate.photo }
    : candidate.photo;

  return (
    <View style={styles.card}>
      <Image source={photoSource} style={styles.photo} />
      <Text style={styles.candName}>{candidate.name}</Text>
      <Text style={styles.voteCount}>Suara: {candidate.votes}</Text>
      <View style={styles.buttonRow}>
        <TouchableOpacity 
          style={styles.voteButton}
          onPress={() => onVote(candidate.id)}
          activeOpacity={0.7}
        >
          <Text style={styles.voteButtonText}>Vote</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  card: {
    flex: 1,
    backgroundColor: '#1e293b',
    borderRadius: 18,
    padding: 18,
    alignItems: 'center',
    marginHorizontal: 4,
    borderWidth: 2,
    borderColor: '#3b82f6',
    shadowColor: '#3b82f6',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.3,
    shadowRadius: 16,
    elevation: 10,
  },
  photo: {
    width: '100%',
    height: 190,
    borderRadius: 14,
    marginBottom: 18,
    borderWidth: 3,
    borderColor: '#60a5fa',
  },
  candName: {
    color: '#fff',
    fontWeight: '800',
    marginBottom: 10,
    fontSize: 19,
    textAlign: 'center',
    letterSpacing: 0.5,
    textShadowColor: 'rgba(96, 165, 250, 0.4)',
    textShadowOffset: { width: 0, height: 2 },
    textShadowRadius: 4,
  },
  voteCount: {
    color: '#60a5fa',
    marginBottom: 14,
    fontSize: 16,
    fontWeight: '700',
  },
  buttonRow: {
    width: '100%',
  },
  voteButton: {
    backgroundColor: '#2563eb',
    borderRadius: 14,
    paddingVertical: 15,
    paddingHorizontal: 24,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: '#60a5fa',
    shadowColor: '#2563eb',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.5,
    shadowRadius: 10,
    elevation: 8,
  },
  voteButtonText: {
    color: '#fff',
    fontSize: 17,
    fontWeight: '800',
    letterSpacing: 0.8,
  },
});
