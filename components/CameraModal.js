import * as ImagePicker from 'expo-image-picker';
import * as MediaLibrary from 'expo-media-library';
import { Alert } from 'react-native';

export const requestPermissions = async () => {
  const mediaLibraryStatus = await MediaLibrary.requestPermissionsAsync();
  const cameraStatus = await ImagePicker.requestCameraPermissionsAsync();
  return {
    mediaLibrary: mediaLibraryStatus.status,
    camera: cameraStatus.status
  };
};

export const openCamera = async () => {
  const permissions = await requestPermissions();
  
  if (permissions.camera !== 'granted') {
    Alert.alert('Permissão negada', 'Permissão para acessar a câmera foi negada.');
    return null;
  }

  const result = await ImagePicker.launchCameraAsync({
    allowsEditing: true,
    aspect: [4, 3],
    quality: 1,
  });

  if (!result.canceled) {
    const photoUri = result.assets[0].uri;
    await MediaLibrary.saveToLibraryAsync(photoUri);
    return photoUri;
  }

  return null;
};