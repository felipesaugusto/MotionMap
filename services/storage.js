import AsyncStorage from '@react-native-async-storage/async-storage';

export const saveCards = async (cards) => {
  try {
    await AsyncStorage.setItem('cards', JSON.stringify(cards));
  } catch (error) {
    console.error('Erro ao salvar cards:', error);
    throw error;
  }
};

export const loadCards = async () => {
  try {
    const savedCards = await AsyncStorage.getItem('cards');
    return savedCards ? JSON.parse(savedCards) : [];
  } catch (error) {
    console.error('Erro ao carregar cards:', error);
    return [];
  }
};