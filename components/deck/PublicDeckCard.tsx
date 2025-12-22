
import { Text, StyleSheet, TouchableOpacity, View, ImageBackground } from 'react-native';
import { PublicDeck } from '../../hooks/usePublicDecks';
import { router } from 'expo-router';

interface PublicDeckCardProps {
  deck: PublicDeck & { id: string; title: string; imageUrl?: string };
  // A função onDelete agora é um simples callback que passa o ID.
  onDelete: (deckId: string) => void;
}

// Componente simplificado para garantir que o callback onDelete seja chamado corretamente.
export default function PublicDeckCard({ deck, onDelete }: PublicDeckCardProps) {
  return (
    <View style={styles.container}>
      <ImageBackground
        source={{ uri: deck.imageUrl || 'https://via.placeholder.com/150/6200EE/FFFFFF/?text=Deck' }}
        style={styles.imageBackground}
      >
        <View style={styles.overlay}>
          <Text style={styles.title}>{deck.title}</Text>
        </View>
      </ImageBackground>

      <View style={styles.actionsContainer}>
        <TouchableOpacity 
          style={[styles.button, styles.viewButton]} 
          onPress={() => router.push(`/public-deck/${deck.id}`)}
        >
          <Text style={[styles.buttonText, styles.viewButtonText]}>Abrir</Text>
        </TouchableOpacity>
        
        {/* O botão agora chama diretamente a propriedade onDelete, sem lógica interna. */}
        <TouchableOpacity 
          style={[styles.button, styles.deleteButton]} 
          onPress={() => onDelete(deck.id)}
        >
          <Text style={[styles.buttonText, styles.deleteButtonText]}>Excluir</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

// Estilos permanecem os mesmos
const styles = StyleSheet.create({
  container: {
    marginVertical: 10,
    backgroundColor: '#fff',
    borderRadius: 12,
    elevation: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    overflow: 'hidden',
  },
  imageBackground: {
    height: 140,
    justifyContent: 'flex-end',
  },
  overlay: {
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    padding: 12,
  },
  title: {
    color: '#fff',
    fontSize: 18,
    fontWeight: 'bold',
  },
  actionsContainer: {
    flexDirection: 'row',
  },
  button: {
    flex: 1,
    paddingVertical: 14,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#fff',
  },
  buttonText: {
    fontWeight: 'bold',
    fontSize: 16,
  },
  viewButton: {
    borderTopWidth: 1,
    borderRightWidth: 1,
    borderTopColor: '#eee',
    borderRightColor: '#eee',
  },
  viewButtonText: {
    color: '#007AFF',
  },
  deleteButton: {
    borderTopWidth: 1,
    borderTopColor: '#eee',
  },
  deleteButtonText: {
    color: '#dc3545',
  },
});
