import { useCallback } from 'react';
import { useAppStore } from '../stores/useAppStore';
import { imageToBase64, loadImage } from '../utils/imageUtils';

const ACCEPTED_TYPES = ['image/png', 'image/jpeg', 'image/webp'];
const MAX_SIZE = 50 * 1024 * 1024; // 50MB

export function useImageUpload() {
  const setOriginalImage = useAppStore((s) => s.setOriginalImage);

  const handleFile = useCallback(async (file: File) => {
    if (!ACCEPTED_TYPES.includes(file.type)) {
      throw new Error('Unsupported format. Use PNG, JPG, or WebP.');
    }
    if (file.size > MAX_SIZE) {
      throw new Error('File too large. Maximum 50MB.');
    }

    const dataUrl = await imageToBase64(file);
    const img = await loadImage(dataUrl);
    setOriginalImage(dataUrl, file, {
      width: img.naturalWidth,
      height: img.naturalHeight,
    });
  }, [setOriginalImage]);

  return { handleFile };
}
