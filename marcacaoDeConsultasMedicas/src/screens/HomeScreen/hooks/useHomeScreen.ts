import { useState, useCallback } from 'react';
import { useFocusEffect } from '@react-navigation/native';
import { Appointment } from '../../../types/appointments';
import { User } from '../../../types/auth';
import { authApiService } from '../../../services/authApi';
import { apiClient, API_ENDPOINTS } from '../../../services/api';

export const useHomeScreen = () => {
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [refreshing, setRefreshing] = useState(false);
  const [doctors, setDoctors] = useState<User[]>([]);

  const loadAppointments = async () => {
    try {
      // 🔑 Chamada real ao backend
      const appts = await apiClient.get<Appointment[]>(API_ENDPOINTS.APPOINTMENTS);
      setAppointments(appts);
      console.log(`${appts.length} consultas carregadas no HomeScreen`);
    } catch (error) {
      console.error('Erro ao carregar consultas do backend:', error);
    }
  };

  const loadDoctors = async () => {
    try {
      const doctorsData = await authApiService.getAllDoctors();
      setDoctors(doctorsData);
      console.log(`${doctorsData.length} médicos carregados no HomeScreen`);
    } catch (error) {
      console.error('Erro ao carregar médicos no HomeScreen:', error);
    }
  };

  const getDoctorInfo = useCallback(
    (doctorId: string): User | undefined => {
      return doctors.find((doctor) => doctor.id === doctorId);
    },
    [doctors]
  );

  const onRefresh = async () => {
    setRefreshing(true);
    await Promise.all([loadAppointments(), loadDoctors()]);
    setRefreshing(false);
  };

  useFocusEffect(
    useCallback(() => {
      loadAppointments();
      loadDoctors();
    }, [])
  );

  return {
    appointments,
    doctors,
    refreshing,
    onRefresh,
    getDoctorInfo,
    loadAppointments,
    loadDoctors,
  };
};
