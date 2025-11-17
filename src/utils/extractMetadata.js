import * as exifr from 'exifr';

// Recibe un Blob (imagen) y devuelve los metadatos básicos
export async function extractMetadataFromBlob(blob) {
  try {
    const metadata = await exifr.parse(blob, { gps: true });

    return {
      date: metadata?.CreateDate || null,
      camera: metadata?.Model || null,
      latitude: metadata?.latitude || null,
      longitude: metadata?.longitude || null,
    };
  } catch (error) {
    console.error('Error leyendo metadatos:', error);
    return null;
  }
}
