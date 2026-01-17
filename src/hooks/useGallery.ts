// src/hooks/useGallery.ts
import { useAppSelector, useAppDispatch } from './redux';
import {
  setFilters,
  searchDesigns,
  likeDesignInGallery,
  loadDemoGallery,
} from '../store/slices/gallerySlice';
import { useCallback } from 'react';


// src/hooks/useGallery.ts
import {

  addToGallery,
  loadGalleryDesigns,
  removeFromGallery,
} from '../store/slices/gallerySlice';

export const useGallery = () => {
  const dispatch = useAppDispatch();
  const { publicDesigns, featuredDesigns, filters, loading, error } = useAppSelector(
    (state) => state.gallery
  );

  const updateFilters = useCallback((newFilters: Partial<typeof filters>) => {
    dispatch(setFilters(newFilters));
  }, [dispatch]);

  const search = useCallback((query: string) => {
    dispatch(searchDesigns(query));
  }, [dispatch]);

  const likeDesign = useCallback((designId: string) => {
    dispatch(likeDesignInGallery(designId));
  }, [dispatch]);

  const publishDesign = useCallback((design: any) => {
    dispatch(addToGallery(design));
  }, [dispatch]);

  const loadDemoGalleryData = useCallback(() => {
    dispatch(loadDemoGallery());
  }, [dispatch]);

  const loadGalleryDesignsData = useCallback(() => {
    dispatch(loadGalleryDesigns());
  }, [dispatch]);

  const removeDesignFromGallery = useCallback((designId: string) => {
    dispatch(removeFromGallery(designId));
  }, [dispatch]);

  // Фильтрованные дизайны (только те, что в галерее)
  const filteredDesigns = publicDesigns.filter(design => design.showInGallery);

  return {
    // State - только дизайны для галереи
    designs: filteredDesigns,
    featuredDesigns: featuredDesigns.filter(design => design.showInGallery),
    filters,
    loading,
    error,
    
    // Actions
    updateFilters,
    search,
    likeDesign,
    publishDesign,
    loadDemoGalleryData,
    loadGalleryDesigns: loadGalleryDesignsData,
    removeFromGallery: removeDesignFromGallery,
  };
};