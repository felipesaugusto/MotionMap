import * as Location from 'expo-location';
import { Alert } from 'react-native';
import { requestLocationPermission } from './permissions';

export const getLocation = async () => {
  const hasPermission = await requestLocationPermission();
  if (!hasPermission) return null;

  try {
    let location = await Location.getCurrentPositionAsync({
      accuracy: Location.Accuracy.BestForNavigation,
      timeout: 15000
    });
    
    const { latitude, longitude } = location.coords;
    
    let address = await Location.reverseGeocodeAsync({ latitude, longitude });
    let readableAddress = address[0]?.street 
      ? `${address[0].street}, ${address[0].city || ''}` 
      : `${latitude.toFixed(4)}, ${longitude.toFixed(4)}`;
    
    return { latitude, longitude, address: readableAddress };
  } catch (error) {
    console.error('Erro ao obter localização:', error);
    Alert.alert('Erro', 'Não foi possível obter sua localização.');
    return null;
  }
};