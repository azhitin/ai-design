import { loadImage } from './imageUtils';

/**
 * Находит bounding box нарисованной области на canvas и кропит
 * оригинальное изображение по этому bounding box.
 */
export async function cropToSelection(
  referenceImageSrc: string,
  drawCanvas: HTMLCanvasElement,
  padding = 20,
): Promise<string> {
  const ctx = drawCanvas.getContext('2d');
  if (!ctx) throw new Error('Canvas context not available');

  const imageData = ctx.getImageData(0, 0, drawCanvas.width, drawCanvas.height);
  const data = imageData.data;

  // Найти bounding box всех непрозрачных пикселей
  let minX = drawCanvas.width;
  let minY = drawCanvas.height;
  let maxX = 0;
  let maxY = 0;
  let hasPixels = false;

  for (let y = 0; y < drawCanvas.height; y++) {
    for (let x = 0; x < drawCanvas.width; x++) {
      const idx = (y * drawCanvas.width + x) * 4;
      if (data[idx + 3] > 0) {
        hasPixels = true;
        if (x < minX) minX = x;
        if (y < minY) minY = y;
        if (x > maxX) maxX = x;
        if (y > maxY) maxY = y;
      }
    }
  }

  // Если ничего не нарисовано — вернуть всё изображение
  if (!hasPixels) return referenceImageSrc;

  // Добавить padding и ограничить границами canvas
  minX = Math.max(0, minX - padding);
  minY = Math.max(0, minY - padding);
  maxX = Math.min(drawCanvas.width - 1, maxX + padding);
  maxY = Math.min(drawCanvas.height - 1, maxY + padding);

  const cropW = maxX - minX + 1;
  const cropH = maxY - minY + 1;

  // Загрузить оригинальное изображение и масштабировать координаты
  const img = await loadImage(referenceImageSrc);
  const scaleX = img.naturalWidth / drawCanvas.width;
  const scaleY = img.naturalHeight / drawCanvas.height;

  const srcX = Math.round(minX * scaleX);
  const srcY = Math.round(minY * scaleY);
  const srcW = Math.round(cropW * scaleX);
  const srcH = Math.round(cropH * scaleY);

  // Кропить
  const cropCanvas = document.createElement('canvas');
  cropCanvas.width = srcW;
  cropCanvas.height = srcH;
  const cropCtx = cropCanvas.getContext('2d')!;
  cropCtx.drawImage(img, srcX, srcY, srcW, srcH, 0, 0, srcW, srcH);

  return cropCanvas.toDataURL('image/png');
}
