// Admin Dashboard Types
export interface AdminDashboardKeyMetrics {
  total_bookings: {
    value: number;
    change: number;
    change_type: 'positive' | 'negative' | 'neutral';
  };
  active_photographers: {
    value: number;
    change: number;
    change_type: 'positive' | 'negative' | 'neutral';
  };
  revenue: {
    value: number;
    formatted_value: string;
    change: number;
    change_type: 'positive' | 'negative' | 'neutral';
  };
  platform_rating: {
    value: number;
    change: number;
    change_type: 'positive' | 'negative' | 'neutral';
  };
}

export interface AdminDashboardRevenueTrend {
  date: string;
  revenue: number;
  formatted_revenue: string;
}

export interface AdminDashboardBookingDistribution {
  duration: string;
  count: number;
  percentage: number;
}

export interface AdminDashboardTopPhotographer {
  id: number;
  name: string;
  avatar: string;
  total_sessions: number;
  total_revenue: number;
  average_rating: number;
}

export interface AdminDashboardRecentActivity {
  type: string;
  title: string;
  subtitle: string;
  timestamp: string;
  time_ago: string;
}

export interface AdminDashboardData {
  period: string;
  key_metrics: AdminDashboardKeyMetrics;
  revenue_trend: AdminDashboardRevenueTrend[];
  booking_distribution: AdminDashboardBookingDistribution[];
  top_photographers: AdminDashboardTopPhotographer[];
  recent_activity: AdminDashboardRecentActivity[];
}

export interface AdminDashboardResponse {
  success: boolean;
  message: string;
  data: AdminDashboardData;
}

// Admin Analytics Types
export interface AdminAnalyticsData {
  total_questions: {
    count: number;
    percentage_change: number;
    change_text: string;
  };
  total_users: {
    count: number;
    new_this_month: number;
    change_text: string;
  };
  games_played: {
    count: number;
    today_count: number;
    change_text: string;
  };
  questions_answered: {
    count: number;
    accuracy: number;
    change_text: string;
  };
  questions_by_game_type: {
    multiple_choice: number;
    true_false: number;
  };
  questions_answered_last_30_days: {
    week_1: number;
    week_2: number;
    week_3: number;
    week_4: number;
  };
}

export interface AdminAnalyticsResponse {
  message: string;
  data: AdminAnalyticsData;
}

// Admin Users Types
export interface AdminUser {
  rank: number;
  name: string;
  initials: string;
  avatar_color: string;
  user_title: string;
  total_points: number;
  weekly_points: number;
  weekly_points_display: string;
  total_games: number;
  day_streak: number;
  last_played: string;
  last_game_type: string;
  medal_type: string | null;
}

export interface AdminUsersPagination {
  current_page: number;
  per_page: number;
  total: number;
  last_page: number;
  from: number;
  to: number;
  showing_text: string;
}

export interface AdminUsersData {
  users: AdminUser[];
  pagination: AdminUsersPagination;
}

export interface AdminUsersResponse {
  message: string;
  data: AdminUsersData;
}

export interface AdminUsersQueryParams {
  page?: number;
  per_page?: number;
  search?: string;
  min_points?: number;
  last_played_filter?: 'any' | 'today' | 'this_week' | 'this_month' | 'inactive_7_days' | 'inactive_30_days';
  sort_by?: 'name' | 'total_points' | 'games_played' | 'last_played' | 'weekly_points' | 'day_streak';
  sort_order?: 'asc' | 'desc';
}

// Admin Questions Types
export interface AdminQuestionGameType {
  id: number;
  name: string;
  badge_type: 'multiple_choice' | 'true_false' | 'default';
}

