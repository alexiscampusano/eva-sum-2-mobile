// User Types
export interface User {
  id: string;
  username: string;
  password: string; // En producción, esto debería estar hasheado
  createdAt: string;
}

export interface AuthUser {
  id: string;
  username: string;
}

// Task Types
export interface Location {
  latitude: number;
  longitude: number;
  timestamp: number;
}

export interface Task {
  id: string;
  userId: string;
  title: string;
  imageUri: string;
  location: Location;
  completed: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface CreateTaskInput {
  title: string;
  imageUri: string;
  location: Location;
}

// Storage Keys
export enum StorageKeys {
  USERS = '@todo_app_users',
  TASKS = '@todo_app_tasks',
  CURRENT_USER = '@todo_app_current_user',
}

// Service Response Types
export interface ServiceResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
}
