
import { useLocalSearchParams } from 'expo-router';
import { onValue, ref } from 'firebase/database';
import { useEffect, useState } from 'react';
import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';
import AddCardForm from '../../components/deck/AddCardForm';
import CardList from '../../components/deck/CardList';
import DeckHeader from '../../components/deck/DeckHeader';
import { FIREBASE_REALTIME_DB } from '../../firebaseConfig';
import { useCards } from '../../hooks/useCards';
import { Deck } from '../../models/Deck';

export default function DeckDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const [deck, setDeck] = useState<Deck | null>(null);
  const [deckLoading, setDeckLoading] = useState(true);
  const [deckError, setDeckError] = useState<string | null>(null);

  // Hook para gerenciar os cards do baralho
  // Agora pegando as funï¿½ï¿½es de manipulaï¿½ï¿½o
  const { 
    cards, 
    loading: cardsLoading, 
    error: cardsError, 
    addCard, 
    updateCard, 
    deleteCard, 
    toggleCardStatus 
  } = useCards(id || '');

  useEffect(() => {
    if (!id) {
      setDeckLoading(false);
      setDeckError('ID do Deck nï¿½o fornecido.');
      return;
    }

    const deckRef = ref(FIREBASE_REALTIME_DB, `decks/${id}`);
    
    const unsubscribe = onValue(deckRef, (snapshot) => {
      if (snapshot.exists()) {
        setDeck({ id: snapshot.key, ...snapshot.val() } as Deck);
      } else {
        setDeckError('Deck nï¿½o encontrado.');
      }
      setDeckLoading(false);
    }, (err) => {
      console.error(err);
      setDeckError('Falha ao buscar o deck.');
      setDeckLoading(false);
    });

    return () => unsubscribe();
  }, [id]);

  if (deckLoading || cardsLoading) {
    return <ActivityIndicator size="large" style={styles.centered} />;
  }

  const error = deckError || cardsError;
  if (error) {
    return <Text style={styles.errorText}>{error}</Text>;
  }

  if (!deck) {
    return <Text style={styles.errorText}>Deck nï¿½o encontrado.</Text>;
  }

  return (
    <View style={styles.container}>
      <DeckHeader deck={deck} />
      <AddCardForm onAddCard={addCard} />
      <CardList 
        cards={cards} 
        onUpdate={updateCard} // Passando a funï¿½ï¿½o de update
        onDelete={deleteCard} // Passando a funï¿½ï¿½o de delete
        onToggleStatus={toggleCardStatus} // Passando a funï¿½ï¿½o de toggle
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
  errorText: {
    textAlign: 'center',
    color: 'red',
    fontSize: 18,
    marginTop: 20,
  },
});
