import { Camera } from '@capacitor/camera';
import { Directory, Filesystem } from '@capacitor/filesystem';

import { errorInfo } from '../utils/errors';

export type PhotoFailure = 'denied' | 'cancelled' | 'error';
export type PhotoResult = { ok: true; path: string } | { ok: false; reason: PhotoFailure };
export type PhotoSource = 'camera' | 'gallery';

const PHOTO_DIR = 'photos';
const CANCEL_CODES = ['OS-PLUG-CAMR-0006', 'OS-PLUG-CAMR-0020'];
const DENIED_CODES = ['OS-PLUG-CAMR-0003', 'OS-PLUG-CAMR-0005'];

/** Zamienia błąd aparatu (kody OS-PLUG-CAMR-* z README pluginu) na powód dla UI. */
export function classifyPhotoError(error: unknown): PhotoFailure {
  const { code, message } = errorInfo(error);
  if (CANCEL_CODES.includes(code) || /cancel/i.test(message)) return 'cancelled';
  if (DENIED_CODES.includes(code) || /denied|permission/i.test(message)) return 'denied';
  return 'error';
}

function blobToBase64(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(reader.error);
    // Wynik to "data:image/jpeg;base64,...." — Filesystem potrzebuje samego base64.
    reader.onload = () => resolve(String(reader.result).split(',')[1] ?? '');
    reader.readAsDataURL(blob);
  });
}

/** Robi zdjęcie lub wybiera je z galerii i kopiuje do prywatnego katalogu aplikacji. Nigdy nie rzuca. */
export async function takePhoto(source: PhotoSource): Promise<PhotoResult> {
  try {
    const media =
      source === 'camera'
        ? await Camera.takePhoto({
            quality: 70,
            targetWidth: 1600,
            targetHeight: 1600,
            correctOrientation: true,
            webUseInput: true,
          })
        : (await Camera.chooseFromGallery({ quality: 70, targetWidth: 1600, allowMultipleSelection: false }))
            .results[0];
    if (!media) return { ok: false, reason: 'cancelled' };

    let base64: string;
    if (media.webPath) {
      base64 = await blobToBase64(await (await fetch(media.webPath)).blob());
    } else if (media.thumbnail) {
      base64 = media.thumbnail;
    } else {
      return { ok: false, reason: 'error' };
    }

    const path = `${PHOTO_DIR}/${crypto.randomUUID()}.jpeg`;
    await Filesystem.writeFile({ path, data: base64, directory: Directory.Data, recursive: true });
    return { ok: true, path };
  } catch (error) {
    const reason = classifyPhotoError(error);
    if (reason !== 'cancelled') console.warn('Nie udało się dodać zdjęcia', error);
    return { ok: false, reason };
  }
}

/** Zwraca zdjęcie jako data URL do <img>, albo `null`, gdy pliku nie ma. */
export async function loadPhoto(path: string): Promise<string | null> {
  try {
    const { data } = await Filesystem.readFile({ path, directory: Directory.Data });
    if (typeof data === 'string') return `data:image/jpeg;base64,${data}`;
    return `data:image/jpeg;base64,${await blobToBase64(data)}`;
  } catch {
    return null;
  }
}

/** Usuwa plik zdjęcia; brak pliku nie jest błędem. */
export async function deletePhoto(path: string): Promise<void> {
  try {
    await Filesystem.deleteFile({ path, directory: Directory.Data });
  } catch {
    // Plik mógł już nie istnieć — nic do zrobienia.
  }
}
