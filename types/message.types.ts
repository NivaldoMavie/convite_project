
export interface WeddingMessage {
  id: string;
  couple_id: string;
  guest_name: string;
  content: string;
  is_visible: boolean;
  created_at: string;
}

export interface WeddingMessageInput {
  guest_name: string;
  content: string;
}
