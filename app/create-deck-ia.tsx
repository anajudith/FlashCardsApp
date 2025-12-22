
import { useState, useCallback } from 'react'; // Importa o useCallback
import {
  View,
  Text,
  TextInput,
  Alert,
  ScrollView,
  StyleSheet,
  ActivityIndicator,
  TouchableOpacity, // Importa o TouchableOpacity
} from 'react-native';
import { router } from 'expo-router';
import { addDeck, publishDeck } from '../hooks/useDecks';
import { addCard } from '../hooks/useCards';
import { OpennoteClient } from '@opennote-ed/sdk';


export default function CreateDeckIaScreen() {
  const [topic, setTopic] = useState('');
  const [cardCount, setCardCount] = useState('10');
  const [isGenerating, setIsGenerating] = useState(false);

  const client = new OpennoteClient({
    api_key: 'sk_opennote_2b1c9ce2-d97f-43c1-9ba4-4f32f7079302',
});
  // CORREÇÃO: A função agora está envolvida em useCallback.
  const handleGenerate = useCallback(async () => {
    Alert.alert('Depuração', 'Passo 1: handleGenerate foi chamado.');

    if (!topic) {
      Alert.alert('Campo obrigatório', 'Por favor, descreva o tema do baralho.');
      return;
    }

    const count = parseInt(cardCount, 10);
    if (isNaN(count) || count <= 0) {
      Alert.alert('Valor inválido', 'A quantidade de cards deve ser um número positivo.');
      return;
    }
    
    setIsGenerating(true);
    try {
      Alert.alert('Depuração', 'Passo 2: Validação passou, entrando no bloco try.');
      const apiKey = process.env.EXPO_PUBLIC_OPENNOTE_API_KEY;
      if (!apiKey) {
        throw new Error('FALHA CRÍTICA: A chave da API não foi encontrada.');
      }
      Alert.alert('Depuração', 'Passo 3: Chave da API encontrada. Prestes a fazer o fetch.');

      // const apiResponse = await fetch('https://api.opennote.ai/v1/generate/flashcards', {
      //   method: 'POST',
      //   headers: { 'Authorization': `Bearer ${apiKey}`, 'Content-Type': 'application/json' },
      //   body: JSON.stringify({ set_description: topic, count: count }),
      // });
       const handleCreateAIFlashcards = async () => {
          setIsGenerating(true);
          
          try {
            // Tente a URL com /v1/ e sem barra no final se a anterior falhou
            const response = await client.interactives.flashcards.create({
              set_description: "Eu quero estudar sobre react",
              count: 10,
              set_name: "React"
            });
        
            console.log(response);
        
            Alert.alert("Sucesso!", "Flashcards gerados com sucesso.");
            // fetchPublicDecks();
        
          } catch (err: any) {
            Alert.alert("Erro", err.message);
          } finally {
            setIsGenerating(false);
          }
        };
      Alert.alert('Depuração', 'Passo 4: Chamada fetch completada.');

      // if (!response.ok) {
      //   const errorText = await response.text();
      //   throw new Error(`Erro da API: ${response.status} - ${errorText}`);
      // }

      // const response = await response.json();
      // if (!response.success || !response.flashcards) {
      //   throw new Error('A IA não conseguiu gerar os cards. Tente novamente.');
      // }

      // const newDeckId = await addDeck({ title: response.set_name || topic, description: `Gerado por IA sobre: ${topic}` });
      // if (!newDeckId) { throw new Error('Não foi possível criar o baralho no sistema.'); }

      // for (const card of response.flashcards) {
      //   await addCard(newDeckId, { front: card.front, back: card.back, status: 'new_card' });
      // }
      
      // await publishDeck(newDeckId);
      // Alert.alert('Sucesso!', `O baralho "${response.set_name}" foi criado e publicado.`);
      // router.replace(`/deck/${newDeckId}`);

    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Ocorreu um erro desconhecido.';
      Alert.alert('Depuração - Erro', `Passo 5: Bloco catch ativado. Erro: ${errorMessage}`);
    } finally {
      setIsGenerating(false);
    }
  }, [topic, cardCount]); // Dependências do useCallback

  return (
    <ScrollView style={styles.container}>
      <Text style={styles.header}>Gerar Baralho com IA</Text>
      <TextInput style={styles.input} value={topic} onChangeText={setTopic} placeholder="Ex: Vocabulário básico de espanhol" />
      <Text style={styles.label}>Quantidade de Cards</Text>
      <TextInput style={styles.input} value={cardCount} onChangeText={setCardCount} placeholder="10" keyboardType="number-pad" />
      <View style={styles.buttonContainer}>
        {isGenerating ? (
          <ActivityIndicator size="large" color="#007AFF" />
        ) : (
          // CORREÇÃO: Substituição do Button por TouchableOpacity para maior confiabilidade.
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
  // Estilos adicionados para o novo botão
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
