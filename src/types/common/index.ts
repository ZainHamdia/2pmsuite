// Common utility types
export type ID = string | number;

export interface BaseEntity {
  id: ID;
  createdAt: string;
  updatedAt: string;
}

// Pagination types
export interface PaginationParams {
  page?: number;
  limit?: number;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
}

export interface PaginatedResponse<T> {
  data: T[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

// Filter and search types
export interface FilterParams {
  search?: string;
  filters?: Record<string, any>;
}

// File upload types
export interface FileUpload {
  id: ID;
  filename: string;
  originalName: string;
  mimetype: string;
  size: number;
  url: string;
}

// Status types
export type Status = 'active' | 'inactive' | 'pending' | 'approved' | 'rejected';

// Generic response types
export interface SuccessResponse<T = any> {
  success: true;
  data: T;
  message?: string;
}

export interface ErrorResponse {
  success: false;
  message: string;
  errors?: string[];
} 