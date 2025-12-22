import { View, Text, Image, StyleSheet } from 'react-native';
import { Deck } from '../../models/Deck';

interface DeckHeaderProps {
  deck: Deck;
}

export default function DeckHeader({ deck }: DeckHeaderProps) {
  return (
    <View style={styles.headerContainer}>
      <Image source={{ uri: deck.imageUrl }} style={styles.deckImage} />
      <Text style={styles.deckTitle}>{deck.title}</Text>
      <Text style={styles.deckDescription}>{deck.description}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  headerContainer: {
    alignItems: 'center',
    marginBottom: 20,
  },
  deckImage: {
    width: 150,
    height: 150,
    borderRadius: 75,
    marginBottom: 10,
  },
  deckTitle: {
    fontSize: 24,
    fontWeight: 'bold',
  },
  deckDescription: {
    fontSize: 16,
    color: 'gray',
    textAlign: 'center',
    paddingHorizontal: 20,
  },
});
