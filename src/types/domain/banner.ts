// Banner Domain Types

export interface Banner {
  id: number;
  title: string; // Admin identification only
  background_image: string; // Path to image file
  background_url: string; // Full URL to image
  action_type: 'apply_promo' | 'open_url';
  action_data: {
    promo_code?: string;
    url?: string;
  } | null;
  placement: Array<'home' | 'photographer_browse' | 'profile'>;
  is_active: boolean;
  display_order: number;
  start_date: string | null;
  end_date: string | null;
  dismissals_count: number;
  is_valid: boolean;
  created_at: string;
  updated_at: string;
}

export interface BannerStats {
  total_banners: number;
  active_banners: number;
  inactive_banners: number;
  expired_banners: number;
  total_dismissals: number;
  most_dismissed: Array<{
    id: number;
    title: string;
    dismissals_count: number;
    is_active: boolean;
  }>;
  placement_breakdown: {
    home: number;
    photographer_browse: number;
    profile: number;
  };
}

export interface BannersPagination {
  current_page: number;
  per_page: number;
  total: number;
  last_page: number;
}

export interface BannersQueryParams {
  search?: string;
  status?: 'active' | 'inactive';
  action_type?: 'apply_promo' | 'open_url';
  placement?: 'home' | 'photographer_browse' | 'profile';
  validity?: 'valid' | 'expired' | 'all';
  date_from?: string;
  date_to?: string;
  sort_by?: 'title' | 'display_order' | 'created_at' | 'dismissals_count';
  sort_order?: 'asc' | 'desc';
  per_page?: number;
}

export interface BannerCreateData {
  title: string; // Admin identification only - not shown to users
  action_type: 'apply_promo' | 'open_url';
  action_data: {
    promo_code?: string;
    url?: string;
  } | null;
  placement: Array<'home' | 'photographer_browse' | 'profile'>;
  is_active?: boolean;
  display_order?: number;
  start_date?: string | null;
  end_date?: string | null;
}

export interface BannerUpdateData {
  title?: string; // Admin identification only - not shown to users
  action_type?: 'apply_promo' | 'open_url';
  action_data?: {
    promo_code?: string;
    url?: string;
  } | null;
  placement?: Array<'home' | 'photographer_browse' | 'profile'>;
  is_active?: boolean;
  display_order?: number;
  start_date?: string | null;
  end_date?: string | null;
}

// API Response Types

export interface BannerStatsResponse {
  success: boolean;
  message: string;
  data: BannerStats;
}

export interface BannersResponse {
  success: boolean;
  message: string;
  data: {
    items: Banner[];
    pagination: BannersPagination;
  };
}

export interface BannerShowResponse {
  success: boolean;
  message: string;
  data: Banner;
}

export interface BannerCreateResponse {
  success: boolean;
  message: string;
  data: Banner;
}

export interface BannerUpdateResponse {
  success: boolean;
  message: string;
  data: Banner;
}

export interface BannerDeleteResponse {
  success: boolean;
  message: string;
  data: {
    deleted_banner: string;
  };
}
