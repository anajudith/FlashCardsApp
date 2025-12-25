
import { router } from 'expo-router';
import React, { useCallback } from 'react';
import { ActivityIndicator, Alert, FlatList, StyleSheet, Text, View } from 'react-native';

import DeckCard from '../../components/deck/DeckCard';
// Note: `deleteDeck` is now imported directly from the hook file, not a separate function
import { useDecks } from '../../hooks/useDecks';

export default function DecksScreen() {
  // The hook now automatically handles fetching, loading, and real-time updates.
  // We no longer need `fetchDecks`, `onRefresh`, or `useFocusEffect`.
  const { decks, loading, deleteDeck } = useDecks();
console.log('Decks:', decks)
  const handleDeleteDeck = useCallback(async (deckId: string) => {
    const deckToDelete = decks.find(d => d.id === deckId);
    // The deck title is likely `name` based on our `useDecks` hook, not `title`
    if (!deckToDelete) return;

    Alert.alert(
      "Excluir Baralho",
      `Você tem certeza que deseja excluir o baralho "${deckToDelete.name}"?`,
      [
        { text: "Cancelar", style: "cancel" },
        {
          text: "Excluir",
          style: "destructive",
          onPress: async () => {
            try {
              await deleteDeck(deckId);
              // No need to manually refresh. The `onValue` listener in `useDecks`
              // will automatically update the `decks` state.
              Alert.alert("Sucesso", "O baralho foi excluído.");
            } catch (error) {
              console.error("Failed to delete deck:", error);
              Alert.alert("Erro", "Não foi possível excluir o baralho.");
            }
          },
        },
      ]
    );
  }, [decks, deleteDeck]); // Add deleteDeck to the dependency array

  // We only need to show the main loading indicator now.
  if (loading) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="large" />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <FlatList
        data={decks}
        renderItem={({ item }) => (
          <DeckCard
            deck={item}
            onPress={() => router.push(`/deck/${item.id}`)}
            onDelete={() => handleDeleteDeck(item.id)}
          />
        )}
        keyExtractor={(item) => item.id}
        ListEmptyComponent={<Text style={styles.emptyText}>Nenhum baralho encontrado.</Text>}
        contentContainerStyle={styles.listContent}
        // The pull-to-refresh is removed for now as real-time updates make it redundant.
        // It can be added back later with a different implementation if needed.
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  centered: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  listContent: {
    padding: 16,
  },
  emptyText: {
    textAlign: 'center',
    marginTop: 20,
    fontSize: 16,
    color: '#888',
  },
});
