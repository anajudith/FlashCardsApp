
import { FlatList, Text, StyleSheet, View } from 'react-native'; // Adicionado o View aqui
import { Card } from '../../models/Card';
import CardListItem from './CardListItem';

interface CardListProps {
  cards: Card[];
  onUpdate: (cardId: string, cardData: { front: string; back: string }) => void;
  onDelete: (cardId: string) => void;
  onToggleStatus: (cardId: string, currentStatus: 'active' | 'inactive') => void;
}

export default function CardList({ cards, onUpdate, onDelete, onToggleStatus }: CardListProps) {
  return (
    <FlatList
      data={cards}
      renderItem={({ item }) => (
        <CardListItem 
          card={item} 
          onUpdate={onUpdate}
          onDelete={onDelete}
          onToggleStatus={onToggleStatus}
        />
      )}
      keyExtractor={(item) => item.id}
      ListHeaderComponent={<Text style={styles.cardListHeader}>Cards</Text>}
      // Adiciona um espaï¿½o no final para nï¿½o ser coberto por algum FAB
      ListFooterComponent={<View style={{ height: 80 }} />} 
    />
  );
}

const styles = StyleSheet.create({
    cardListHeader: {
        fontSize: 20,
        fontWeight: 'bold',
        marginTop: 20,
        marginBottom: 10,
        paddingHorizontal: 5, // Alinha com os cards
    },
});
