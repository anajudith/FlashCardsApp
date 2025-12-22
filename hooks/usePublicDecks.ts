
import { useState, useEffect, useCallback } from 'react';

export interface PublicDeck {
  id: string;
  title: string;
  description: string;
}

// CORREÇÃO: O hook agora exporta uma função para buscar os dados sob demanda.
export function usePublicDecks() {
  const [decks, setDecks] = useState<PublicDeck[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  // A lógica de busca foi movida para uma função useCallback.
  const fetchPublicDecks = useCallback(async () => {
    setLoading(true);
    try {
      const response = await fetch('https://flashcard-7a39f-default-rtdb.firebaseio.com/publicDecks.json');
      if (!response.ok) {
        throw new Error('Failed to fetch public decks');
      }
      const data = await response.json();

      if (data) {
        const decksArray = Object.keys(data).map(key => ({
          id: key,
          ...data[key]
        }));
        setDecks(decksArray);
      } else {
        setDecks([]);
      }
    } catch (e: any) {
      setError(e);
    } finally {
      setLoading(false);
    }
  }, []); // useCallback garante que a função não seja recriada a cada renderização.

  // O useEffect foi removido para que a busca não seja automática.

  // O hook agora retorna a função de busca junto com o estado.
  return { decks, loading, error, fetchPublicDecks };
}
