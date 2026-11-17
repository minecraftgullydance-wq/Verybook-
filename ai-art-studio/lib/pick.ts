import * as ImagePicker from 'expo-image-picker';
import { Alert } from 'react-native';
import type { WorkImage } from './images';

/** Apre la galleria o la fotocamera e restituisce l'immagine pronta per l'AI. */
export async function pickImage(source: 'library' | 'camera'): Promise<WorkImage | null> {
  if (source === 'camera') {
    const perm = await ImagePicker.requestCameraPermissionsAsync();
    if (!perm.granted) {
      Alert.alert('Fotocamera', 'Serve il permesso della fotocamera per scattare una foto.');
      return null;
    }
  }
  const opts: ImagePicker.ImagePickerOptions = { mediaTypes: ['images'], base64: true, quality: 0.95, exif: false };
  const res = source === 'camera' ? await ImagePicker.launchCameraAsync(opts) : await ImagePicker.launchImageLibraryAsync(opts);
  if (res.canceled || !res.assets?.[0]) return null;
  const a = res.assets[0];
  if (!a.base64) {
    Alert.alert('Errore', 'Impossibile leggere l\'immagine selezionata.');
    return null;
  }
  // Il picker con base64 restituisce JPEG (o PNG se l'originale lo è).
  const mimeType = a.mimeType && a.mimeType.startsWith('image/') && !/hei[cf]/i.test(a.mimeType) ? a.mimeType : 'image/jpeg';
  return { uri: a.uri, data: a.base64, mimeType, width: a.width, height: a.height };
}
