
import { useState, useEffect } from 'react';
import { ref, onValue, push, set, update, remove } from 'firebase/database';
import { FIREBASE_REALTIME_DB } from '../firebaseConfig';
import { Card } from '../models/Card';

// ====================================================================
// FUNÇÃO INDEPENDENTE PARA ADICIONAR CARD (CORREÇÃO)
// Agora pode ser importada e usada em qualquer lugar da aplicação.
// ====================================================================
export const addCard = async (deckId: string, cardData: { front: string; back: string; status?: string }) => {
  if (!deckId) {
    throw new Error("O ID do baralho é necessário para adicionar um card.");
  }
  try {
    const cardsRef = ref(FIREBASE_REALTIME_DB, `decks/${deckId}/cards`);
    const newCardRef = push(cardsRef);
    await set(newCardRef, {
      ...cardData,
      status: cardData.status || 'active', // Define 'active' como status padrão
    });
  } catch (e) {
    console.error("Erro ao adicionar o card: ", e);
    throw new Error('Não foi possível adicionar o card.');
  }
};


export function useCards(deckId: string) {
  const [cards, setCards] = useState<Card[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!deckId) {
      setCards([]);
      setLoading(false);
      return;
    }

    const cardsRef = ref(FIREBASE_REALTIME_DB, `decks/${deckId}/cards`);

    const unsubscribe = onValue(cardsRef, (snapshot) => {
      const cardsData: Card[] = [];
      if (snapshot.exists()) {
        snapshot.forEach((childSnapshot) => {
          const cardVal = childSnapshot.val();
          if (cardVal && cardVal.status) {
            cardsData.push({ id: childSnapshot.key!, ...cardVal });
          }
        });
      }
      setCards(cardsData.reverse());
      setLoading(false);
    }, (err) => {
      console.error(err);
      setError('Falha ao buscar os cards.');
      setLoading(false);
    });

    return () => unsubscribe();
  }, [deckId]);

  // O hook agora retorna uma função que chama a função independente,
  // já com o deckId do contexto do hook.
  const addCardForHook = (cardData: { front: string; back: string }) => addCard(deckId, cardData);

  // Funï¿½ï¿½o para atualizar um card existente
  const updateCard = async (cardId: string, cardData: { front: string; back: string }) => {
    try {
      const cardRef = ref(FIREBASE_REALTIME_DB, `decks/${deckId}/cards/${cardId}`);
      await update(cardRef, cardData);
    } catch (e) {
      console.error("Erro ao atualizar o card: ", e);
      throw new Error('Nï¿½o foi possï¿½vel atualizar o card.');
    }
  };

  // Funï¿½ï¿½o para remover um card permanentemente
  const deleteCard = async (cardId: string) => {
    try {
      const cardRef = ref(FIREBASE_REALTIME_DB, `decks/${deckId}/cards/${cardId}`);
      await remove(cardRef);
    } catch (e) {
      console.error("Erro ao deletar o card: ", e);
      throw new Error('Nï¿½o foi possï¿½vel deletar o card.');
    }
  };

  // Funï¿½ï¿½o para inativar/reativar um card
  const toggleCardStatus = async (cardId: string, currentStatus: 'active' | 'inactive') => {
    try {
      const cardRef = ref(FIREBASE_REALTIME_DB, `decks/${deckId}/cards/${cardId}`);
      await update(cardRef, {
        status: currentStatus === 'active' ? 'inactive' : 'active',
      });
    } catch (e) {
      console.error("Erro ao mudar o status do card: ", e);
      throw new Error('Nï¿½o foi possï¿½vel alterar o status do card.');
    }
  };

  return { cards, loading, error, addCard: addCardForHook, updateCard, deleteCard, toggleCardStatus };
}
