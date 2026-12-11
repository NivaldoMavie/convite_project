
export interface Wedding {
  id: string;
  couple_id: string;
  partner_one: string;
  partner_two: string;
  wedding_date: string;
  main_message?: string;
  bible_verse?: string;
  bible_reference?: string;
  cover_image?: string;
  music_url?: string;
}

export interface WeddingInput {
  partner_one: string;
  partner_two: string;
  wedding_date: string;
  main_message?: string;
  bible_verse?: string;
  bible_reference?: string;
  cover_image?: string;
  music_url?: string;
}

export type LocationType = "ceremony" | "reception";

export interface WeddingLocation {
  id: string;
  wedding_id: string;
  name: string;
  address: string;
  latitude?: number;
  longitude?: number;
  type: LocationType;
}

export interface WeddingEvent {
  id: string;
  wedding_id: string;
  title: string;
  description?: string;
  event_date: string;
  location?: string;
}
