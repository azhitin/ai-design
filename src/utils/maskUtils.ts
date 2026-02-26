import { canvasToBlob } from './imageUtils';

export async function generateMask(
  drawCanvas: HTMLCanvasElement,
  originalWidth: number,
  originalHeight: number,
): Promise<Blob> {
  const maskCanvas = document.createElement('canvas');
  maskCanvas.width = originalWidth;
  maskCanvas.height = originalHeight;
  const ctx = maskCanvas.getContext('2d')!;

  // Fill with opaque white (areas NOT to edit)
  ctx.fillStyle = 'rgba(255, 255, 255, 1.0)';
  ctx.fillRect(0, 0, originalWidth, originalHeight);

  const maskImageData = ctx.getImageData(0, 0, originalWidth, originalHeight);
  const maskData = maskImageData.data;

  const drawCtx = drawCanvas.getContext('2d')!;
  const drawImageData = drawCtx.getImageData(0, 0, drawCanvas.width, drawCanvas.height);
  const drawData = drawImageData.data;

  // Scale factors if draw canvas differs from original
  const scaleX = originalWidth / drawCanvas.width;
  const scaleY = originalHeight / drawCanvas.height;

  if (Math.abs(scaleX - 1) < 0.001 && Math.abs(scaleY - 1) < 0.001) {
    // Same dimensions — direct pixel mapping
    for (let i = 0; i < drawData.length; i += 4) {
      if (drawData[i + 3] > 0) {
        maskData[i + 3] = 0; // transparent = edit here
      }
    }
  } else {
    // Different dimensions — sample from draw canvas
    for (let y = 0; y < originalHeight; y++) {
      for (let x = 0; x < originalWidth; x++) {
        const srcX = Math.floor(x / scaleX);
        const srcY = Math.floor(y / scaleY);
        const srcIdx = (srcY * drawCanvas.width + srcX) * 4;
        if (drawData[srcIdx + 3] > 0) {
          const dstIdx = (y * originalWidth + x) * 4;
          maskData[dstIdx + 3] = 0;
        }
      }
    }
  }

  ctx.putImageData(maskImageData, 0, 0);
  return canvasToBlob(maskCanvas, 'image/png');
}
