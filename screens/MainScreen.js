import React, { useState, useEffect, useRef } from 'react';
import { View, FlatList, Modal, Text, TouchableOpacity } from 'react-native';
import { loadCards } from '../services/storage';
import Header from '../components/Header';
import CardItem from '../components/CardItem';
import AddButton from '../components/AddButton';
import AddLocationModal from './AddLocationModal';
import ChartsScreen from './ChartsScreen';
import FallDetection from '../components/FallDetection';
import GyroNavigation from '../components/GyroNavigation';
import styles from '../styles/styles';

export default function MainScreen() {
  const [cards, setCards] = useState([]);
  const [modalVisible, setModalVisible] = useState(false);
  const [chartsModalVisible, setChartsModalVisible] = useState(false);
  const flatListRef = useRef(null);

  useEffect(() => {
    const loadData = async () => {
      const loadedCards = await loadCards();
      setCards(loadedCards);
    };
    loadData();
  }, []);

  const handleSave = async (newCard) => {
    const updatedCards = [...cards, newCard];
    setCards(updatedCards);
  };

  return (
    <View style={styles.container}>
      <Header />
      <FallDetection />
      <GyroNavigation flatListRef={flatListRef} />
      <TouchableOpacity
        style={[styles.locationButton, { marginHorizontal: 16 }]}
        onPress={() => setChartsModalVisible(true)}
      >
        <Text style={styles.locationButtonText}>Ver Estatísticas</Text>
      </TouchableOpacity>
      <FlatList
        ref={flatListRef}
        data={cards}
        renderItem={({ item }) => <CardItem item={item} />}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.listContent}
        ListEmptyComponent={
          <Text style={styles.emptyText}>Nenhum local cadastrado ainda</Text>
        }
      />
      <AddButton onPress={() => setModalVisible(true)} />
      <Modal
        visible={modalVisible}
        animationType="slide"
        transparent={false}
        onRequestClose={() => setModalVisible(false)}
      >
        <AddLocationModal 
          onClose={() => setModalVisible(false)}
          onSave={handleSave}
        />
      </Modal>
      <Modal
        visible={chartsModalVisible}
        animationType="slide"
        transparent={false}
        onRequestClose={() => setChartsModalVisible(false)}
      >
        <ChartsScreen onBack={() => setChartsModalVisible(false)} />
      </Modal>
    </View>
  );
}