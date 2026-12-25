export interface BookingClient {
  id: number;
  name: string;
  email: string;
  phone: string;
}

export interface BookingPhotographer {
  id: number;
  name: string;
  email: string;
  business_name: string | null;
  profile_photo: string | null;
}

export interface BookingPackage {
  id: number;
  name: string;
  description: string;
}

export interface BookingPricing {
  package_price: number;
  extras_total: number;
  subtotal_amount: number;
  tax_amount: number;
  total_amount: number;
  commission_amount: number;
}

export interface BookingPhotos {
  submitted: boolean;
  count: number;
  submitted_at: string | null;
}

export interface BookingRating {
  client_rating: number | null;
  client_review: string;
  has_rated: boolean;
}

export interface BookingTimestamps {
  created_at: string;
  updated_at: string;
  confirmed_at: string | null;
  completed_at: string | null;
  cancelled_at: string | null;
}

export interface BookingStripe {
  payment_intent_id: string;
  transaction_id: string;
}

export type BookingStatus = 'pending' | 'confirmed' | 'in_progress' | 'photos_submitted' | 'completed' | 'cancelled' | 'disputed';
export type PaymentStatus = 'pending' | 'paid' | 'failed' | 'refunded';
export type PaymentMethod = 'card' | 'paypal' | 'bank_transfer' | 'cash';

export interface Booking {
  id: number;
  booking_number: string;
  client: BookingClient;
  photographer: BookingPhotographer;
  session_date: string;
  session_time: string;
  duration_minutes: number;
  location: string;
  latitude?: number;
  longitude?: number;
  status: BookingStatus;
  payment_status: PaymentStatus;
  payment_method: PaymentMethod;
  package: BookingPackage;
  pricing: BookingPricing;
  extras: number[];
  notes?: string;
  photos: BookingPhotos;
  rating: BookingRating;
  timestamps: BookingTimestamps;
  stripe: BookingStripe;
}

export interface BookingsPagination {
  current_page: number;
  last_page: number;
  per_page: number;
  total: number;
  from: number;
  to: number;
}

export interface BookingsData {
  bookings: Booking[];
  pagination: BookingsPagination;
}

export interface BookingsResponse {
  success: boolean;
  message: string;
  data: BookingsData;
}

export interface BookingsQueryParams {
  search?: string;
  status?: BookingStatus;
  payment_status?: PaymentStatus;
  photographer_id?: number;
  client_id?: number;
  date_from?: string;
  date_to?: string;
  location?: string;
  duration_min?: number;
  duration_max?: number;
  amount_min?: number;
  amount_max?: number;
  sort_by?: 'created_at' | 'session_date' | 'total_amount' | 'status' | 'booking_number';
  sort_direction?: 'asc' | 'desc';
  page?: number;
  per_page?: number;
}