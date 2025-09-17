import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  Button,
  Image,
  Alert
} from 'react-native';
import { format } from 'date-fns';
import { MaterialIcons } from '@expo/vector-icons';
import LocationButton from '../components/LocationButton';
import { openCamera } from '../components/CameraModal';
import styles from '../styles/styles';
import AsyncStorage from '@react-native-async-storage/async-storage';

export default function AddLocationModal({ onClose, onSave }) {
  const [newCard, setNewCard] = useState({
    local: '',
    date: format(new Date(), 'yyyy-MM-dd'),
    photo: null,
    latitude: null,
    longitude: null,
    address: ''
  });

  const [isLoadingLocation, setIsLoadingLocation] = useState(false);

  const saveCard = async () => {
    if (!newCard.local || !newCard.photo) {
      Alert.alert('Atenção', 'Preencha todos os campos e tire uma foto!');
      return;
    }

    const cardToSave = {
      ...newCard,
      id: Date.now().toString()
    };

    try {
      const existing = await AsyncStorage.getItem('cards');
      const existingCards = existing ? JSON.parse(existing) : [];
      const updatedCards = [...existingCards, cardToSave];
      await AsyncStorage.setItem('cards', JSON.stringify(updatedCards));
      onSave(cardToSave);
      setNewCard({
        local: '',
        date: format(new Date(), 'yyyy-MM-dd'),
        photo: null,
        latitude: null,
        longitude: null,
        address: ''
      });
      onClose();
    } catch (error) {
      Alert.alert('Erro', 'Não foi possível salvar os dados.');
      console.error(error);
    }
  };

  return (
    <View style={styles.modalContainer}>
      <Text style={styles.modalTitle}>Adicionar um Local</Text>

      <TextInput
        placeholder="Nome do local*"
        value={newCard.local}
        onChangeText={(text) => setNewCard({ ...newCard, local: text })}
        style={styles.input}
      />

      <TextInput
        placeholder="Data*"
        value={newCard.date}
        onChangeText={(text) => setNewCard({ ...newCard, date: text })}
        style={styles.input}
      />

      <LocationButton
        onGetLocation={(locationData) => setNewCard({ ...newCard, ...locationData })}
        setIsLoading={setIsLoadingLocation}
      />

      {newCard.address && (
        <View style={styles.locationInfo}>
          <MaterialIcons name="location-on" size={16} color="#6200ee" />
          <Text style={styles.locationText}>
            {newCard.address}
            {newCard.latitude && newCard.longitude && (
              <Text style={styles.coordsText}>
                {'\n'}Coordenadas: {newCard.latitude.toFixed(4)}, {newCard.longitude.toFixed(4)}
              </Text>
            )}
          </Text>
        </View>
      )}

      {newCard.photo ? (
        <Image source={{ uri: newCard.photo }} style={styles.photoPreview} />
      ) : (
        <View style={styles.photoPlaceholder}>
          <Text>Nenhuma foto tirada</Text>
        </View>
      )}

      <View style={styles.buttonRow}>
        <Button
          title={newCard.photo ? "Tirar outra foto" : "Tirar foto"}
          onPress={async () => {
            const photoUri = await openCamera();
            if (photoUri) {
              setNewCard({ ...newCard, photo: photoUri });
            }
          }}
        />
        <Button
          title="Cancelar"
          onPress={onClose}
          color="red"
        />
        <Button
          title="Salvar"
          onPress={saveCard}
          disabled={!newCard.local || !newCard.photo}
        />
      </View>
    </View>
  );
}
