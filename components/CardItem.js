import React from 'react';
import { 
  View, 
  Text, 
  TouchableOpacity, 
  Image, 
  Alert,
  Linking 
} from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import styles from '../styles/styles';

export default function CardItem({ item }) {
  const openMap = (latitude, longitude) => {
    if (!latitude || !longitude) {
      Alert.alert('Atenção', 'Localização não disponível para este card.');
      return;
    }
    
    const url = `https://www.google.com/maps/search/?api=1&query=${latitude},${longitude}`;
    Linking.openURL(url).catch(() => {
      Alert.alert('Erro', 'Não foi possível abrir o mapa.');
    });
  };

  return (
    <View style={styles.card}>
      <Text style={styles.cardTitle}>{item.local}</Text>
      <Text style={styles.cardDate}>{item.date}</Text>
      
      {item.address && (
        <TouchableOpacity 
          onPress={() => openMap(item.latitude, item.longitude)}
          style={styles.locationContainer}
        >
          <MaterialIcons name="location-on" size={16} color="#6200ee" />
          <Text style={styles.cardLocation}>{item.address}</Text>
        </TouchableOpacity>
      )}
      
      {item.photo && (
        <Image source={{ uri: item.photo }} style={styles.cardImage} />
      )}
      
      {item.latitude && item.longitude && (
        <Text style={styles.cardCoords}>
          Coordenadas: {item.latitude.toFixed(4)}, {item.longitude.toFixed(4)}
        </Text>
      )}
    </View>
  );
}