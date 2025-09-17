import React, { useState, useEffect } from 'react';
import { View, Text, ActivityIndicator, Alert, TouchableOpacity, Linking } from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import * as Location from 'expo-location';
import styles from '../styles/styles';

export default function LocationButton({ onGetLocation }) {
  const [isLoading, setIsLoading] = useState(false);
  const [locationPermission, setLocationPermission] = useState(null);

  useEffect(() => {
    checkPermission();
  }, []);

  const checkPermission = async () => {
    const { status } = await Location.getForegroundPermissionsAsync();
    setLocationPermission(status);
  };

  const requestPermission = async () => {
    const { status } = await Location.requestForegroundPermissionsAsync();
    setLocationPermission(status);
    return status;
  };

  const handleGetCurrentLocation = async () => {
    setIsLoading(true);
    try {
      let status = locationPermission;
      
      if (status !== 'granted') {
        status = await requestPermission();
      }

      if (status !== 'granted') {
        Alert.alert(
          'Permissão necessária',
          'Por favor, permita o acesso à localização nas configurações do dispositivo.',
          [
            { text: 'Cancelar', style: 'cancel' },
            { text: 'Abrir Configurações', onPress: () => Linking.openSettings() }
          ]
        );
        return;
      }

      const location = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.BestForNavigation
      });
      
      const address = await Location.reverseGeocodeAsync({
        latitude: location.coords.latitude,
        longitude: location.coords.longitude
      });

      onGetLocation({
        latitude: location.coords.latitude,
        longitude: location.coords.longitude,
        address: address[0]?.street 
          ? `${address[0].street}, ${address[0].city || ''}` 
          : `${location.coords.latitude.toFixed(4)}, ${location.coords.longitude.toFixed(4)}`
      });

    } catch (error) {
      Alert.alert('Erro', 'Não foi possível obter a localização');
      console.error('Erro de localização:', error);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <TouchableOpacity
      style={[
        styles.locationButton,
        locationPermission !== 'granted' && styles.disabledButton
      ]}
      onPress={handleGetCurrentLocation}
      disabled={isLoading}
    >
      {isLoading ? (
        <ActivityIndicator color="#fff" />
      ) : (
        <>
          <MaterialIcons name="my-location" size={20} color="white" />
          <Text style={styles.locationButtonText}>
            {locationPermission === 'granted' 
              ? 'Obter Localização Atual' 
              : 'Permissão necessária'}
          </Text>
        </>
      )}
    </TouchableOpacity>
  );
}