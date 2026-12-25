export interface BookingStatsGrowthPercentages {
  total_bookings: number;
  active_bookings: number;
  completed_bookings: number;
  cancelled_bookings: number;
  total_revenue: number;
  average_booking_value: number;
}

export interface BookingStats {
  total_bookings: number;
  active_bookings: number;
  completed_bookings: number;
  cancelled_bookings: number;
  total_revenue: number;
  average_booking_value: number;
  conversion_rate: number;
  total_commission: number;
  growth_percentages: BookingStatsGrowthPercentages;
}

export interface BookingStatsResponse {
  success: boolean;
  message: string;
  data: BookingStats;
}