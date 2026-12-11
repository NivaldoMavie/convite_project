
export type GiftStatus = "available" | "reserved";

export interface Gift {
  id: string;
  couple_id: string;
  name: string;
  description?: string;
  image_url?: string;
  price?: number;
  status: GiftStatus;
}

export interface GiftInput {
  name: string;
  description?: string;
  image_url?: string;
  price?: number;
}

export interface GiftReservation {
  id: string;
  gift_id: string;
  guest_name: string;
  created_at: string;
}

export interface GiftReservationInput {
  gift_id: string;
  guest_name: string;
}
