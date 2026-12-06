export interface Address {
  id: number;
  user_id: number;
  full_name: string;
  line1: string;
  line2?: string | null;
  city: string;
  phone?: string | null;
  phone2?: string | null;
  is_default?: boolean;
  created_at?: string;
  updated_at?: string;
}
