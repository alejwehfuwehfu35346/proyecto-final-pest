import AsyncStorage from '@react-native-async-storage/async-storage';
import { useEffect, useState } from 'react';

const RATINGS_STORAGE_KEY = 'appointment_ratings';

export const useRatings = () => {
  const [ratings, setRatings] = useState<{[key: number]: number}>({});
  const [loading, setLoading] = useState(true);


  const loadRatings = async () => {
    try {
      const storedRatings = await AsyncStorage.getItem(RATINGS_STORAGE_KEY);
      if (storedRatings) {
        setRatings(JSON.parse(storedRatings));
      }
    } catch (error) {
      console.log('Error cargando calificaciones:', error);
    } finally {
      setLoading(false);
    }
  };


  const saveRating = async (appointmentId: number, rating: number) => {
    try {
      const newRatings = {
        ...ratings,
        [appointmentId]: rating
      };
      setRatings(newRatings);
      await AsyncStorage.setItem(RATINGS_STORAGE_KEY, JSON.stringify(newRatings));
      return true;
    } catch (error) {
      console.log('Error guardando calificación:', error);
      return false;
    }
  };


  const getRating = (appointmentId: number) => {
    return ratings[appointmentId] || 0;
  };


  useEffect(() => {
    loadRatings();
  }, []);

  return {
    ratings,
    loading,
    saveRating,
    getRating,
    loadRatings
  };
};