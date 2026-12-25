// Promo Code Domain Types

export interface PromoCode {
  id: number;
  code: string;
  discount_type: 'percentage' | 'fixed';
  discount_value: number;
  max_discount_amount: number | null;
  min_order_amount: number;
  valid_from: string | null;
  valid_until: string | null;
  is_active: boolean;
  usage_count: number;
  max_uses: number | null;
  total_usages: number;
  is_valid: boolean;
  has_available_uses: boolean;
  is_expired: boolean;
  created_at: string;
  updated_at: string;
}

export interface PromoCodeStats {
  total_codes: number;
  active_codes: number;
  inactive_codes: number;
  expired_codes: number;
  total_redemptions: number;
  total_discount_given: number;
  most_used_codes: Array<{
    id: number;
    code: string;
    usage_count: number;
    discount_type: 'percentage' | 'fixed';
    discount_value: number;
    is_active: boolean;
  }>;
  recent_redemptions: Array<{
    id: number;
    code: string;
    user_name: string;
    user_email: string;
    discount_amount: number;
    original_subtotal: number;
    used_at: string;
  }>;
}

export interface PromoCodesPagination {
  current_page: number;
  per_page: number;
  total: number;
  last_page: number;
  from: number;
  to: number;
}

export interface PromoCodesQueryParams {
  page?: number;
  per_page?: number;
  search?: string;
  status?: 'active' | 'inactive';
  discount_type?: 'percentage' | 'fixed';
  validity?: 'valid' | 'expired';
  sort_by?: string;
  sort_order?: 'asc' | 'desc';
}

export interface PromoCodeCreateData {
  code: string;
  discount_type: 'percentage' | 'fixed';
  discount_value: number;
  max_discount_amount?: number | null;
  min_order_amount?: number;
  valid_from?: string | null;
  valid_until?: string | null;
  is_active?: boolean;
  max_uses?: number | null;
}

export interface PromoCodeUpdateData {
  code?: string;
  discount_type?: 'percentage' | 'fixed';
  discount_value?: number;
  max_discount_amount?: number | null;
  min_order_amount?: number;
  valid_from?: string | null;
  valid_until?: string | null;
  is_active?: boolean;
  max_uses?: number | null;
}

// API Response Types

export interface PromoCodeStatsResponse {
  success: boolean;
  message: string;
  data: PromoCodeStats;
}

export interface PromoCodesResponse {
  success: boolean;
  message: string;
  data: {
    promo_codes: {
      items: PromoCode[];
      pagination: PromoCodesPagination;
    };
  };
}

export interface PromoCodeShowResponse {
  success: boolean;
  message: string;
  data: PromoCode;
}

export interface PromoCodeCreateResponse {
  success: boolean;
  message: string;
  data: PromoCode;
}

export interface PromoCodeUpdateResponse {
  success: boolean;
  message: string;
  data: PromoCode;
}

export interface PromoCodeToggleResponse {
  success: boolean;
  message: string;
  data: PromoCode;
}

export interface PromoCodeDeleteResponse {
  success: boolean;
  message: string;
  data: {
    deleted_promo_code: string;
  };
}
