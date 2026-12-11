
import type { GuestStatus } from "./guest.types";

export type InvitationStatus = "active" | "used" | "cancelled";

export interface Invitation {
  id: string;
  guest_id: string;
  token: string;
  manual_code: string;
  status: InvitationStatus;
  created_at: string;
}

export interface InvitationDetails {
  invitation: Invitation;
  guest_name: string;
  whatsapp: string;
  allowed_seats: number;
  guest_status: GuestStatus;
}
