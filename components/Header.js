import React from 'react';
import { View, Text } from 'react-native';
import styles from '../styles/styles';

export default function Header() {
  return (
    <View style={styles.header}>
      <Text style={styles.headerTitle}>Meus Locais</Text>
      <Text style={styles.headerSubtitle}>Localização ativada</Text>
    </View>
  );
}