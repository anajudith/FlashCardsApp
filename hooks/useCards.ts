
import { onValue, push, ref, remove, set, update } from 'firebase/database';
import { useEffect, useState } from 'react';
import { FIREBASE_REALTIME_DB } from '../firebaseConfig';
import { Card } from '../models/Card';
import { useAuth } from '../components/AuthProvider';

export const addCard = async (deckId: string, cardData: { front: string; back: string; }, userId: string) => {
  // --- DIAGNOSTIC LOG ---
  console.log(`[DIAGNOSTIC-CARD] addCard called. Deck ID: ${deckId}, User ID: ${userId}`);

  if (!deckId || !userId) {
    // --- DIAGNOSTIC LOG ---
    console.error(`[DIAGNOSTIC-CARD] ERROR: Missing deckId or userId. Deck ID: ${deckId}, User ID: ${userId}`);
    throw new Error("O ID do baralho e do usuário são necessários para adicionar um card.");
  }

  try {
    const cardsRef = ref(FIREBASE_REALTIME_DB, `decks/${deckId}/cards`);
    const newCardRef = push(cardsRef);
    await set(newCardRef, {
      ...cardData,
      userId: userId,
      status: 'active',
    });
    // --- DIAGNOSTIC LOG ---
    console.log(`[DIAGNOSTIC-CARD] Card successfully written to path: decks/${deckId}/cards/${newCardRef.key}`);
  } catch (e) {
    // --- DIAGNOSTIC LOG ---
    console.error("[DIAGNOSTIC-CARD] Firebase write error: ", e);
    throw new Error('Não foi possível adicionar o card.');
  }
};

export function useCards(deckId: string) {
  const [cards, setCards] = useState<Card[]>([]);
  const [loading, setLoading] = useState(true);
  const { user } = useAuth();

  useEffect(() => {
    if (!deckId) {
      setLoading(false);
      setCards([]);
      return;
    }
    setLoading(true);
    const cardsRef = ref(FIREBASE_REALTIME_DB, `decks/${deckId}/cards`);
    const unsubscribe = onValue(cardsRef, (snapshot) => {
      const data = snapshot.val();
      const cardsArray = data ? Object.keys(data).map(key => ({ id: key, ...data[key] })) : [];
      setCards(cardsArray);
      setLoading(false);
    });

    return () => unsubscribe();
  }, [deckId]);

  const addCardForHook = (cardData: { front: string; back: string }) => {
    if (!user) {
        throw new Error("Usuário não autenticado para adicionar card.");
    }
    return addCard(deckId, cardData, user.uid);
  };

  const updateCard = async (cardId: string, cardData: { front: string; back: string }) => {
    try {
      const cardRef = ref(FIREBASE_REALTIME_DB, `decks/${deckId}/cards/${cardId}`);
      await update(cardRef, cardData);
    } catch (e) {
      console.error("Erro ao atualizar o card: ", e);
      throw new Error('Não foi possível atualizar o card.');
    }
  };

  const deleteCard = async (cardId: string) => {
    try {
      const cardRef = ref(FIREBASE_REALTIME_DB, `decks/${deckId}/cards/${cardId}`);
      await remove(cardRef);
    } catch (e) {
      console.error("Erro ao deletar o card: ", e);
      throw new Error('Não foi possível deletar o card.');
    }
  };

  return { cards, loading, addCard: addCardForHook, updateCard, deleteCard };
}
