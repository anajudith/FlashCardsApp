
import { Text, StyleSheet, TouchableOpacity, ImageBackground, View } from 'react-native';
import { router } from 'expo-router';
import { Deck } from '../../models/Deck';

interface DeckCardProps {
  deck: Deck;
}

// Componente para exibir um único baralho na lista
export default function DeckCard({ deck }: DeckCardProps) {
  // Navega para a tela de detalhes do baralho ao ser pressionado
  const handlePress = () => {
    router.push(`/deck/${deck.id}`);
  };

  return (
    <TouchableOpacity style={styles.container} onPress={handlePress}>
      <ImageBackground
        source={{ uri: deck.imageUrl || 'https://via.placeholder.com/150/000000/FFFFFF/?text=No+Image' }}
        style={styles.imageBackground}
        imageStyle={styles.image}
      >
        <View style={styles.overlay}>
          <Text style={styles.title}>{deck.title}</Text>
        </View>
      </ImageBackground>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    margin: 8,
    height: 150,
    borderRadius: 10,
    backgroundColor: '#fff',
    elevation: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
  },
  imageBackground: {
    flex: 1,
    justifyContent: 'flex-end',
  },
  image: {
    borderRadius: 10,
  },
  overlay: {
    backgroundColor: 'rgba(0, 0, 0, 0.4)',
    padding: 10,
    borderBottomLeftRadius: 10,
    borderBottomRightRadius: 10,
  },
  title: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
});
