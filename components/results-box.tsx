import { Candidate } from '@/constants/candidates';
import React from 'react';
import { StyleSheet, Text, View } from 'react-native';

interface ResultsBoxProps {
  candidates: Candidate[];
}

export const ResultsBox: React.FC<ResultsBoxProps> = ({ candidates }) => (
  <View style={styles.resultBox}>
    <Text style={styles.resultTitle}>Hasil Sementara</Text>
    {candidates.map((c) => (
      <Text key={'r' + c.id} style={styles.resultLine}>
        {c.name} — {c.votes} suara
      </Text>
    ))}
  </View>
);

const styles = StyleSheet.create({
  resultBox: {
    marginTop: 16,
    backgroundColor: '#1e293b',
    padding: 20,
    borderRadius: 18,
    borderWidth: 2,
    borderColor: '#3b82f6',
    shadowColor: '#3b82f6',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.35,
    shadowRadius: 12,
    elevation: 8,
  },
  resultTitle: {
    color: '#fff',
    fontWeight: '800',
    marginBottom: 16,
    fontSize: 20,
    textAlign: 'center',
    letterSpacing: 0.8,
    textShadowColor: 'rgba(59, 130, 246, 0.6)',
    textShadowOffset: { width: 0, height: 2 },
    textShadowRadius: 6,
  },
  resultLine: {
    color: '#e2e8f0',
    marginBottom: 10,
    fontSize: 16,
    fontWeight: '600',
    paddingLeft: 10,
    paddingVertical: 4,
  },
});
