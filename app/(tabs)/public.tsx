
import { useFocusEffect, router } from 'expo-router';
import React, { useCallback, useState, memo } from 'react';
import {
  ActivityIndicator,
  Alert, 
  FlatList, 
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
  TextInput,
  KeyboardAvoidingView,
  Platform,
  RefreshControl,
} from 'react-native';
import PublicDeckCard from '../../components/deck/PublicDeckCard';
import { usePublicDecks } from '../../hooks/usePublicDecks';
import { OpennoteClient } from '@opennote-ed/sdk';
import { addDeck, publishDeck, deleteDeck } from '../../hooks/useDecks';
import { addCard } from '../../hooks/useCards';

// Formulário de geração por IA (sem alterações)
const AIGenerationForm = memo(({ onDeckCreated }: { onDeckCreated: () => void }) => {
  const [description, setDescription] = useState('');
  const [deckName, setDeckName] = useState('');
  const [cardCount, setCardCount] = useState('10');
  const [isGenerating, setIsGenerating] = useState(false);

  const handleCreateAIFlashcards = async () => {
    if (!description.trim() || !deckName.trim()) {
      Alert.alert('Campos obrigatórios', 'Preencha o tema e o nome do baralho.');
      return;
    }
    const count = parseInt(cardCount, 10);
    if (isNaN(count) || count <= 0) {
      Alert.alert('Valor inválido', 'A quantidade de cards deve ser um número positivo.');
      return;
    }

    setIsGenerating(true);
    try {
      const apiKey = process.env.EXPO_PUBLIC_OPENNOTE_API_KEY;
      if (!apiKey) throw new Error('FALHA CRÍTICA: A chave da API não foi encontrada.');
      const client = new OpennoteClient({ api_key: apiKey });
      const response = await client.interactives.flashcards.create({ set_description: description, count, set_name: deckName });
      if (!response.success || !response.flashcards) throw new Error('A IA não conseguiu gerar os cards. Tente novamente.');
      const newDeckId = await addDeck({ title: response.set_name || deckName, description: `Gerado por IA sobre: ${description}` });
      if (!newDeckId) throw new Error('Não foi possível criar o baralho no sistema.');
      await Promise.all(response.flashcards.map(card => addCard(newDeckId, { front: card.front, back: card.back })))
      await publishDeck(newDeckId);
      Alert.alert('Sucesso!', `O baralho "${response.set_name}" foi criado e publicado.`);
      onDeckCreated();
      router.push(`/deck/${newDeckId}`);
    } catch (err: any) {
      Alert.alert("Erro ao Gerar", err.message || 'Ocorreu um erro desconhecido.');
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <View style={styles.formContainer}>
      <Text style={styles.formHeader}>Gerar Baralho com IA</Text>
      <TextInput style={styles.input} value={description} onChangeText={setDescription} placeholder="Tema do Baralho (Ex: Conceitos de React)" />
      <TextInput style={styles.input} value={deckName} onChangeText={setDeckName} placeholder="Nome do Baralho (Ex: React Avançado)" />
      <TextInput style={styles.input} value={cardCount} onChangeText={setCardCount} placeholder="10" keyboardType="number-pad" />
      <TouchableOpacity style={[styles.apiButton, isGenerating && { opacity: 0.7 }]} onPress={handleCreateAIFlashcards} disabled={isGenerating}>
        {isGenerating ? <ActivityIndicator color="#fff" /> : <Text style={styles.apiButtonText}>✨ Gerar Baralho Inteligente</Text>}
      </TouchableOpacity>
    </View>
  );
});

export default function PublicDecksScreen() {
  const { decks, loading, error, fetchPublicDecks } = usePublicDecks();
  const [refreshing, setRefreshing] = useState(false);

  const onRefresh = useCallback(() => {
    setRefreshing(true);
    fetchPublicDecks().finally(() => setRefreshing(false));
  }, [fetchPublicDecks]);

  useFocusEffect(useCallback(() => { onRefresh() }, [onRefresh]));

  // CORREÇÃO DEFINITIVA APLICADA AQUI
  // A função agora é envolvida com `useCallback` para garantir que ela tenha uma identidade estável
  // e sempre acesse a versão mais recente do estado `decks`.
  const handleDeleteDeck = useCallback((deckId: string) => {
    const deckToDelete = decks.find(d => d.id === deckId);

    Alert.alert(
      "Excluir Baralho",
      `Você tem certeza que deseja excluir o baralho "${deckToDelete?.title || ''}"? Esta ação é irreversível.`,
      [
        { text: "Cancelar", style: "cancel" },
        {
          text: "Excluir",
          style: "destructive",
          onPress: async () => {
            try {
              await deleteDeck(deckId);
              Alert.alert("Sucesso", "O baralho foi excluído.");
              onRefresh(); // Chama a função onRefresh que também está memorizada
            } catch (err: any) {
              Alert.alert("Erro ao Excluir", err.message || "Não foi possível remover o baralho.");
            }
          },
        },
      ]
    );
  }, [decks, onRefresh]); // Dependências: a função será recriada se `decks` ou `onRefresh` mudarem.

  const renderListHeader = () => <AIGenerationForm onDeckCreated={onRefresh} />;

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === "ios" ? "padding" : "height"}>
      <View style={styles.container}>
        <FlatList
          data={decks}
          renderItem={({ item }) => <PublicDeckCard deck={item} onDelete={handleDeleteDeck} />}
          keyExtractor={(item) => item.id}
          ListHeaderComponent={renderListHeader}
          ListEmptyComponent={() => (
            <View>
              {!loading && renderListHeader()}
              <Text style={styles.emptyText}>Nenhum baralho público. Puxe para atualizar ou crie um novo!</Text>
            </View>
          )}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
          contentContainerStyle={styles.listContentContainer}
          showsVerticalScrollIndicator={false}
          ListHeaderComponentStyle={{ display: loading ? 'none' : 'flex' }}
        />
        {loading && <ActivityIndicator size="large" color="#007AFF" style={StyleSheet.absoluteFill} />}
        {error && !loading && <Text style={styles.errorText}>Erro ao carregar baralhos.</Text>}
      </View>
    </KeyboardAvoidingView>
  );
}

// Estilos (sem alterações)
const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f0f2f5' },
  listContentContainer: { paddingHorizontal: 16, paddingTop: 20, paddingBottom: 40 },
  formContainer: { padding: 16, backgroundColor: '#fff', borderRadius: 12, marginBottom: 20, elevation: 2, shadowColor: '#000', shadowOpacity: 0.05, shadowRadius: 5 },
  formHeader: { fontSize: 20, fontWeight: 'bold', textAlign: 'center', marginBottom: 20, color: '#333' },
  input: { borderWidth: 1, borderColor: '#ccc', backgroundColor: '#fff', padding: 12, borderRadius: 8, marginBottom: 15, fontSize: 16 },
  apiButton: { backgroundColor: '#6200EE', padding: 16, borderRadius: 12, alignItems: 'center' },
  apiButtonText: { color: '#fff', fontWeight: 'bold', fontSize: 16 },
  errorText: { textAlign: 'center', marginTop: 50, color: 'red', fontSize: 16 },
  emptyText: { textAlign: 'center', marginTop: 40, color: 'gray', fontSize: 16 },
});