export interface AdminQuestion {
  id: number;
  question_text: string;
  description: string;
  game_type: AdminQuestionGameType;
  question_type: 'multiple_choice' | 'true_false';
  points_value: number;
  has_image: boolean;
  image_url: string | null;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface AdminQuestionsPagination {
  current_page: number;
  per_page: number;
  total: number;
  last_page: number;
  from: number;
  to: number;
  showing_text: string;
}

export interface AdminQuestionsData {
  questions: AdminQuestion[];
  pagination: AdminQuestionsPagination;
}

export interface AdminQuestionsResponse {
  message: string;
  data: AdminQuestionsData;
}

export interface AdminQuestionsQueryParams {
  page?: number;
  per_page?: number;
  search?: string;
  game_type?: 'true_false' | 'multiple_choice';
  sort_by?: 'question_text' | 'game_type' | 'points_value' | 'created_at';
  sort_order?: 'asc' | 'desc';
}

// Admin Question Delete Types
export interface AdminQuestionDeleteData {
  deleted_question_id: number;
}

export interface AdminQuestionDeleteResponse {
  message: string;
  data: AdminQuestionDeleteData;
}

// Admin Question Create Types
export interface AdminQuestionAnswerOption {
  option_letter: string;
  option_text: string;
  display_order: number;
}

export interface AdminQuestionCreateData {
  game_type_id: number;
  question_text: string;
  question_type: 'multiple_choice' | 'true_false';
  points_value: number;
  correct_answer: string;
  explanation?: string;
  image?: File;
  answer_options?: AdminQuestionAnswerOption[];
}

export interface AdminQuestionCreateResponseData {
  question: AdminQuestion;
}

export interface AdminQuestionCreateResponse {
  message: string;
  data: AdminQuestionCreateResponseData;
}

// Admin Question Show Types
export interface AdminQuestionShowData {
  question: AdminQuestion;
}

export interface AdminQuestionShowResponse {
  message: string;
  data: AdminQuestionShowData;
}

// Admin Question Update Types
export interface AdminQuestionUpdateData {
  game_type_id?: number;
  question_text?: string;
  question_type?: 'multiple_choice' | 'true_false';
  points_value?: number;
  correct_answer?: string;
  explanation?: string;
  image?: File;
  answer_options?: AdminQuestionAnswerOption[];
}

export interface AdminQuestionUpdateResponse {
  message: string;
  data: AdminQuestionShowData;
}

// Admin Client Stats Types
export interface AdminClientStats {
  total_clients: number;
  active_clients: number;
  new_clients_this_month: number;
  average_spending: number;
  growth_percentages: {
    total_clients: number;
    active_clients: number;
    new_clients: number;
    average_spending: number;
  };
}

export interface AdminClientStatsResponse {
  success: boolean;
  message: string;
  data: AdminClientStats;
}

// Admin Client List Types
export interface AdminClient {
  id: number;
  first_name: string;
  last_name: string;
  email: string;
  role: "client";
  status: "active" | "inactive" | "blocked";
  login_type: string;
  profile_photo: string | null;
  phone_number: string | null;
  location?: {
    latitude: number;
    longitude: number;
    time_zone: string;
  };
  statistics: {
    total_sessions: number;
    completed_sessions: number;
    total_spent: number;
    average_rating_given: number;
  };
  activity: {
    created_at: string;
    last_seen_at: string | null;
    email_verified_at: string | null;
  };
  is_online: boolean;
  
  // Legacy computed properties for backward compatibility
  name?: string;
  total_bookings?: number;
  total_spent?: number;
  last_activity?: string | null;
  created_at?: string;
}

export interface AdminClientsPagination {
  current_page: number;
  from: number;
  last_page: number;
  per_page: number;
  to: number;
  total: number;
}

export interface AdminClientsList {
  items: AdminClient[];
  pagination: AdminClientsPagination;
}

export interface AdminClientsData {
  clients: AdminClientsList;
}

export interface AdminClientsResponse {
  success: boolean;
  message: string;
  data: AdminClientsData;
}

export interface AdminClientsQueryParams {
  page?: number;
  per_page?: number;
  search?: string;
  status?: 'active' | 'inactive' | 'blocked';
  date_from?: string;
  date_to?: string;
  sort_by?: 'created_at' | 'last_seen_at' | 'first_name' | 'last_name' | 'email' | 'total_bookings' | 'total_spent';
  sort_order?: 'asc' | 'desc';
}

// Admin Client Delete Types
export interface AdminClientDeleteData {
  deleted_client_id: number;
  deleted_sessions_count: number;
  deleted_notifications_count: number;
}

export interface AdminClientDeleteResponse {
  success: boolean;
  message: string;
  data: AdminClientDeleteData;
}

// Admin Photographer Stats Types
export interface AdminPhotographerGrowthPercentages {
  total_photographers: number;
  active_photographers: number;
  pending_approval: number;
  average_rating: number;
}

export interface AdminPhotographerStats {
  total_photographers: number;
  active_photographers: number;
  pending_approval: number;
  avg_rating: number;
  average_rating: number;
  growth_percentages?: AdminPhotographerGrowthPercentages;
}

export interface AdminPhotographerStatsResponse {
  success: boolean;
  message: string;
  data: AdminPhotographerStats;
}

// Admin Photographer List Types
export interface AdminPhotographer {
  id: number;
  name: string;
  email: string;
  phone: string | null;
  experience_years: number;
  total_sessions: number;
  average_rating: number;
  total_earnings: number;
  status: 'active' | 'inactive' | 'pending' | 'suspended';
  profile_photo: string | null;
  portfolio_images: string[];
  bio: string | null;
  specialties: string[];
  created_at: string;
  last_activity: string | null;
  is_verified: boolean;
  business_name: string | null;
  base_price: number;
  availability_status: string;
}

export interface AdminPhotographersPagination {
  total: number;
  per_page: number;
  current_page: number;
  last_page: number;
  from: number;
  to: number;
}

export interface AdminPhotographersData {
  photographers: AdminPhotographer[];
  pagination: AdminPhotographersPagination;
}

export interface AdminPhotographersResponse {
  success: boolean;
  message: string;
  data: AdminPhotographersData;
}

export interface AdminPhotographersQueryParams {
  page?: number;
  per_page?: number;
  search?: string;
  status?: 'active' | 'inactive' | 'pending' | 'suspended';
  experience_min?: number;
  experience_max?: number;
  min_rating?: number;
}