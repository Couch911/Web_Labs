export interface Review {
  readonly id: string;
  readonly itemId: string;
  author: string;
  rating: number;
  comment: string;
  createdAt: string;
}
