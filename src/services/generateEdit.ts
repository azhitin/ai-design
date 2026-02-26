import { getOpenAI } from './openai';

function withTimeout<T>(promise: Promise<T>, ms: number, message: string): Promise<T> {
  return Promise.race([
    promise,
    new Promise<never>((_, reject) =>
      setTimeout(() => reject(new Error(message)), ms),
    ),
  ]);
}

function formatApiError(err: unknown, context: string): Error {
  const msg = err instanceof Error ? err.message : String(err);
  if (msg.includes('401') || msg.includes('Unauthorized') || msg.includes('invalid_api_key')) {
    return new Error('Неверный API-ключ OpenAI. Проверьте VITE_OPENAI_API_KEY в .env файле.');
  }
  if (msg.includes('429') || msg.includes('Rate limit')) {
    return new Error('Превышен лимит запросов. Подождите немного и попробуйте снова.');
  }
  if (msg.includes('insufficient_quota') || msg.includes('billing')) {
    return new Error('Закончился баланс OpenAI. Пополните счёт на platform.openai.com.');
  }
  if (msg.includes('Failed to fetch') || msg.includes('NetworkError') || msg.includes('network')) {
    return new Error('Ошибка сети. Проверьте подключение к интернету.');
  }
  return new Error(`${context}: ${msg}`);
}

export async function generateFurnitureEdit(
  originalImage: Blob,
  mask: Blob,
  prompt: string,
  model: 'gpt-image-1' | 'dall-e-2' = 'gpt-image-1',
  referenceImageDataUrl?: string | null,
): Promise<string> {
  const openai = getOpenAI();
  const imageFile = new File([originalImage], 'image.png', { type: 'image/png' });
  const maskFile = new File([mask], 'mask.png', { type: 'image/png' });

  try {
    if (model === 'gpt-image-1') {
      // Если есть референс — передаём как второе изображение
      let imageInput: File | File[] = imageFile;
      if (referenceImageDataUrl) {
        const refBlob = await dataUrlToBlob(referenceImageDataUrl);
        const refFile = new File([refBlob], 'reference.png', { type: 'image/png' });
        imageInput = [imageFile, refFile];
      }

      const response = await withTimeout(
        openai.images.edit({
          model: 'gpt-image-1',
          image: imageInput as never,
          mask: maskFile,
          prompt,
          n: 1,
          size: 'auto' as never,
          input_fidelity: 'high' as never,
        }),
        120_000,
        'Превышено время ожидания генерации (120 сек). Попробуйте ещё раз.',
      );

      const b64 = response.data?.[0]?.b64_json;
      if (b64) return `data:image/png;base64,${b64}`;

      const url = response.data?.[0]?.url;
      if (url) return url;

      throw new Error('Нет данных изображения в ответе');
    }

    const response = await withTimeout(
      openai.images.edit({
        model: 'dall-e-2',
        image: imageFile,
        mask: maskFile,
        prompt,
        n: 1,
        size: '1024x1024',
      }),
      120_000,
      'Превышено время ожидания генерации (120 сек). Попробуйте ещё раз.',
    );

    const url = response.data?.[0]?.url;
    if (!url) throw new Error('Нет URL изображения в ответе');
    return url;
  } catch (err: unknown) {
    if (err instanceof Error && err.message.startsWith('Превышено')) {
      throw err;
    }
    throw formatApiError(err, 'Ошибка генерации');
  }
}

async function dataUrlToBlob(dataUrl: string): Promise<Blob> {
  const res = await fetch(dataUrl);
  return res.blob();
}

export async function describeReferenceImage(imageBase64: string): Promise<string> {
  const openai = getOpenAI();

  try {
    const response = await withTimeout(
      openai.chat.completions.create({
        model: 'gpt-4o',
        messages: [
          {
            role: 'user',
            content: [
              {
                type: 'text',
                text: `Look at this image. It may contain multiple objects, but your task is to identify and describe ONLY THE SINGLE MAIN/CENTRAL FURNITURE PIECE — ignore everything else (walls, floors, other furniture, decor, background).

Describe ONLY that one piece of furniture with these details:
1. Exact type (e.g. "king-size upholstered platform bed", "three-seater sectional sofa")
2. Material and texture (e.g. "dark walnut wood frame with tufted velvet upholstery")
3. Specific colors (e.g. "deep navy blue fabric, matte black metal legs")
4. Design style (e.g. "mid-century modern", "scandinavian minimalist")
5. Key visual features (headboard shape, leg style, arm type, hardware, stitching)
6. Form and proportions (e.g. "low-profile, wide, with thin tapered legs")

Write ONLY a single dense paragraph in English describing this ONE furniture piece. No preamble, no explanations, no mentions of the room or surroundings — JUST the furniture description.`,
              },
              { type: 'image_url', image_url: { url: imageBase64, detail: 'high' } },
            ],
          },
        ],
        max_tokens: 300,
      }),
      30_000,
      'Превышено время ожидания описания (30 сек). Попробуйте ещё раз.',
    );

    const content = response.choices[0]?.message?.content;
    if (!content) throw new Error('ИИ не вернул описание');
    return content;
  } catch (err: unknown) {
    if (err instanceof Error && err.message.startsWith('Превышено')) {
      throw err;
    }
    throw formatApiError(err, 'Ошибка описания');
  }
}
