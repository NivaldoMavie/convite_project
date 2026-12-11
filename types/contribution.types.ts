
export type PaymentMethod = "mpesa" | "emola" | "bank";

export interface PaymentDetails {
  id: string;
  couple_id: string;
  method: PaymentMethod;
  account_name: string;
  account_number: string;
  bank_name?: string;
}
