import AsyncStorage from "@react-native-async-storage/async-storage";

export const API_BASE_URL = "http://localhost:8080";

export const API_ENDPOINTS = {
  LOGIN: "/api/auth/login",
  CURRENT_USER: "/api/auth/me",
} as const;

export class ApiClient {
  private baseURL: string;
  private token: string | null = null;

  constructor(baseURL: string = API_BASE_URL) {
    this.baseURL = baseURL;
  }

  async setToken(token: string | null) {
    this.token = token;
    if (token) {
      await AsyncStorage.setItem("TOKEN", token);
    } else {
      await AsyncStorage.removeItem("TOKEN");
    }
  }

  async loadToken() {
    const savedToken = await AsyncStorage.getItem("TOKEN");
    this.token = savedToken;
  }

  private getHeaders(): HeadersInit {
    const headers: HeadersInit = {
      Accept: "application/json",
      "Content-Type": "application/json",
    };

    if (this.token) {
      headers.Authorization = `Bearer ${this.token}`;
    }

    return headers;
  }

  async get<T>(endpoint: string): Promise<T> {
    const response = await fetch(`${this.baseURL}${endpoint}`, {
      method: "GET",
      headers: this.getHeaders(),
    });

    if (!response.ok) {
      throw new Error(`Erro ${response.status}: ${await response.text()}`);
    }
    return response.json();
  }

  async post<T>(endpoint: string, data?: any): Promise<T> {
    const response = await fetch(`${this.baseURL}${endpoint}`, {
      method: "POST",
      headers: this.getHeaders(),
      body: data ? JSON.stringify(data) : undefined,
    });

    if (!response.ok) {
      throw new Error(`Erro ${response.status}: ${await response.text()}`);
    }
    return response.json();
  }
}

export const apiClient = new ApiClient();
