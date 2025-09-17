import React, { useState, useEffect } from 'react';
import { View, Text, ScrollView, TouchableOpacity } from 'react-native';
import { VictoryArea, VictoryChart, VictoryLine, VictoryScatter, VictoryPie, VictoryBar, VictoryTheme } from 'victory-native';
import { loadCards } from '../services/storage';
import { getWeatherForecast } from '../services/weather';
import { format } from 'date-fns';
import styles from '../styles/styles';

const ChartsScreen = ({ onBack }) => {
  const [cards, setCards] = useState([]);
  const [weatherData, setWeatherData] = useState([]);

  useEffect(() => {
    const loadData = async () => {
      const loadedCards = await loadCards();
      setCards(loadedCards);

      const weatherPromises = loadedCards.map(async (card) => {
        if (card.latitude && card.longitude) {
          return await getWeatherForecast(card.latitude, card.longitude);
        }
        return [];
      });
      const allWeatherData = (await Promise.all(weatherPromises)).flat();
      setWeatherData(allWeatherData);
    };
    loadData();
  }, []);

  const getLocationFrequency = () => {
    const frequency = cards.reduce((acc, card) => {
      const location = card.local || 'Unknown';
      acc[location] = (acc[location] || 0) + 1;
      return acc;
    }, {});
    return Object.entries(frequency).map(([x, y]) => ({ x, y }));
  };

  const getDateFrequency = () => {
    const frequency = cards.reduce((acc, card) => {
      const date = card.date ? format(new Date(card.date.split('/').reverse().join('-')), 'EEE') : 'Unknown';
      acc[date] = (acc[date] || 0) + 1;
      return acc;
    }, {});
    return Object.entries(frequency).map(([x, y]) => ({ x, y }));
  };

  const locationData = getLocationFrequency();
  const dateData = getDateFrequency();

  const LineChart = () => (
    <View style={{ marginTop: 16, alignItems: 'center' }}>
      <Text style={{ textAlign: 'center', fontSize: 18, color: '#6200ee' }}>
        Visitas por Dia
      </Text>
      <VictoryChart theme={VictoryTheme.material} height={250} width={350}>
        <VictoryArea
          style={{ data: { fill: 'rgba(98, 0, 238, 0.2)' } }}
          data={dateData}
          animate={{ duration: 2000, onLoad: { duration: 1000 } }}
        />
        <VictoryLine
          data={dateData}
          style={{ data: { stroke: '#6200ee', strokeWidth: 2 } }}
        />
        <VictoryScatter
          data={dateData}
          size={4}
          style={{ data: { fill: '#6200ee' } }}
        />
      </VictoryChart>
    </View>
  );

  const PieChart = () => (
    <View style={{ marginTop: 16, alignItems: 'center', width: 320 }}>
      <Text style={{ textAlign: 'center', fontSize: 18, color: '#6200ee' }}>
        Distribuição por Local
      </Text>
      <View style={{ paddingLeft: 20, paddingRight: 20 }}>
        <VictoryPie
          colorScale={['#6200ee', '#03dac6', '#ff0266', '#3700b3', '#ff9100']}
          data={locationData}
          animate={{ duration: 1000 }}
        />
      </View>
    </View>
  );

  const BarChart = () => (
    <View style={{ marginTop: 16, alignItems: 'center' }}>
      <Text style={{ textAlign: 'center', fontSize: 18, color: '#6200ee' }}>
        Visitas por Local
      </Text>
      <VictoryChart
        theme={VictoryTheme.material}
        height={250}
        width={350}
        domainPadding={15}
      >
        <VictoryBar
          style={{ data: { fill: '#6200ee' } }}
          data={locationData}
          animate={{ duration: 1000 }}
        />
      </VictoryChart>
    </View>
  );

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Estatísticas de Locais e Clima</Text>
        <TouchableOpacity
          style={[styles.locationButton, { marginTop: 10 }]}
          onPress={onBack}
        >
          <Text style={styles.locationButtonText}>Voltar</Text>
        </TouchableOpacity>
      </View>
      <ScrollView contentContainerStyle={styles.listContent}>
        {cards.length > 0 ? (
          <>
            <LineChart />
            <PieChart />
            <BarChart />
          </>
        ) : (
          <Text style={styles.emptyText}>Nenhum dado disponível para exibir gráficos</Text>
        )}
      </ScrollView>
    </View>
  );
};

export default ChartsScreen;
