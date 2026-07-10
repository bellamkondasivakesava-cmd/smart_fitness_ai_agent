import axios from 'axios';

const API_BASE_URL = 'http://localhost:8000';

const client = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

export interface PredictPayload {
  model_name: string;
  Desc?: string;
  Type?: string;
  BodyPart?: string;
  Equipment?: string;
  Level?: string;
  Rating: number;
  RatingDesc?: string;
}

export interface PredictResponseData {
  exercise_name: string;
  model_used: string;
  confidence?: number;
  difficulty: string;
  calories_burned: number;
  workout_duration: number;
  recommended_sets: number;
  recommended_repetitions: number;
  rest_time: number;
  primary_muscles: string[];
  description: string;
  safety_tips: string[];
  recommendation_level: string;
}

export interface HistoryRecord {
  id: number;
  timestamp: string;
  model_used: string;
  rating: number;
  predicted_exercise: string;
  confidence?: number;
  calories_burned: number;
  duration_minutes: number;
  difficulty: string;
  desc?: string;
  body_part?: string;
  equipment?: string;
}

export const api = {
  getModels: async () => {
    const response = await client.get<{ models: string[]; feature_columns: string[] }>('/models');
    return response.data;
  },
  
  predictExercise: async (payload: PredictPayload) => {
    const response = await client.post<PredictResponseData>('/predict', payload);
    return response.data;
  },
  
  sendChatMessage: async (message: string) => {
    const response = await client.post<{ response: string }>('/chat', { message });
    return response.data;
  },
  
  getHistory: async (params?: { search?: string; model_name?: string; difficulty?: string }) => {
    const response = await client.get<HistoryRecord[]>('/history', { params });
    return response.data;
  },
  
  clearHistory: async () => {
    const response = await client.delete<{ message: string }>('/history');
    return response.data;
  },
};
