import AsyncStorage from '@react-native-async-storage/async-storage';
import { format, addDays } from 'date-fns';

const generateWeatherData = (latitude, longitude, days = 7) => {
  const weatherData = [];
  const today = new Date();
  
  for (let i = 0; i < days; i++) {
    const date = addDays(today, i);
    const temperature = Math.floor(Math.random() * (30 - 15 + 1)) + 15; // Random temp between 15°C and 30°C
    const precipitation = Math.floor(Math.random() * 100); // Random precipitation probability (0-100%)
    const condition = ['Sunny', 'Cloudy', 'Rainy', 'Partly Cloudy'][Math.floor(Math.random() * 4)];
    
    weatherData.push({
      date: format(date, 'yyyy-MM-dd'),
      day: format(date, 'EEE'),
      temperature,
      precipitation,
      condition,
      latitude,
      longitude,
    });
  }
  
  return weatherData;
};

export const getWeatherForecast = async (latitude, longitude) => {
  try {
    const key = `weather_${latitude}_${longitude}`;
    const storedWeather = await AsyncStorage.getItem(key);
    
    if (storedWeather) {
      return JSON.parse(storedWeather);
    }
    
    const weatherData = generateWeatherData(latitude, longitude);
    await AsyncStorage.setItem(key, JSON.stringify(weatherData));
    return weatherData;
  } catch (error) {
    console.error('Error fetching/storing weather data:', error);
    return generateWeatherData(latitude, longitude); // Fallback to generated data
  }
};

export const clearWeatherData = async () => {
  try {
    const keys = await AsyncStorage.getAllKeys();
    const weatherKeys = keys.filter((key) => key.startsWith('weather_'));
    await AsyncStorage.multiRemove(weatherKeys);
  } catch (error) {
    console.error('Error clearing weather data:', error);
  }
};