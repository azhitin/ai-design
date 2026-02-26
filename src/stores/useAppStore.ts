import { create } from 'zustand';
import type { ImageDimensions } from '../types';

interface AppState {
  showLanding: boolean;
  startWorkflow: () => void;

  currentStep: number;
  setStep: (step: number) => void;
  nextStep: () => void;
  prevStep: () => void;
  resetWorkflow: () => void;

  originalImage: string | null;
  originalImageFile: File | null;
  originalImageDimensions: ImageDimensions | null;
  setOriginalImage: (dataUrl: string, file: File, dims: ImageDimensions) => void;

  resultImage: string | null;
  setResultImage: (dataUrl: string) => void;

  maskBlob: Blob | null;
  setMaskBlob: (blob: Blob) => void;

  prompt: string;
  setPrompt: (prompt: string) => void;
  referenceImage: string | null;
  referenceImageFile: File | null;
  setReferenceImage: (dataUrl: string | null, file: File | null) => void;
  isGenerating: boolean;
  setIsGenerating: (v: boolean) => void;
  generationError: string | null;
  setGenerationError: (error: string | null) => void;

  model: 'gpt-image-1' | 'dall-e-2';
  setModel: (model: 'gpt-image-1' | 'dall-e-2') => void;
}

export const useAppStore = create<AppState>((set) => ({
  showLanding: true,
  startWorkflow: () => set({ showLanding: false }),

  currentStep: 1,
  setStep: (step) => set({ currentStep: step }),
  nextStep: () => set((s) => ({ currentStep: Math.min(s.currentStep + 1, 4) })),
  prevStep: () => set((s) => ({ currentStep: Math.max(s.currentStep - 1, 1) })),
  resetWorkflow: () => set({
    showLanding: true,
    currentStep: 1,
    originalImage: null,
    originalImageFile: null,
    originalImageDimensions: null,
    resultImage: null,
    maskBlob: null,
    prompt: '',
    referenceImage: null,
    referenceImageFile: null,
    isGenerating: false,
    generationError: null,
  }),

  originalImage: null,
  originalImageFile: null,
  originalImageDimensions: null,
  setOriginalImage: (dataUrl, file, dims) => set({
    originalImage: dataUrl,
    originalImageFile: file,
    originalImageDimensions: dims,
  }),

  resultImage: null,
  setResultImage: (dataUrl) => set({ resultImage: dataUrl }),

  maskBlob: null,
  setMaskBlob: (blob) => set({ maskBlob: blob }),

  prompt: '',
  setPrompt: (prompt) => set({ prompt }),
  referenceImage: null,
  referenceImageFile: null,
  setReferenceImage: (dataUrl, file) => set({ referenceImage: dataUrl, referenceImageFile: file }),
  isGenerating: false,
  setIsGenerating: (v) => set({ isGenerating: v }),
  generationError: null,
  setGenerationError: (error) => set({ generationError: error }),

  model: 'gpt-image-1',
  setModel: (model) => set({ model }),
}));
