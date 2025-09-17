import React, { useState, useEffect, useRef } from 'react';
import { Alert, Text, View } from 'react-native';
import { Accelerometer, Gyroscope } from 'expo-sensors';
import styles from '../styles/styles';

export default function FallDetection() {
  const [isMonitoring, setIsMonitoring] = useState(false);
  const [fallDetected, setFallDetected] = useState(false);

  const lastAccelerationRef = useRef(null);
  const fallTimeoutRef = useRef(null);
  const followUpAccelListenerRef = useRef(null);

  // Thresholds
  const ACCELERATION_THRESHOLD = 2 * 9.81;      // 2g in m/s²
  const LOW_ACCELERATION_THRESHOLD = 0.5 * 9.81; // 0.5g in m/s²
  const GYRO_THRESHOLD = 2;                     // 2 rad/s
  const TIME_WINDOW = 1000;                     // 1 second

  useEffect(() => {
    let subscriptionAccel = null;
    let subscriptionGyro = null;

    const startMonitoring = async () => {
      const accelerometerAvailable = await Accelerometer.isAvailableAsync();
      const gyroscopeAvailable = await Gyroscope.isAvailableAsync();

      if (!accelerometerAvailable || !gyroscopeAvailable) {
        Alert.alert('Erro', 'Sensores necessários não estão disponíveis neste dispositivo.');
        return;
      }

      setIsMonitoring(true);

      Accelerometer.setUpdateInterval(100);
      Gyroscope.setUpdateInterval(100);

      subscriptionAccel = Accelerometer.addListener(({ x, y, z }) => {
        const magnitude = Math.sqrt(x * x + y * y + z * z) * 9.81; // Convert to m/s²
        lastAccelerationRef.current = {
          x,
          y,
          z,
          magnitude,
          timestamp: Date.now()
        };
      });

      subscriptionGyro = Gyroscope.addListener(({ x, y, z }) => {
        const angularVelocity = Math.sqrt(x * x + y * y + z * z);
        const lastAccel = lastAccelerationRef.current;

        if (lastAccel && !fallDetected) {
          const { magnitude, timestamp } = lastAccel;
          const timeDiff = Date.now() - timestamp;

          if (
            magnitude > ACCELERATION_THRESHOLD &&
            angularVelocity > GYRO_THRESHOLD &&
            timeDiff < TIME_WINDOW
          ) {
            // Cancel previous timeout/listener if still active
            if (fallTimeoutRef.current) clearTimeout(fallTimeoutRef.current);
            if (followUpAccelListenerRef.current) {
              followUpAccelListenerRef.current.remove();
              followUpAccelListenerRef.current = null;
            }

            fallTimeoutRef.current = setTimeout(() => {
              followUpAccelListenerRef.current = Accelerometer.addListener(({ x, y, z }) => {
                const newMagnitude = Math.sqrt(x * x + y * y + z * z) * 9.81;

                if (newMagnitude < LOW_ACCELERATION_THRESHOLD && !fallDetected) {
                  setFallDetected(true);
                  Alert.alert(
                    'Queda Detectada!',
                    'Uma possível queda foi detectada. Verifique se está tudo bem.',
                    [{ text: 'OK', onPress: () => setFallDetected(false) }]
                  );
                }
              });
            }, TIME_WINDOW / 2);
          }
        }
      });
    };

    startMonitoring();

    return () => {
      if (subscriptionAccel) subscriptionAccel.remove();
      if (subscriptionGyro) subscriptionGyro.remove();
      if (fallTimeoutRef.current) clearTimeout(fallTimeoutRef.current);
      if (followUpAccelListenerRef.current) followUpAccelListenerRef.current.remove();
      setIsMonitoring(false);
    };
  }, [fallDetected, ACCELERATION_THRESHOLD, LOW_ACCELERATION_THRESHOLD]);

  return (
    <View style={styles.fallDetectionContainer}>
      <Text style={styles.fallDetectionText}>
        {isMonitoring ? 'Monitorando quedas...' : 'Iniciando monitoramento de quedas...'}
      </Text>
    </View>
  );
}