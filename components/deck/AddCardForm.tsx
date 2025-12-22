import { useState } from 'react';
import { View, Text, TextInput, Button, StyleSheet, Alert } from 'react-native';

interface AddCardFormProps {
  onAddCard: (cardData: { front: string; back: string }) => Promise<void>;
}

export default function AddCardForm({ onAddCard }: AddCardFormProps) {
  const [front, setFront] = useState('');
  const [back, setBack] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleAddPress = async () => {
    if (!front || !back) {
      Alert.alert('Erro', 'Preencha a frente e o verso do card.');
      return;
    }

    setIsSubmitting(true);
    try {
      await onAddCard({ front, back });
      setFront('');
      setBack('');
    } catch (error) {
      Alert.alert('Erro', 'Nï¿½o foi possï¿½vel adicionar o card.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <View style={styles.addCardContainer}>
      <Text style={styles.addCardTitle}>Adicionar Novo Card</Text>
      <TextInput style={styles.input} placeholder="Frente (Pergunta)" value={front} onChangeText={setFront} />
      <TextInput style={styles.input} placeholder="Verso (Resposta)" value={back} onChangeText={setBack} />
      <Button title={isSubmitting ? 'Adicionando...' : 'Adicionar Card'} onPress={handleAddPress} disabled={isSubmitting} />
    </View>
  );
}

const styles = StyleSheet.create({
  addCardContainer: {
    marginBottom: 20,
  },
  addCardTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 10,
  },
  input: {
    borderWidth: 1,
    borderColor: '#ccc',
    padding: 10,
    borderRadius: 5,
    marginBottom: 10,
  },
});
