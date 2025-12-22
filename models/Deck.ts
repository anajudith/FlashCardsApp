export interface Deck {
  id: string;
  title: string;
  description: string;
  imageUrl: string;
  category: string;
  status: 'active' | 'inactive';
  createdAt: Date;
}
