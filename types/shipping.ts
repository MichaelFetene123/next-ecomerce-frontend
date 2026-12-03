export interface ShippingInfoItem {
  id: number;
  title: string;
  description: string;
  sort_order: number;
  is_active: boolean;
  created_at?: string;
  updated_at?: string;
}

export interface ShippingInfoPayload {
  title: string;
  description: string;
  sort_order?: number;
  is_active?: boolean;
}
