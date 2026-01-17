// src/hooks/useDesigns.ts
import { useAppSelector, useAppDispatch } from './redux';
import { 
  setCurrentDesign,
  likeDesign,
  addDesignWithGalleryFlag,
  toggleGalleryVisibility
} from '../store/slices/designsSlice';
import type { DesignConfig } from '../types/design';


export const useDesigns = () => {
  const dispatch = useAppDispatch();
  const { userDesigns, currentDesign, loading, error } = useAppSelector(
    (state) => state.designs
  );

  const createDesign = (designData: Omit<DesignConfig, 'id' | 'createdAt' | 'updatedAt'>, showInGallery: boolean = false) => {
    dispatch(addDesignWithGalleryFlag({ design: designData, showInGallery }));
  };

  const toggleDesignVisibility = (designId: string) => {
    dispatch(toggleGalleryVisibility(designId));
  };

  const selectDesign = (design: DesignConfig) => {
    dispatch(setCurrentDesign(design));
  };

  const addLike = (designId: string) => {
    dispatch(likeDesign(designId));
  };

  // Получить ТОЛЬКО дизайны для галереи
  const getGalleryDesigns = () => {
    return userDesigns.filter(design => design.showInGallery === true);
  };

  // Получить ВСЕ дизайны
  const getAllDesigns = () => {
    return userDesigns;
  };

  return {
    // State
    designs: userDesigns,
    galleryDesigns: getGalleryDesigns(),
    allDesigns: getAllDesigns(),
    currentDesign,
    loading,
    error,
    
    // Actions
    createDesign,
    toggleGalleryVisibility: toggleDesignVisibility,
    selectDesign,
    likeDesign: addLike,
  };
};