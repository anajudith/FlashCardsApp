import { useEffect, useState } from 'react';
import { ref, onValue, set, push, remove } from 'firebase/database';
import { FIREBASE_REALTIME_DB } from '../firebaseConfig';
import { Deck } from '../models/Deck';
import { auth } from '../firebaseConfig'; // Import auth

// Hook para decks do usuário
export function useDecks() {
  const [decks, setDecks] = useState<Deck[]>([]);

  useEffect(() => {
    if (auth.currentUser) {
      const decksRef = ref(FIREBASE_REALTIME_DB, `decks/${auth.currentUser.uid}`);
      const unsubscribe = onValue(decksRef, (snapshot) => {
        const data = snapshot.val();
        const decksArray = data ? Object.keys(data).map(key => ({ id: key, ...data[key] })) : [];
        setDecks(decksArray);
      });
      return () => unsubscribe();
    }
  }, []);

  return decks;
}

// Função para adicionar um novo deck
export const addDeck = async (deck: Omit<Deck, 'id'>) => {
  if (auth.currentUser) {
    const newDeckRef = push(ref(FIREBASE_REALTIME_DB, `decks/${auth.currentUser.uid}`));
    await set(newDeckRef, deck);
    return newDeckRef.key;
  }
  return null;
};

// Função para publicar um deck
export const publishDeck = async (deckId: string) => {
  const userId = auth.currentUser?.uid;
  if (!userId) return;

  const deckRef = ref(FIREBASE_REALTIME_DB, `decks/${userId}/${deckId}`);
  let deckToPublish: Deck | null = null;

  // Pega os dados do baralho
  onValue(deckRef, (snapshot) => {
    if (snapshot.exists()) {
      deckToPublish = { id: snapshot.key, ...snapshot.val() };
    }
  }, { onlyOnce: true });

  if (deckToPublish) {
    const publicDeckRef = ref(FIREBASE_REALTIME_DB, `publicDecks/${deckId}`);
    await set(publicDeckRef, deckToPublish);
  } else {
    throw new Error("Baralho não encontrado.");
  }
};

// Função para deletar um deck
// CORREÇÃO: A função de deletar agora remove o deck tanto da lista pública quanto da privada.
export const deleteDeck = async (deckId: string) => {
  const userId = auth.currentUser?.uid;
  if (!userId) {
    throw new Error("Usuário não autenticado.");
  }

  const privateDeckRef = ref(FIREBASE_REALTIME_DB, `decks/${userId}/${deckId}`);
  const publicDeckRef = ref(FIREBASE_REALTIME_DB, `publicDecks/${deckId}`);

  try {
    // Tenta remover os dois nós. O `remove` não falha se o nó não existir.
    await remove(privateDeckRef);
    await remove(publicDeckRef);
  } catch (error) {
    console.error("Erro ao deletar baralho: ", error);
    throw new Error("Não foi possível deletar o baralho.");
  }
};
