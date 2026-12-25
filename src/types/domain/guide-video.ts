// Guide Video Types based on API documentation

export interface GuideVideo {
  id: number;
  title: string;
  description: string | null;
  video_url: string;
  duration: number;
  formatted_duration: string;
  sort_order: number;
  created_at: string;
  updated_at: string;
}

export interface GuideVideoCreateData {
  title: string;
  description?: string;
  video: File;
  sort_order?: number;
}

export interface GuideVideoUpdateData {
  title?: string;
  description?: string;
  video?: File;
  sort_order?: number;
}

export interface GuideVideosResponse {
  success: boolean;
  message: string;
  data: GuideVideo[];
}

export interface GuideVideoResponse {
  success: boolean;
  message: string;
  data: GuideVideo;
}

export interface GuideVideoDeleteResponse {
  success: boolean;
  message: string;
  data: {
    deleted_video: string;
  };
}

export interface GuideVideoUploadProgress {
  loaded: number;
  total: number;
  percentage: number;
}
