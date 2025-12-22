
import { useState, useEffect } from 'react';

// CORREÇÃO: Interfaces harmonizadas com a estrutura de dados real do Firebase.
export interface PublicCard {
  id: string;
  front: string;
  back: string;
}

export interface PublicDeck {
  id: string;
  title: string;
  description: string;
}

export interface PublicDeckDetails extends PublicDeck {
  cards: PublicCard[];
}

export function usePublicDeck(deckId: string) {
  const [deck, setDeck] = useState<PublicDeckDetails | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  useEffect(() => {
    // CORREÇÃO: Prevenção de vazamento de memória.
    let isMounted = true;

    const fetchPublicDeck = async () => {
      try {
        // CORREÇÃO: URL aponta para o baralho específico no Firebase.
        const response = await fetch(`https://flashcard-7a39f-default-rtdb.firebaseio.com/publicDecks/${deckId}.json`);
        if (!response.ok) {
          throw new Error('Failed to fetch public deck');
        }
        const data = await response.json();

        if (isMounted) {
          if (data) {
            // CORREÇÃO: Transforma o objeto de cards em um array.
            const cardsArray = data.cards ? Object.keys(data.cards).map(key => ({
              id: key,
              ...data.cards[key]
            })) : [];

            setDeck({ ...data, id: deckId, cards: cardsArray });
          } else {
            setDeck(null);
          }
        }
      } catch (e: any) {
        if (isMounted) {
          setError(e);
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    if (deckId) {
      fetchPublicDeck();
    } else {
      setLoading(false);
    }

    // CORREÇÃO: Função de limpeza.
    return () => {
      isMounted = false;
    };
  }, [deckId]);

  return { deck, loading, error };
}
