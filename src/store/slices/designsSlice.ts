// src/store/slices/designsSlice.ts
import { createAction, createSlice, type PayloadAction } from '@reduxjs/toolkit';
import type { DesignConfig } from '../../types/design';
import { storageService } from '../../services/localStorage';

interface DesignsState {
  userDesigns: DesignConfig[];
  currentDesign: DesignConfig | null;
  loading: boolean;
  error: string | null;
}

const initialState: DesignsState = {
  userDesigns: storageService.getDesigns(),
  currentDesign: null,
  loading: false,
  error: null,
};

// Создаем отдельные actions для асинхронных операций
export const addDesignWithGalleryFlag = createAction<{
  design: Omit<DesignConfig, 'id' | 'createdAt' | 'updatedAt'>;
  showInGallery: boolean;
}>('designs/addDesignWithGalleryFlag');

export const toggleGalleryVisibility = createAction<string>('designs/toggleGalleryVisibility');

const designsSlice = createSlice({
  name: 'designs',
  initialState,
  reducers: {
    // Синхронные редьюсеры
    addDesign: (state, action: PayloadAction<DesignConfig>) => {
      state.userDesigns.unshift(action.payload);
      storageService.saveDesigns(state.userDesigns);
    },
    
    updateDesign: (state, action: PayloadAction<{ id: string; updates: Partial<DesignConfig> }>) => {
      const { id, updates } = action.payload;
      const designIndex = state.userDesigns.findIndex(design => design.id === id);
      
      if (designIndex !== -1) {
        state.userDesigns[designIndex] = {
          ...state.userDesigns[designIndex],
          ...updates,
          updatedAt: new Date(),
        };
        storageService.saveDesigns(state.userDesigns);
      }
    },

    deleteDesign: (state, action: PayloadAction<string>) => {
      state.userDesigns = state.userDesigns.filter(design => design.id !== action.payload);
      storageService.saveDesigns(state.userDesigns);
    },

    setCurrentDesign: (state, action: PayloadAction<DesignConfig>) => {
      state.currentDesign = action.payload;
    },

    clearCurrentDesign: (state) => {
      state.currentDesign = null;
    },

    likeDesign: (state, action: PayloadAction<string>) => {
      const design = state.userDesigns.find(item => item.id === action.payload);
      if (design) {
        design.likes += 1;
        design.updatedAt = new Date();
        storageService.saveDesigns(state.userDesigns);
      }
    },

    loadDemoDesigns: (state) => {
      const demoDesigns = storageService.createDemoGallery();
      state.userDesigns = [...demoDesigns, ...state.userDesigns];
      storageService.saveDesigns(state.userDesigns);
    },

    clearError: (state) => {
      state.error = null;
    },
  },
  // Обрабатываем кастомные actions в extraReducers
  extraReducers: (builder) => {
    builder
      .addCase(addDesignWithGalleryFlag, (state, action) => {
        const { design, showInGallery } = action.payload;
        const newDesign: DesignConfig = {
          ...design,
          showInGallery,
          id: Date.now().toString(),
          createdAt: new Date(),
          updatedAt: new Date(),
        };
        
        state.userDesigns.unshift(newDesign);
        storageService.saveDesigns(state.userDesigns);
      })
      .addCase(toggleGalleryVisibility, (state, action) => {
        const design = state.userDesigns.find(item => item.id === action.payload);
        if (design) {
          design.showInGallery = !design.showInGallery;
          design.updatedAt = new Date();
          storageService.saveDesigns(state.userDesigns);
        }
      });
  },
});

export const {
  addDesign,
  updateDesign,
  deleteDesign,
  setCurrentDesign,
  clearCurrentDesign,
  likeDesign,
  loadDemoDesigns,
  clearError,
} = designsSlice.actions;

export default designsSlice.reducer;