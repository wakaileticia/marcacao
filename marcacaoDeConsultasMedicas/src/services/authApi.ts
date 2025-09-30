import { apiClient, API_ENDPOINTS } from './api';
import { User, LoginCredentials, AuthResponse } from '../types/auth';

interface ApiLoginResponse {
  token: string;
}

interface ApiUser {
  id: number;
  nome: string;
  email: string;
  tipo: 'ADMIN' | 'MEDICO' | 'PACIENTE';
  especialidade?: string;
}

export const authApiService = {
  async signIn(credentials: LoginCredentials): Promise<AuthResponse> {
    try {
      const loginResponse = await apiClient.post<ApiLoginResponse>(
        API_ENDPOINTS.LOGIN,
        {
          email: credentials.email,
          senha: credentials.password,
        }
      );

      await apiClient.setToken(loginResponse.token);

      const userData = await this.getCurrentUser();

      return {
        user: userData,
        token: loginResponse.token,
      };
    } catch (error) {
      console.error('Erro no login:', error);
      throw new Error('Email ou senha inválidos');
    }
  },

  async getCurrentUser(): Promise<User> {
    try {
      const currentUser = await apiClient.get<ApiUser>(API_ENDPOINTS.CURRENT_USER);
      return this.mapApiUserToUser(currentUser);
    } catch (error) {
      console.error('Erro ao buscar usuário atual:', error);
      throw new Error('Erro ao carregar dados do usuário');
    }
  },

  async signOut(): Promise<void> {
    await apiClient.setToken(null);
  },

  mapApiUserToUser(apiUser: ApiUser): User {
    return {
      id: apiUser.id.toString(),
      name: apiUser.nome,
      email: apiUser.email,
      role: apiUser.tipo === 'ADMIN' ? 'admin' : apiUser.tipo === 'MEDICO' ? 'doctor' : 'patient',
      specialty: apiUser.especialidade,
      image: `https://randomuser.me/api/portraits/${apiUser.id % 2 === 0 ? 'men' : 'women'}/${(apiUser.id % 10) + 1}.jpg`,
    };
  }
};
