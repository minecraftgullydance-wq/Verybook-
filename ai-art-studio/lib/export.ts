import * as MediaLibrary from 'expo-media-library';
import * as Print from 'expo-print';
import * as Sharing from 'expo-sharing';
import { Alert, Platform } from 'react-native';
import type { WorkImage } from './images';
import type { PrintFormat } from './presets';

export async function saveToPhotos(img: WorkImage): Promise<boolean> {
  if (Platform.OS === 'web') {
    const a = document.createElement('a');
    a.href = img.uri;
    a.download = `atelier-${Date.now()}.png`;
    a.click();
    return true;
  }
  const perm = await MediaLibrary.requestPermissionsAsync(true);
  if (!perm.granted) {
    Alert.alert('Permesso negato', 'Consenti l\'accesso alle foto per salvare le immagini.');
    return false;
  }
  await MediaLibrary.Asset.create(img.uri);
  return true;
}

export async function shareImage(img: WorkImage) {
  if (!(await Sharing.isAvailableAsync())) {
    Alert.alert('Condivisione non disponibile su questo dispositivo');
    return;
  }
  await Sharing.shareAsync(img.uri, { mimeType: img.mimeType, dialogTitle: 'Condividi la tua opera' });
}

/** Stampa l'immagine a pagina piena nel formato scelto (o crea un PDF da inviare in tipografia). */
export async function printImage(img: WorkImage, format: PrintFormat, asPdf = false) {
  const landscape = img.width > img.height;
  const [w, h] = landscape ? [format.cm[1], format.cm[0]] : format.cm;
  const html = `<!doctype html><html><head><meta charset="utf-8"><style>
    @page { size: ${w}cm ${h}cm; margin: 0; }
    html,body { margin:0; padding:0; width:${w}cm; height:${h}cm; }
    img { width:100%; height:100%; object-fit:cover; display:block; }
  </style></head><body><img src="data:${img.mimeType};base64,${img.data}"/></body></html>`;
  // 72 punti per pollice = unità usata da expo-print per width/height
  const pt = (cm: number) => Math.round((cm / 2.54) * 72);
  if (asPdf) {
    const { uri } = await Print.printToFileAsync({ html, width: pt(w), height: pt(h) });
    await Sharing.shareAsync(uri, { mimeType: 'application/pdf', dialogTitle: 'PDF per la stampa' });
  } else {
    await Print.printAsync({ html, width: pt(w), height: pt(h) });
  }
}
