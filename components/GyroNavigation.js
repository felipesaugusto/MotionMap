import React, { useState, useEffect, useRef } from 'react';
import { Text, View, TouchableOpacity } from 'react-native';
import { Gyroscope } from 'expo-sensors';
import styles from '../styles/styles';

export default function GyroNavigation({ flatListRef }) {
  const [isNavigating, setIsNavigating] = useState(false);
  const [error, setError] = useState(null);
  const lastScrollTime = useRef(0);
  const DEBUG = true; // Enable debug logging

  // Gyroscope threshold for navigation
  const GYRO_NAV_THRESHOLD = 0.5; // rad/s for y-axis rotation
  const SCROLL_STEP = 100; // Pixels to scroll per tilt
  const SCROLL_COOLDOWN = 200; // ms cooldown between scrolls

  useEffect(() => {
    let subscriptionGyro = null;

    const startNavigation = async () => {
      try {
        const gyroscopeAvailable = await Gyroscope.isAvailableAsync();
        if (!gyroscopeAvailable) {
          const errorMsg = 'Giroscópio não disponível para navegação.';
          setError(errorMsg);
          if (DEBUG) console.log(errorMsg);
          return;
        }

        setIsNavigating(true);
        setError(null);

        Gyroscope.setUpdateInterval(100);

        subscriptionGyro = Gyroscope.addListener(({ y }) => {
          try {
            if (!flatListRef.current) return;
            const currentTime = Date.now();
            if (currentTime - lastScrollTime.current < SCROLL_COOLDOWN) return;

            if (DEBUG) console.log(`Gyro Y: ${y.toFixed(2)} rad/s`);

            if (y > GYRO_NAV_THRESHOLD) {
              // Tilt left: scroll up
              flatListRef.current.scrollToOffset({
                offset: flatListRef.current._listRef._scrollRef._offset - SCROLL_STEP,
                animated: true,
              });
              lastScrollTime.current = currentTime;
              if (DEBUG) console.log('Scrolling up');
            } else if (y < -GYRO_NAV_THRESHOLD) {
              // Tilt right: scroll down
              flatListRef.current.scrollToOffset({
                offset: flatListRef.current._listRef._scrollRef._offset + SCROLL_STEP,
                animated: true,
              });
              lastScrollTime.current = currentTime;
              if (DEBUG) console.log('Scrolling down');
            }
          } catch (err) {
            if (DEBUG) console.error('Erro na navegação por giroscópio:', err);
          }
        });
      } catch (error) {
        const errorMsg = 'Falha ao iniciar navegação por giroscópio.';
        setError(errorMsg);
        if (DEBUG) console.error(errorMsg, error);
      }
    };

    if (isNavigating) {
      startNavigation();
    }

    return () => {
      if (subscriptionGyro) subscriptionGyro.remove();
      setIsNavigating(false);
      if (DEBUG) console.log('Navegação por giroscópio encerrada.');
    };
  }, [isNavigating, flatListRef, DEBUG]);

  const toggleNavigation = () => {
    setIsNavigating(!isNavigating);
    setError(null);
    if (DEBUG) console.log(isNavigating ? 'Navegação pausada.' : 'Navegação iniciada.');
  };

  return (
    <View style={styles.gyroNavigationContainer}>
      <Text style={styles.gyroNavigationText}>
        {error
          ? `Erro: ${error}`
          : isNavigating
          ? 'Navegação por giroscópio ativa (incline para navegar)'
          : 'Navegação por giroscópio pausada'}
      </Text>
      <TouchableOpacity
        style={[styles.locationButton, !isNavigating && styles.disabledButton]}
        onPress={toggleNavigation}
      >
        <Text style={styles.locationButtonText}>
          {isNavigating ? 'Pausar Navegação' : 'Iniciar Navegação'}
        </Text>
      </TouchableOpacity>
    </View>
  );
}