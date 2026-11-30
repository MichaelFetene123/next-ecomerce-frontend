export type HomepageImageSection = 'hero' | 'department';

export type HomepageImageKey =
  | 'hero'
  | 'department_skincare'
  | 'department_perfumes'
  | 'department_intimates';

export interface HomepageImageSlot {
  id: number;
  key: HomepageImageKey | string;
  section: HomepageImageSection | string;
  label: string;
  description: string | null;
  image_path: string | null;
  default_image_path: string;
  alt_text: string | null;
  eyebrow: string | null;
  title: string | null;
  subtitle: string | null;
  primary_cta_label: string | null;
  secondary_cta_label: string | null;
  sort_order: number;
  url: string;
  is_custom: boolean;
  has_custom_content: boolean;
  created_at?: string | null;
  updated_at?: string | null;
}

export interface HomepageImagesResponse {
  data: HomepageImageSlot[];
  map: Record<string, HomepageImageSlot>;
}
