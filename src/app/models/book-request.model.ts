export type BookRequestStatus = 'PENDING' | 'APPROVED' | 'REJECTED';

export interface BookRequest {
  id: number;
  userId: number;
  userName: string;
  bookId: number;
  bookTitle: string;
  quantity: number;
  // The backend uses "requestedAt" – keep the old name for legacy code
  requestDate?: string;
  requestedAt: string;
  status: BookRequestStatus;
}
