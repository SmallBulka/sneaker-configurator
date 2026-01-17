// src/utils/designAdapter.ts

interface GalleryItem {
  id: number;
  title: string;
  designer: string;
  avatar: string;
  image: string;
  likes: number;
  views: number;
  colors: string[];
  tags: string[];
  createdAt: string;
  style: 'street' | 'sport' | 'luxury' | 'art';
}

// Упрощенное преобразование - без работы с датами
export const designConfigToGalleryItem = (design: any): GalleryItem => {
  return {
    id: typeof design.id === 'string' ? parseInt(design.id) || Date.now() : Date.now(),
    title: design.title || design.name || 'Без названия',
    designer: design.designer || 'Неизвестный дизайнер',
    avatar: design.avatar || "",
    image: design.thumbnail || "/api/placeholder/400/300",
    likes: design.likes || 0,
    views: design.views || 0,
    colors: Array.isArray(design.colors) ? design.colors : Object.values(design.colors || {}),
    tags: design.tags || [],
    createdAt: typeof design.createdAt === 'string' ? design.createdAt : new Date().toISOString(),
    style: design.style || 'street',
  };
};

export const galleryItemToDesignConfig = (item: GalleryItem): any => {
  return {
    id: item.id.toString(),
    name: item.title,
    title: item.title,
    designer: item.designer,
    avatar: item.avatar,
    
    colors: item.colors.reduce((acc, color, index) => {
      acc[`part${index + 1}`] = color;
      return acc;
    }, {}),
    thumbnail: item.image,
    likes: item.likes,
    views: item.views,
    tags: item.tags,
    style: item.style,
    createdAt: item.createdAt,
    updatedAt: item.createdAt,
  };
};