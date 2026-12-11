
export type RSVPStatus = "confirmed" | "declined";

export interface RSVP {
  id: string;
  guest_id: string;
  status: RSVPStatus;
  seats_confirmed: number;
  attendees: string[];
  message?: string;
  created_at: string;
}

export interface RSVPInput {
  guest_id: string;
  status: RSVPStatus;
  seats_confirmed: number;
  attendees: string[];
  message?: string;
}
