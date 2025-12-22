
import { View, Text, FlatList, StyleSheet, TouchableOpacity, ActivityIndicator, Alert } from 'react-native';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useDecks } from '../../hooks/useDecks'; // Nosso hook centralizado
import DeckCard from '@/components/deck/DeckCard';

export default function HomeScreen() {
  // Usando o hook para buscar os baralhos
  const { decks, loading, error } = useDecks();

  // Funï¿½ï¿½o que exibe as opï¿½ï¿½es de criaï¿½ï¿½o
  const handleCreate = () => {
    Alert.alert(
      'Criar Novo Baralho',
      'Escolha como vocï¿½ quer criar seu novo baralho de estudos.',
      [
        {
          text: 'Cancelar',
          style: 'cancel',
        },
        {
          text: 'Gerar com IA',
          onPress: () => router.push('/create-deck-ia'),
        },
        {
          text: 'Criar Manualmente',
          onPress: () => router.push('/create-deck'),
        },
      ],
      { cancelable: true }
    );
  };

  // O que mostrar enquanto os dados carregam
  if (loading) {
    return <ActivityIndicator size="large" style={styles.centered} />;
  }

  // O que mostrar se houver um erro
  if (error) {
    return (
      <View style={styles.centered}>
        <Text style={styles.errorText}>{error}</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* Mostra a lista de baralhos ou uma mensagem se nï¿½o houver nenhum */}
      {decks.length > 0 ? (
        <FlatList
          data={decks}
          renderItem={({ item }) => <DeckCard deck={item} />}
          keyExtractor={(item) => item.id}
          numColumns={2}
          contentContainerStyle={styles.list}
        />
      ) : (
        <View style={styles.centered}>
          <Text style={styles.emptyText}>Nenhum baralho encontrado.</Text>
          <TouchableOpacity onPress={() => router.push('/create-deck')}>
            <Text style={styles.linkText}>Crie o seu primeiro agora!</Text>
          </TouchableOpacity>
        </View>
      )}

      {/* Botï¿½o flutuante para adicionar um novo baralho */}
      <TouchableOpacity style={styles.fab} onPress={handleCreate}>
        <Ionicons name="add" size={30} color="white" />
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  list: {
    padding: 5,
  },
  centered: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 20,
  },
  emptyText: {
    fontSize: 18,
    color: '#666',
    textAlign: 'center',
  },
  linkText: {
    fontSize: 16,
    color: '#007BFF',
    marginTop: 10,
    textDecorationLine: 'underline',
  },
  errorText: {
    fontSize: 16,
    color: 'red',
    textAlign: 'center',
    marginBottom: 10,
  },
  fab: {
    position: 'absolute',
    width: 60,
    height: 60,
    alignItems: 'center',
    justifyContent: 'center',
    right: 30,
    bottom: 30,
    backgroundColor: '#007BFF',
    borderRadius: 30,
    elevation: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
  },
});
