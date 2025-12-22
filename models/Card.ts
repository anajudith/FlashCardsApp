export interface Card {
  id: string;
  front: string;
  back: string;
  status: 'active' | 'inactive';
}