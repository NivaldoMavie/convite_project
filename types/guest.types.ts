
export type GuestStatus = "pending" | "confirmed" | "declined";

export interface Guest {
  id: string;
  couple_id: string;
  full_name: string;
  whatsapp: string;
  allowed_seats: number;
  status: GuestStatus;
  created_at: string;
}

export interface GuestInput {
  full_name: string;
  whatsapp: string;
  allowed_seats: number;
}

export interface GuestMember {
  id: string;
  guest_id: string;
  full_name: string;
  is_primary: boolean;
}

export interface GuestGroupSummary {
  guest: Guest;
  members: GuestMember[];
  confirmed_seats: number;
}
