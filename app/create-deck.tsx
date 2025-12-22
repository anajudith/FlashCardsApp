
import { useState } from 'react';
import {
  View, 
  Text, 
  TextInput, 
  Button, 
  Image, 
  Alert, 
  ScrollView, 
  StyleSheet, 
  TouchableOpacity
} from 'react-native';
import { router } from 'expo-router';
import * as ImagePicker from 'expo-image-picker';
import { addDeck } from '../hooks/useDecks'; // Importando a lï¿½gica de adicionar deck

export default function CreateDeckScreen() {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [imageUri, setImageUri] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Funï¿½ï¿½o para selecionar uma imagem da galeria
  const pickImage = async () => {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [4, 3],
      quality: 0.7, // Comprime a imagem para uploads mais rï¿½pidos
    });

    if (!result.canceled) {
      setImageUri(result.assets[0].uri);
    }
  };

  // Funï¿½ï¿½o para lidar com o salvamento
  const handleSave = async () => {
    if (!title || !description) {
      Alert.alert('Campos obrigatï¿½rios', 'Por favor, preencha o tï¿½tulo e a descriï¿½ï¿½o.');
      return;
    }

    setIsSubmitting(true);
    try {
      // Chama a funï¿½ï¿½o do hook para criar o baralho
      const newDeckId = await addDeck({
        title,
        description,
        imageUri: imageUri || undefined, // Passa a URI da imagem, se existir
      });

      if (newDeckId) {
        Alert.alert('Sucesso', 'Baralho criado!');
        // Navega para a tela do novo baralho para adicionar cards
        router.replace(`/deck/${newDeckId}`);
      }
    } catch (error) {
        const errorMessage = error instanceof Error ? error.message : 'Ocorreu um erro desconhecido.';
        Alert.alert('Erro ao Criar', errorMessage);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <ScrollView style={styles.container}>
      <Text style={styles.header}>Criar Novo Baralho</Text>

      <Text style={styles.label}>Tï¿½tulo do Baralho</Text>
      <TextInput style={styles.input} value={title} onChangeText={setTitle} placeholder="Ex: Capitais do Mundo" />

      <Text style={styles.label}>Descriï¿½ï¿½o</Text>
      <TextInput style={styles.input} value={description} onChangeText={setDescription} placeholder="Um baralho para aprender as capitais." multiline />

      <TouchableOpacity style={styles.imagePicker} onPress={pickImage}>
        <Text style={styles.imagePickerText}>Selecionar Imagem de Capa</Text>
      </TouchableOpacity>

      {imageUri && (
        <View style={styles.imagePreviewContainer}>
            <Image source={{ uri: imageUri }} style={styles.imagePreview} />
            <TouchableOpacity style={styles.removeImageButton} onPress={() => setImageUri(null)}>
                <Text style={styles.removeImageText}>X</Text>
            </TouchableOpacity>
        </View>
      )}

      <View style={styles.buttonContainer}>
        <Button title={isSubmitting ? 'Criando...' : 'Criar e Adicionar Cards'} onPress={handleSave} disabled={isSubmitting} />
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
    backgroundColor: '#f5f5f5',
  },
  header: {
    fontSize: 24,
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: 20,
  },
  label: {
    fontSize: 16,
    marginBottom: 8,
    color: '#333',
  },
  input: {
    borderWidth: 1,
    borderColor: '#ccc',
    backgroundColor: '#fff',
    padding: 12,
    borderRadius: 8,
    marginBottom: 20,
    fontSize: 16,
  },
  imagePicker: {
    backgroundColor: '#007AFF',
    padding: 15,
    borderRadius: 8,
    alignItems: 'center',
    marginBottom: 20,
  },
  imagePickerText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
  imagePreviewContainer: {
    position: 'relative',
    alignSelf: 'center',
    marginBottom: 20,
  },
  imagePreview: {
    width: 200,
    height: 150,
    borderRadius: 8,
  },
  removeImageButton: {
    position: 'absolute',
    top: -10,
    right: -10,
    backgroundColor: 'red',
    borderRadius: 15,
    width: 30,
    height: 30,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#fff',
  },
  removeImageText: {
    color: '#fff',
    fontWeight: 'bold',
    fontSize: 16,
  },
  buttonContainer: {
    marginTop: 10,
  },
});
