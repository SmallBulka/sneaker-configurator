// src/store/slices/gallerySlice.ts
import { createAction, createSlice, type PayloadAction } from '@reduxjs/toolkit';
import type { DesignConfig } from '../../types/design';
import { storageService } from '../../services/localStorage';


interface GalleryState {
  publicDesigns: DesignConfig[];
  featuredDesigns: DesignConfig[];
  loading: boolean;
  error: string | null;
  filters: {
    style: string;
    sortBy: 'popular' | 'recent';
    searchQuery: string;
  };
}

const initialState: GalleryState = {
  publicDesigns: storageService.getGalleryDesigns(), // Используем новый метод
  featuredDesigns: [],
  loading: false,
  error: null,
  filters: {
    style: 'all',
    sortBy: 'popular',
    searchQuery: '',
  },
};

// Кастомные actions
export const loadGalleryDesigns = createAction('gallery/loadGalleryDesigns');
export const removeFromGallery = createAction<string>('gallery/removeFromGallery');

const gallerySlice = createSlice({
  name: 'gallery',
  initialState,
  reducers: {
    setFilters: (state, action: PayloadAction<Partial<GalleryState['filters']>>) => {
      state.filters = { ...state.filters, ...action.payload };
    },

    searchDesigns: (state, action: PayloadAction<string>) => {
      state.filters.searchQuery = action.payload;
    },

    likeDesignInGallery: (state, action: PayloadAction<string>) => {
      const design = state.publicDesigns.find(item => item.id === action.payload);
      if (design) {
        design.likes += 1;
        design.updatedAt = new Date();
        storageService.saveGallery(state.publicDesigns);
      }
    },

    addToGallery: (state, action: PayloadAction<DesignConfig>) => {
      const designWithMetadata = {
        ...action.payload,
        showInGallery: true,
        updatedAt: new Date(),
      };
      
      state.publicDesigns.unshift(designWithMetadata);
      storageService.saveGallery(state.publicDesigns);
    },

    updateFeaturedDesigns: (state) => {
      state.featuredDesigns = [...state.publicDesigns]
        .sort((a, b) => b.likes - a.likes)
        .slice(0, 6);
    },

    loadDemoGallery: (state) => {
      if (state.publicDesigns.length > 0) return;
      state.publicDesigns = storageService.createDemoGallery();
      storageService.saveGallery(state.publicDesigns);
      state.featuredDesigns = state.publicDesigns.slice(0, 6);
    },

    clearError: (state) => {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(loadGalleryDesigns, (state) => {
        state.publicDesigns = storageService.getGalleryDesigns();
        state.loading = false;
      })
      .addCase(removeFromGallery, (state, action) => {
        const design = state.publicDesigns.find(item => item.id === action.payload);
        if (design) {
          design.showInGallery = false;
          design.updatedAt = new Date();
        }
        state.publicDesigns = state.publicDesigns.filter(item => item.showInGallery);
        storageService.saveGallery(state.publicDesigns);
      });
  },
});

export const {
  setFilters,
  searchDesigns,
  likeDesignInGallery,
  addToGallery,
  updateFeaturedDesigns,
  loadDemoGallery,
  clearError,
} = gallerySlice.actions;

export default gallerySlice.reducer;