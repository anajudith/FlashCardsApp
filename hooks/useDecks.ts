import { get, onValue, push, ref, remove, update } from 'firebase/database';
import { useEffect, useState } from 'react';
import { useAuth } from '../components/AuthProvider';
import { FIREBASE_REALTIME_DB } from '../firebaseConfig';
import { Deck } from '../models/Deck';

export function useDecks() {
  const { user } = useAuth();
  const [decks, setDecks] = useState<Deck[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) {
      setDecks([]);
      setLoading(false);
      return;
    }

    setLoading(true);
    const decksRef = ref(FIREBASE_REALTIME_DB, 'decks');

    const unsubscribe = onValue(
      decksRef,
      (snapshot) => {
        const allDecksData = snapshot.val();
        const userDecks: Deck[] = [];

        if (allDecksData) {
          for (const key in allDecksData) {
            const deck = allDecksData[key];
            if (deck && deck.userId === user.uid) {
              userDecks.push({ id: key, ...deck });
            }
          }
        }

        setDecks(userDecks);
        setLoading(false);
      },
      (error) => {
        console.error('[DECKS-READ] Firebase error:', error);
        setLoading(false);
      }
    );

    return () => unsubscribe();
  }, [user]);

  /**
   * Cria um novo deck garantindo que o write finalize antes de retornar o ID
   */
  const addDeck = async (deckName: string, isPublic: boolean) => {
    if (!user) {
      console.error('[ADD-DECK] Usuário não autenticado');
      return null;
    }

    try {
      const newDeckKey = push(ref(FIREBASE_REALTIME_DB, 'decks')).key;
      if (!newDeckKey) {
        throw new Error('Não foi possível obter uma nova chave para o deck.');
      }

      const deckData = {
        name: deckName,
        isPublic,
        cardCount: 0,
        userId: user.uid,
        createdAt: Date.now(),
      };

      const updates: { [key: string]: any } = {};
      updates[`/decks/${newDeckKey}`] = deckData;
      if (isPublic) {
        updates[`/publicDecks/${newDeckKey}`] = deckData;
      }

      await update(ref(FIREBASE_REALTIME_DB), updates);

      console.log('[ADD-DECK] Deck criado com ID:', newDeckKey);
      return newDeckKey;
    } catch (error) {
      console.error('[ADD-DECK] Firebase write error:', error);
      return null;
    }
  };

  /**
   * Remove um deck de forma atômica, considerando se é público
   */
  const deleteDeck = async (deckId: string) => {
    if (!user) return;

    try {
      const deckRef = ref(FIREBASE_REALTIME_DB, `decks/${deckId}`);
      const deckSnapshot = await get(deckRef);

      if (!deckSnapshot.exists()) {
        console.warn(`[DELETE-DECK] Deck com id ${deckId} não encontrado.`);
        return;
      }
      const deckData = deckSnapshot.val();

      const updates: { [key: string]: null } = {};
      updates[`/decks/${deckId}`] = null;

      if (deckData.isPublic) {
        updates[`/publicDecks/${deckId}`] = null;
      }

      await update(ref(FIREBASE_REALTIME_DB), updates);
      console.log('[DELETE-DECK] Deck removido:', deckId);
    } catch (error) {
      console.error('[DELETE-DECK] Firebase error:', error);
    }
  };

  /**
   * Atualiza informações básicas do deck de forma atômica
   */
  const updateDeck = async (
    deckId: string,
    deckName: string,
    isPublic: boolean
  ) => {
    if (!user) return;

    try {
      const deckRef = ref(FIREBASE_REALTIME_DB, `decks/${deckId}`);
      const deckSnapshot = await get(deckRef);

      if (!deckSnapshot.exists()) {
        console.error('[UPDATE-DECK] Deck não encontrado:', deckId);
        return;
      }

      const oldDeckData = deckSnapshot.val();
      const updates: { [key: string]: any } = {};

      const deckUpdatePayload = {
        name: deckName,
        isPublic,
        updatedAt: Date.now(),
      };

      // Atualiza o deck principal
      updates[`/decks/${deckId}/name`] = deckUpdatePayload.name;
      updates[`/decks/${deckId}/isPublic`] = deckUpdatePayload.isPublic;
      updates[`/decks/${deckId}/updatedAt`] = deckUpdatePayload.updatedAt;

      // Lógica para sincronia com publicDecks
      if (oldDeckData.isPublic && !isPublic) {
        // Tornou-se privado, remover de publicDecks
        updates[`/publicDecks/${deckId}`] = null;
      } else if (!oldDeckData.isPublic && isPublic) {
        // Tornou-se público, adicionar em publicDecks
        const fullDeckData = { ...oldDeckData, ...deckUpdatePayload };
        updates[`/publicDecks/${deckId}`] = fullDeckData;
      } else if (isPublic) {
        // Já era público, apenas atualiza
        updates[`/publicDecks/${deckId}/name`] = deckUpdatePayload.name;
        updates[`/publicDecks/${deckId}/isPublic`] = deckUpdatePayload.isPublic;
        updates[`/publicDecks/${deckId}/updatedAt`] =
          deckUpdatePayload.updatedAt;
      }

      await update(ref(FIREBASE_REALTIME_DB), updates);
      console.log('[UPDATE-DECK] Deck atualizado:', deckId);
    } catch (error) {
      console.error('[UPDATE-DECK] Firebase error:', error);
    }
  };

  return {
    decks,
    loading,
    addDeck,
    deleteDeck,
    updateDeck,
  };
}
