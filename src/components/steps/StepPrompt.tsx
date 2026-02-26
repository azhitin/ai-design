import { useState, useCallback, useRef } from 'react';
import { useAppStore } from '../../stores/useAppStore';
import { useRefCanvasStore } from '../../stores/useRefCanvasStore';
import { generateFurnitureEdit, describeReferenceImage } from '../../services/generateEdit';
import { imageToBase64 } from '../../utils/imageUtils';
import { cropToSelection } from '../../utils/cropUtils';
import { Button } from '../ui/Button';
import { DropZone } from '../ui/DropZone';
import { ReferenceCanvasEditor } from '../canvas/ReferenceCanvasEditor';
import { ReferenceToolbar } from '../canvas/ReferenceToolbar';
import { GeneratingOverlay } from '../ui/GeneratingOverlay';

export function StepPrompt() {
  const originalImage = useAppStore((s) => s.originalImage);
  const originalImageFile = useAppStore((s) => s.originalImageFile);
  const maskBlob = useAppStore((s) => s.maskBlob);
  const prompt = useAppStore((s) => s.prompt);
  const setPrompt = useAppStore((s) => s.setPrompt);
  const referenceImage = useAppStore((s) => s.referenceImage);
  const setReferenceImage = useAppStore((s) => s.setReferenceImage);
  const isGenerating = useAppStore((s) => s.isGenerating);
  const setIsGenerating = useAppStore((s) => s.setIsGenerating);
  const setResultImage = useAppStore((s) => s.setResultImage);
  const setGenerationError = useAppStore((s) => s.setGenerationError);
  const generationError = useAppStore((s) => s.generationError);
  const model = useAppStore((s) => s.model);
  const setModel = useAppStore((s) => s.setModel);
  const nextStep = useAppStore((s) => s.nextStep);
  const prevStep = useAppStore((s) => s.prevStep);

  const [tab, setTab] = useState<'text' | 'reference'>('text');
  const [refMode, setRefMode] = useState<'upload' | 'editor' | 'confirmed'>('upload');
  const [croppedImage, setCroppedImage] = useState<string | null>(null);
  const [previewWithMask, setPreviewWithMask] = useState<string | null>(null);
  const refDrawCanvasRef = useRef<HTMLCanvasElement>(null);

  const handleGenerate = useCallback(async () => {
    if (!originalImageFile || !maskBlob) return;
    setIsGenerating(true);
    setGenerationError(null);
    try {
      let refImageForApi: string | null = null;
      let fullPrompt: string;

      if (tab === 'reference' && referenceImage) {
        refImageForApi = croppedImage || referenceImage;
        // Получаем текстовое описание мебели с референса для точности
        const furnitureDesc = await describeReferenceImage(refImageForApi);
        const textHint = prompt.trim();
        const extraHint = textHint ? ` Additional requirements: ${textHint}.` : '';
        fullPrompt = `Photorealistic interior design inpainting. In the masked area, generate furniture matching the style from the second reference image: ${furnitureDesc}.${extraHint} IMPORTANT: Do NOT paste or overlay the reference photo. Instead, RE-DRAW the furniture from scratch so it naturally fits the room's perspective, camera angle, lighting direction, shadow intensity, color temperature, and surrounding materials. CRITICAL: Do NOT alter the color grading, white balance, exposure, or any visual properties of the areas OUTSIDE the mask. The unmasked regions must remain pixel-perfect identical to the original image. Only the masked area should change.`;
      } else {
        fullPrompt = `Photorealistic interior design inpainting. Replace the masked area with: ${prompt}. The new furniture must perfectly match the room's existing perspective, camera angle, lighting direction, shadow intensity, color temperature, and floor/wall materials. Seamless photorealistic integration, no artifacts, no floating objects. CRITICAL: Do NOT alter the color grading, white balance, exposure, or any visual properties of the areas OUTSIDE the mask. The unmasked regions must remain pixel-perfect identical to the original image. Only the masked area should change.`;
      }

      const result = await generateFurnitureEdit(originalImageFile, maskBlob, fullPrompt, model, refImageForApi);
      setResultImage(result);
      nextStep();
    } catch (err) {
      setGenerationError(err instanceof Error ? err.message : 'Ошибка генерации');
    } finally {
      setIsGenerating(false);
    }
  }, [originalImageFile, maskBlob, prompt, tab, referenceImage, croppedImage, model, setIsGenerating, setGenerationError, setResultImage, nextStep]);

  const handleReferenceFile = async (file: File) => {
    const dataUrl = await imageToBase64(file);
    setReferenceImage(dataUrl, file);
    useRefCanvasStore.getState().resetCanvas();
    setCroppedImage(null);
    setRefMode('editor');
  };

  const handleRefConfirm = useCallback(async () => {
    if (!refDrawCanvasRef.current || !referenceImage) return;
    const refStrokes = useRefCanvasStore.getState().strokes;
    if (refStrokes.length === 0) return;

    const cropped = await cropToSelection(referenceImage, refDrawCanvasRef.current);
    setCroppedImage(cropped);

    // Генерируем превью с наложением маски
    try {
      const { loadImage } = await import('../../utils/imageUtils');
      const img = await loadImage(referenceImage);
      const canvas = document.createElement('canvas');
      canvas.width = img.naturalWidth;
      canvas.height = img.naturalHeight;
      const ctx = canvas.getContext('2d')!;
      ctx.drawImage(img, 0, 0);
      // Наложить полупрозрачную маску штрихов
      const drawCanvas = refDrawCanvasRef.current;
      ctx.globalAlpha = 0.45;
      ctx.drawImage(drawCanvas, 0, 0, drawCanvas.width, drawCanvas.height, 0, 0, canvas.width, canvas.height);
      ctx.globalAlpha = 1;
      setPreviewWithMask(canvas.toDataURL('image/png'));
    } catch {
      setPreviewWithMask(null);
    }

    setRefMode('confirmed');
  }, [referenceImage]);

  const handleRefEdit = () => {
    setCroppedImage(null);
    setPreviewWithMask(null);
    setRefMode('editor');
  };

  const handleRefDelete = () => {
    setReferenceImage(null, null);
    setCroppedImage(null);
    setPreviewWithMask(null);
    useRefCanvasStore.getState().resetCanvas();
    setRefMode('upload');
  };

  const handleRefReset = () => {
    useRefCanvasStore.getState().clearAll();
  };

  const refStrokes = useRefCanvasStore((s) => s.strokes);
  const canGenerate = tab === 'text'
    ? prompt.trim().length > 0
    : (refMode === 'confirmed' && !!croppedImage) || (!!referenceImage && refStrokes.length > 0);

  const tabBtnStyle = (active: boolean): React.CSSProperties => ({
    flex: 1,
    padding: '9px',
    border: 'none',
    borderRadius: 'var(--radius-sm)',
    background: active ? 'var(--gradient-accent)' : 'transparent',
    color: active ? 'white' : 'var(--text-muted)',
    cursor: 'pointer',
    fontSize: '12px',
    fontWeight: 600,
    transition: 'all var(--transition)',
    boxShadow: active ? 'var(--shadow-glow)' : 'none',
  });

  // ─── Полноэкранный режим редактора референса (как StepMask) ───
  if (tab === 'reference' && refMode === 'editor' && referenceImage) {
    return (
      <div style={{ display: 'flex', height: '100%', overflow: 'hidden', animation: 'fadeIn 0.3s var(--ease)' }}>
        {isGenerating && <GeneratingOverlay />}
        {/* Sidebar — как на шаге маски */}
        <aside style={{
          width: 230,
          background: 'var(--bg-glass)',
          backdropFilter: 'blur(16px)',
          borderRight: '1px solid var(--border)',
          padding: '20px 16px',
          display: 'flex',
          flexDirection: 'column',
          gap: '16px',
          flexShrink: 0,
          overflowY: 'auto',
        }}>
          <div style={{
            fontSize: '10px',
            fontWeight: 700,
            color: 'var(--text-muted)',
            textTransform: 'uppercase',
            letterSpacing: '1.5px',
          }}>
            Инструменты
          </div>
          <ReferenceToolbar />

          {/* Превью кропа */}
          <div style={{ marginTop: 'auto', paddingTop: '16px', borderTop: '1px solid var(--border)' }}>
            <div style={{
              fontSize: '10px',
              fontWeight: 700,
              color: 'var(--text-muted)',
              textTransform: 'uppercase',
              letterSpacing: '1.5px',
              marginBottom: '10px',
            }}>
              Референсное фото
            </div>
            <img
              src={referenceImage}
              alt="Референс"
              style={{
                width: '100%',
                borderRadius: 'var(--radius-sm)',
                border: '1px solid var(--border)',
                objectFit: 'contain',
              }}
            />
          </div>
        </aside>

        {/* Canvas на всю ширину */}
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
          <ReferenceCanvasEditor
            drawCanvasRef={refDrawCanvasRef}
            imageSrc={referenceImage}
          />

          {/* Нижняя панель — как на шаге маски */}
          <div style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            padding: '12px 24px',
            background: 'var(--bg-elevated)',
            backdropFilter: 'blur(16px)',
            borderTop: '1px solid var(--border)',
          }}>
            <p style={{ fontSize: '12px', color: 'var(--text-muted)', fontWeight: 500 }}>
              Выделите кистью объект мебели на референсе
            </p>
            <div style={{ display: 'flex', gap: '10px' }}>
              <Button variant="secondary" onClick={prevStep}>
                Назад
              </Button>
              <Button variant="ghost" size="sm" onClick={handleRefReset}>
                Сбросить
              </Button>
              <Button variant="ghost" size="sm" onClick={handleRefDelete}>
                Удалить референс
              </Button>
              <Button
                onClick={handleRefConfirm}
                disabled={refStrokes.length === 0}
              >
                Готово
              </Button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // ─── Обычный layout (текст / загрузка / confirmed) ───
  return (
    <div style={{
      display: 'flex',
      height: '100%',
      padding: '20px',
      gap: '20px',
      overflow: 'hidden',
      animation: 'fadeIn 0.4s var(--ease)',
    }}>
      {isGenerating && <GeneratingOverlay />}
      {/* Превью комнаты — левая половина */}
      <div style={{
        flex: '0 0 50%',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        borderRadius: 'var(--radius-xl)',
        overflow: 'hidden',
        background: 'var(--bg-glass)',
        border: '1px solid var(--border)',
      }}>
        {originalImage && (
          <img
            src={originalImage}
            alt="Комната с маской"
            style={{ maxWidth: '100%', maxHeight: '100%', objectFit: 'contain' }}
          />
        )}
      </div>

      {/* Правая панель */}
      <div style={{
        flex: 1,
        display: 'flex',
        flexDirection: 'column',
        background: 'var(--bg-glass)',
        backdropFilter: 'blur(16px)',
        borderRadius: 'var(--radius-xl)',
        padding: '24px',
        overflow: 'auto',
        border: '1px solid var(--border)',
      }}>
        <h2 style={{ fontSize: '18px', fontWeight: 700, marginBottom: '4px', letterSpacing: '-0.3px' }}>
          Опишите замену
        </h2>
        <p style={{ fontSize: '12px', color: 'var(--text-muted)', marginBottom: '16px' }}>
          Текст или референсное изображение
        </p>

        {/* Табы */}
        <div style={{
          display: 'flex',
          gap: '4px',
          marginBottom: '16px',
          background: 'var(--bg-glass)',
          borderRadius: 'var(--radius)',
          padding: '4px',
          border: '1px solid var(--border)',
          flexShrink: 0,
        }}>
          <button onClick={() => setTab('text')} style={tabBtnStyle(tab === 'text')}>
            Текстовое описание
          </button>
          <button onClick={() => setTab('reference')} style={tabBtnStyle(tab === 'reference')}>
            Референс
          </button>
        </div>

        {tab === 'text' ? (
          <div style={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
            <textarea
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              placeholder={'Опишите мебель для замены...\nНапример: «Минималистичная прикроватная тумбочка из светлого дуба с латунными ручками»'}
              style={{
                flex: 1,
                minHeight: 120,
                padding: '14px 16px',
                background: 'var(--bg-glass)',
                border: '1px solid var(--border)',
                borderRadius: 'var(--radius)',
                color: 'var(--text-primary)',
                fontSize: '13px',
                lineHeight: 1.6,
                resize: 'none',
                outline: 'none',
                transition: 'border-color var(--transition)',
              }}
              onFocus={(e) => { e.currentTarget.style.borderColor = 'var(--border-accent)'; }}
              onBlur={(e) => { e.currentTarget.style.borderColor = 'var(--border)'; }}
            />
          </div>
        ) : (
          <div style={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
            {/* upload mode */}
            {(refMode === 'upload' || !referenceImage) && (
              <DropZone onFileSelected={handleReferenceFile} compact>
                <div style={{ color: 'var(--text-secondary)', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '8px' }}>
                  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="var(--accent-light)" strokeWidth="1.5">
                    <rect x="3" y="3" width="18" height="18" rx="2" ry="2" />
                    <circle cx="8.5" cy="8.5" r="1.5" />
                    <polyline points="21 15 16 10 5 21" />
                  </svg>
                  <p style={{ fontSize: '13px' }}>Загрузите фото мебели</p>
                  <p style={{ fontSize: '11px', color: 'var(--text-muted)' }}>
                    Вы сможете выделить кистью нужный объект
                  </p>
                </div>
              </DropZone>
            )}

            {/* confirmed mode */}
            {refMode === 'confirmed' && croppedImage && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', flex: 1 }}>
                {/* Превью с маской и кроп — в ряд */}
                <div style={{ display: 'flex', gap: '12px', flex: 1, alignItems: 'center', justifyContent: 'center' }}>
                  {/* Фото с выделением */}
                  {previewWithMask && (
                    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '6px' }}>
                      <span style={{ fontSize: '10px', color: 'var(--text-muted)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '1px' }}>
                        Выделение
                      </span>
                      <img
                        src={previewWithMask}
                        alt="Фото с выделением"
                        style={{
                          maxWidth: '100%',
                          maxHeight: 160,
                          borderRadius: 'var(--radius)',
                          border: '1px solid var(--border)',
                          objectFit: 'contain',
                        }}
                      />
                    </div>
                  )}
                  {/* Кроп результат */}
                  <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '6px' }}>
                    <span style={{ fontSize: '10px', color: 'var(--text-accent)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '1px' }}>
                      Результат кропа
                    </span>
                    <img
                      src={croppedImage}
                      alt="Выделенный объект"
                      style={{
                        maxWidth: '100%',
                        maxHeight: 160,
                        borderRadius: 'var(--radius)',
                        border: '2px solid var(--border-accent)',
                        objectFit: 'contain',
                      }}
                    />
                  </div>
                </div>
                <div style={{ display: 'flex', gap: '8px', justifyContent: 'center' }}>
                  <Button variant="ghost" size="sm" onClick={handleRefEdit}>
                    Изменить выделение
                  </Button>
                  <Button variant="ghost" size="sm" onClick={handleRefDelete}>
                    Удалить
                  </Button>
                </div>
              </div>
            )}
          </div>
        )}

        {/* Дополнительный промпт при референсе */}
        {tab === 'reference' && (refMode === 'confirmed' || (referenceImage && refStrokes.length > 0)) && (
          <textarea
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            placeholder="Дополнительные указания (необязательно)..."
            style={{
              minHeight: 60,
              padding: '10px 14px',
              background: 'var(--bg-glass)',
              border: '1px solid var(--border)',
              borderRadius: 'var(--radius)',
              color: 'var(--text-primary)',
              fontSize: '12px',
              lineHeight: 1.5,
              resize: 'none',
              outline: 'none',
              marginTop: '12px',
              transition: 'border-color var(--transition)',
              flexShrink: 0,
            }}
            onFocus={(e) => { e.currentTarget.style.borderColor = 'var(--border-accent)'; }}
            onBlur={(e) => { e.currentTarget.style.borderColor = 'var(--border)'; }}
          />
        )}

        {/* Модель */}
        <div style={{
          display: 'flex',
          alignItems: 'center',
          gap: '8px',
          marginTop: '14px',
          padding: '10px 12px',
          background: 'var(--bg-glass)',
          borderRadius: 'var(--radius)',
          border: '1px solid var(--border)',
          flexShrink: 0,
        }}>
          <span style={{ fontSize: '11px', color: 'var(--text-muted)', fontWeight: 600 }}>Модель:</span>
          <select
            value={model}
            onChange={(e) => setModel(e.target.value as 'gpt-image-1' | 'dall-e-2')}
            style={{
              flex: 1,
              padding: '4px 8px',
              background: 'transparent',
              border: 'none',
              color: 'var(--text-primary)',
              fontSize: '12px',
              outline: 'none',
              cursor: 'pointer',
            }}
          >
            <option value="gpt-image-1" style={{ background: 'var(--option-bg)' }}>gpt-image-1 (лучшее качество)</option>
            <option value="dall-e-2" style={{ background: 'var(--option-bg)' }}>DALL-E 2 (строгая маска)</option>
          </select>
        </div>

        {generationError && (
          <p style={{ color: 'var(--danger)', fontSize: '12px', marginTop: '8px' }}>{generationError}</p>
        )}

        <div style={{ display: 'flex', gap: '10px', marginTop: '16px', justifyContent: 'flex-end', flexShrink: 0 }}>
          <Button variant="secondary" onClick={prevStep}>Назад</Button>
          <Button
            onClick={handleGenerate}
            disabled={!canGenerate || isGenerating}
            loading={isGenerating}
          >
            {isGenerating ? 'Генерация...' : 'Сгенерировать'}
          </Button>
        </div>
      </div>
    </div>
  );
}
