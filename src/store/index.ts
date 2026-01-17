// src/store/index.ts
import { configureStore } from '@reduxjs/toolkit';
import designsReducer from './slices/designsSlice';
import galleryReducer from './slices/gallerySlice';


export const store = configureStore({
  reducer: {
    designs: designsReducer,
    gallery: galleryReducer,
  },
})

export type RootState = ReturnType<typeof store.getState>
export type AppDispatch = typeof store.dispatch