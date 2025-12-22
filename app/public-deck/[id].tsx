
import React from 'react';
import { View, Text, FlatList, ActivityIndicator, StyleSheet } from 'react-native';
import { useLocalSearchParams } from 'expo-router';
import { usePublicDeck } from '@/hooks/usePublicDeck';

export default function PublicDeckDetailsScreen() {
  const { id } = useLocalSearchParams();
  const { deck, loading, error } = usePublicDeck(id as string);

  if (loading) {
    return (
      <View style={styles.container}>
        <ActivityIndicator size="large" />
      </View>
    );
  }

  if (error || !deck) {
    return (
      <View style={styles.container}>
        <Text>Error: {error ? error.message : 'Deck not found'}</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Text style={styles.title}>{deck.name}</Text>
      <FlatList
        data={deck.cards}
        renderItem={({ item }) => (
          <View style={styles.card}>
            <Text style={styles.cardText}>{item.question}</Text>
            <Text style={styles.cardText}>{item.answer}</Text>
          </View>
        )}
        keyExtractor={(item) => item.id}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 16,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 16,
  },
  card: {
    backgroundColor: '#fff',
    padding: 16,
    marginVertical: 8,
    borderRadius: 8,
    elevation: 2,
    width: '100%',
  },
  cardText: {
    fontSize: 16,
  },
});
