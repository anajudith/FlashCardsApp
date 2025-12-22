
import { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Modal,
  TextInput,
  Button,
  Alert,
} from 'react-native';
import { Card } from '../../models/Card';

interface CardListItemProps {
  card: Card;
  onUpdate: (cardId: string, cardData: { front: string; back: string }) => void;
  onDelete: (cardId: string) => void;
  onToggleStatus: (cardId: string, currentStatus: 'active' | 'inactive') => void;
}

export default function CardListItem({ card, onUpdate, onDelete, onToggleStatus }: CardListItemProps) {
  const [isFlipped, setIsFlipped] = useState(false);
  const [isEditModalVisible, setEditModalVisible] = useState(false);
  const [front, setFront] = useState(card.front);
  const [back, setBack] = useState(card.back);

  const isActive = card.status === 'active';

  const handleUpdate = () => {
    onUpdate(card.id, { front, back });
    setEditModalVisible(false);
  };

  const handleDelete = () => {
    Alert.alert(
      'Confirmar Exclusão',
      'Você tem certeza que deseja excluir este card? Esta ação não pode ser desfeita.',
      [
        { text: 'Cancelar', style: 'cancel' },
        { text: 'Excluffir', onPress: () => onDelete(card.id), style: 'destructive' },
      ]
    );
  };
  
  return (
    <View style={[styles.cardWrapper, !isActive && styles.inactiveCardWrapper]}>
      <TouchableOpacity style={styles.cardContainer} onPress={() => setIsFlipped(!isFlipped)} disabled={!isActive}>
        <Text style={styles.cardText}>{isFlipped ? card.back : card.front}</Text>
      </TouchableOpacity>

      <View style={styles.actionsContainer}>
          <TouchableOpacity onPress={() => setEditModalVisible(true)} style={styles.actionButton}>
            <Text style={styles.actionText}>Editar</Text>
          </TouchableOpacity>
          <TouchableOpacity onPress={() => onToggleStatus(card.id, card.status)} style={styles.actionButton}>
            <Text style={[styles.actionText, styles.toggleText]}>{isActive ? "Inativar" : "Ativar"}</Text>
          </TouchableOpacity>
          <TouchableOpacity onPress={handleDelete} style={styles.actionButton}>
            <Text style={[styles.actionText, styles.deleteText]}>Excluir</Text>
          </TouchableOpacity>
      </View>

      <Modal
        animationType="slide"
        transparent={true}
        visible={isEditModalVisible}
        onRequestClose={() => setEditModalVisible(false)}
      >
        <View style={styles.modalView}>
            <Text style={styles.modalTitle}>Editar Card</Text>
            <TextInput
                style={styles.input}
                value={front}
                onChangeText={setFront}
                placeholder="Frente do Card"
            />
            <TextInput
                style={styles.input}
                value={back}
                onChangeText={setBack}
                placeholder="Verso do Card"
            />
            <View style={styles.modalButtons}>
                <Button title="Cancelar" onPress={() => setEditModalVisible(false)} color="#FF3B30"/>
                <Button title="Salvar" onPress={handleUpdate} />
            </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
    cardWrapper: {
        backgroundColor: '#fff',
        borderRadius: 10,
        marginVertical: 8,
        marginHorizontal: 10, // Garante espaï¿½amento lateral
        elevation: 2,
        // Sombra para iOS
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.22,
        shadowRadius: 2.22,
    },
    inactiveCardWrapper: {
        backgroundColor: '#f0f0f0', // Cor de fundo para inativos
        opacity: 0.7,
    },
    cardContainer: {
        padding: 15,
    },
    cardText: {
        fontSize: 16,
    },
    actionsContainer: {
        flexDirection: 'row',
        justifyContent: 'space-around',
        borderTopWidth: 1,
        borderTopColor: '#eee',
        paddingVertical: 10,
    },
    actionButton: {
        paddingHorizontal: 10, // ï¿½rea de toque maior
    },
    actionText: {
        fontSize: 14,
        color: '#007AFF', // Azul padrï¿½o para aï¿½ï¿½es
        fontWeight: '500',
    },
    toggleText: {
        color: '#FF9500', // Laranja para aï¿½ï¿½es de status
    },
    deleteText: {
        color: '#FF3B30', // Vermelho para aï¿½ï¿½es destrutivas
    },
    // Estilos do Modal (permanecem os mesmos)
    modalView: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: 'rgba(0,0,0,0.7)',
    },
    modalTitle: {
        fontSize: 22,
        fontWeight: 'bold',
        marginBottom: 20,
        color: 'white',
    },
    input: {
        width: '80%',
        backgroundColor: 'white',
        padding: 15,
        borderRadius: 10,
        marginBottom: 10,
        fontSize: 16,
    },
    modalButtons: {
        flexDirection: 'row',
        justifyContent: 'space-around',
        width: '60%',
        marginTop: 10,
    },
});
