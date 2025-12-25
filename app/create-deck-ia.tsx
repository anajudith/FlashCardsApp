
import { useAuth } from '../components/AuthProvider';
import { useState, useCallback } from 'react';
import {
  View,
  Text,
  TextInput,
  Alert,
  ScrollView,
  StyleSheet,
  ActivityIndicator,
  TouchableOpacity,
} from 'react-native';
import { router } from 'expo-router';
import { useDecks } from '../hooks/useDecks';
import { addCard } from '../hooks/useCards';
import { OpennoteClient } from '@opennote-ed/sdk';
import { ref, update, push } from 'firebase/database';
import { FIREBASE_REALTIME_DB } from '../firebaseConfig';

export default function CreateDeckIaScreen() {
  const [topic, setTopic] = useState('');
  const [cardCount, setCardCount] = useState('10');
  const [isGenerating, setIsGenerating] = useState(false);
  const { user } = useAuth();
  const { addDeck } = useDecks();

  const client = new OpennoteClient({
    api_key: 'sk_opennote_2b1c9ce2-d97f-43c1-9ba4-4f32f7079302',
  });

  const handleGenerate = useCallback(async () => {
    if (!user) {
      Alert.alert('Erro de Autenticação', 'Você precisa estar logado para criar um baralho.');
      return;
    }

    setIsGenerating(true);
    try {
      console.log('[DIAGNOSTIC-IA] STEP 1: Iniciando a chamada para a API de IA...');
      const response = await client.interactives.flashcards.create({
        set_description: topic,
        count: parseInt(cardCount, 10),
      });

      // --- LOG DEFINITIVO --- //
      console.log('[DIAGNOSTIC-IA] STEP 2: Resposta recebida da API de IA:', JSON.stringify(response, null, 2));

      if (!response || !response.flashcards || response.flashcards.length === 0) {
        throw new Error('A IA não retornou cards. A resposta pode estar vazia ou mal formatada.');
      }

      const deckName = response.set_name || topic;
      console.log(`[DIAGNOSTIC-IA] STEP 3: Criando baralho "${deckName}" no Firebase...`);
      const newDeckId = await addDeck(deckName, false);

      if (!newDeckId) {
        throw new Error('Falha ao criar o baralho no banco de dados. a função addDeck não retornou um ID.');
      }

      console.log(`[DIAGNOSTIC-IA] STEP 4: Baralho criado com ID: ${newDeckId}. Adicionando cards...`);
      // for (const card of response.flashcards) {
      //   await addCard(newDeckId, { front: card.front, back: card.back }, user.uid);
      // }
      const updates: any = {};

response.flashcards.forEach((card: any) => {
  const cardId = push(ref(FIREBASE_REALTIME_DB)).key;

  updates[`decks/${newDeckId}/cards/${cardId}`] = {
    front: card.front,
    back: card.back,
    userId: user.uid,
    status: 'active',
  };
});

// atualiza contador também
updates[`decks/${newDeckId}/cardCount`] = response.flashcards.length;

// 🔥 WRITE ÚNICO E ATÔMICO
await update(ref(FIREBASE_REALTIME_DB), updates);
      console.log('[DIAGNOSTIC-IA] STEP 5: Todos os cards adicionados.');

      Alert.alert('Sucesso!', `O baralho "${deckName}" foi criado com sucesso.`);
      router.replace(`/deck/${newDeckId}`);

    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Ocorreu um erro desconhecido.';
      console.error('[DIAGNOSTIC-IA-ERROR] Erro no bloco catch:', errorMessage);
      Alert.alert('Erro ao Gerar Baralho', errorMessage);
    } finally {
      setIsGenerating(false);
    }
  }, [topic, cardCount, user, addDeck]);

  return (
    <ScrollView style={styles.container}>
      <Text style={styles.header}>Gerar Baralho com IA</Text>
      <Text style={styles.label}>Tema do Baralho</Text>
      <TextInput
        style={styles.input}
        value={topic}
        onChangeText={setTopic}
        placeholder="Ex: Vocabulário básico de espanhol"
      />
      <Text style={styles.label}>Quantidade de Cards</Text>
      <TextInput
        style={styles.input}
        value={cardCount}
        onChangeText={setCardCount}
        placeholder="10"
        keyboardType="number-pad"
      />
      <View style={styles.buttonContainer}>
        {isGenerating ? (
          <ActivityIndicator size="large" color="#007AFF" />
        ) : (
          <TouchableOpacity style={styles.button} onPress={handleGenerate}>
            <Text style={styles.buttonText}>Gerar Baralho Inteligente</Text>
          </TouchableOpacity>
        )}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20, backgroundColor: '#f5f5f5' },
  header: { fontSize: 24, fontWeight: 'bold', textAlign: 'center', marginBottom: 30 },
  label: { fontSize: 16, marginBottom: 8, color: '#333' },
  input: { borderWidth: 1, borderColor: '#ccc', backgroundColor: '#fff', padding: 12, borderRadius: 8, marginBottom: 20, fontSize: 16 },
  buttonContainer: { marginTop: 10 },
  button: {
    backgroundColor: '#007AFF',
    padding: 15,
    borderRadius: 8,
    alignItems: 'center',
  },
  buttonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
});
