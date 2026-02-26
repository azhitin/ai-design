import { getOpenAI } from './openai';
import type { FurnitureAnalysis } from '../types';

const TIMEOUT_MS = 60_000; // 60 секунд

function withTimeout<T>(promise: Promise<T>, ms: number, message: string): Promise<T> {
  return Promise.race([
    promise,
    new Promise<never>((_, reject) =>
      setTimeout(() => reject(new Error(message)), ms),
    ),
  ]);
}

function formatApiError(err: unknown): Error {
  const msg = err instanceof Error ? err.message : String(err);
  if (msg.includes('401') || msg.includes('Unauthorized') || msg.includes('invalid_api_key')) {
    return new Error('Неверный API-ключ OpenAI. Проверьте VITE_OPENAI_API_KEY в .env файле.');
  }
  if (msg.includes('429') || msg.includes('Rate limit')) {
    return new Error('Превышен лимит запросов OpenAI. Подождите немного и попробуйте снова.');
  }
  if (msg.includes('insufficient_quota') || msg.includes('billing')) {
    return new Error('Закончился баланс OpenAI. Пополните счёт на platform.openai.com.');
  }
  if (msg.includes('Failed to fetch') || msg.includes('NetworkError') || msg.includes('network')) {
    return new Error('Ошибка сети. Проверьте подключение к интернету.');
  }
  return new Error(`Ошибка анализа: ${msg}`);
}

export async function analyzeRoomImage(imageBase64: string): Promise<FurnitureAnalysis> {
  const openai = getOpenAI();

  try {
    const response = await withTimeout(
      openai.chat.completions.create({
        model: 'gpt-4o',
        messages: [
          {
            role: 'system',
            content: `Ты — помощник по дизайну интерьеров. Проанализируй изображение комнаты и определи все предметы мебели.
Для каждого предмета укажи: название, примерное расположение на изображении (например "слева", "в центре", "в правом углу"), описание стиля и 2-3 предложения по замене.
ВАЖНО: Весь текст ТОЛЬКО на русском языке.
Верни JSON строго в таком формате:
{
  "roomDescription": "краткое описание комнаты на русском",
  "items": [
    {
      "name": "название предмета на русском",
      "location": "расположение на русском",
      "style": "описание стиля на русском",
      "suggestions": ["предложение 1 на русском", "предложение 2 на русском"]
    }
  ]
}`,
          },
          {
            role: 'user',
            content: [
              { type: 'text', text: 'Проанализируй это изображение комнаты и определи все предметы мебели. Отвечай только на русском языке.' },
              { type: 'image_url', image_url: { url: imageBase64, detail: 'high' } },
            ],
          },
        ],
        response_format: { type: 'json_object' },
        max_tokens: 1500,
      }),
      TIMEOUT_MS,
      'Превышено время ожидания (60 сек). Проверьте подключение к интернету и API-ключ.',
    );

    const content = response.choices[0]?.message?.content;
    if (!content) throw new Error('ИИ не вернул ответ');

    return JSON.parse(content) as FurnitureAnalysis;
  } catch (err: unknown) {
    if (err instanceof Error && err.message.startsWith('Превышено')) {
      throw err;
    }
    throw formatApiError(err);
  }
}
