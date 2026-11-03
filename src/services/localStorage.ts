// src/services/localStorage.ts

import type { DesignConfig } from "../types/design";

const STORAGE_KEYS = {
  DESIGNS: 'sneaker-designer-designs',
  GALLERY: 'sneaker-designer-gallery',
};

export const storageService = {
  // Получить ВСЕ дизайны
  getDesigns(): DesignConfig[] {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.DESIGNS);
      if (saved) {
        const designs = JSON.parse(saved);
        // Преобразуем строки дат обратно в Date объекты
        return designs.map((design: any) => ({
          ...design,
          createdAt: new Date(design.createdAt),
          updatedAt: new Date(design.updatedAt),
        }));
      }
      return [];
    } catch (error) {
      console.error('Error loading designs:', error);
      return [];
    }
  },

  // Сохранить ВСЕ дизайны
  saveDesigns(designs: DesignConfig[]): void {
    try {
      localStorage.setItem(STORAGE_KEYS.DESIGNS, JSON.stringify(designs));
    } catch (error) {
      console.error('Error saving designs:', error);
    }
  },

  // Получить дизайны галереи из отдельного ключа
  getGalleryDesigns(): DesignConfig[] {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.GALLERY);
      if (saved) {
        const designs = JSON.parse(saved);
        return designs.map((design: any) => ({
          ...design,
          createdAt: new Date(design.createdAt),
          updatedAt: new Date(design.updatedAt),
        }));
      }
      return [];
    } catch (error) {
      console.error('Error loading gallery:', error);
      return [];
    }
  },

  // Сохранить галерею
  saveGallery(designs: DesignConfig[]): void {
    try {
      localStorage.setItem(STORAGE_KEYS.GALLERY, JSON.stringify(designs));
    } catch (error) {
      console.error('Error saving gallery:', error);
    }
  },

  // Демо данные
  createDemoGallery(): DesignConfig[] {
    return [
      {
        id: '1',
        name: "Неоновые мечты",
        designer: "Alex Designer",
        description: "Яркий уличный стиль с неоновыми акцентами",
        isPublic: true,
        showInGallery: true,
        colors: {
          sole: "#FF6B6B",
          body: "#4ECDC4", 
          laces: "#45B7D1",
          details: "#FFD166"
        },
        materials: {
          sole: "rubber",
          body: "synthetic"
        },
        textures: {},
        decals: [],
        cameraPosition: [5, 3, 5],
        thumbnail: "/api/placeholder/400/300",
        likes: 142,
        views: 1250,
        tags: ["неон", "граффити", "уличный стиль"],
        style: "street",
        createdAt: new Date('2024-01-15'),
        updatedAt: new Date('2024-01-15')
      },
      {
        id: '2',
        name: "Ледяная элегантность",
        designer: "Maria Art",

        description: "Минималистичный дизайн в холодных тонах",
        isPublic: true,
        showInGallery: true,
        colors: {
          sole: "#A8DADC",
          body: "#457B9D",
          laces: "#F1FAEE",
          details: "#E63946"
        },
        materials: {
          sole: "rubber",
          body: "premium leather"
        },
        textures: {},
        decals: [],
        cameraPosition: [5, 3, 5],
        thumbnail: "/api/placeholder/400/300",
        likes: 89,
        views: 980,
        tags: ["минимализм", "зима", "премиум"],
        style: "luxury",
        createdAt: new Date('2024-01-12'),
        updatedAt: new Date('2024-01-12')
      },
      {
        id: '3',
        name: "Спортивный взрыв",
        // title: "Спортивный взрыв",
        designer: "Mike Runner", 
        // avatar: "",
        description: "Энергичный дизайн для активного образа жизни",
        isPublic: true,
        showInGallery: true,
        colors: {
          sole: "#E63946",
          body: "#FCA311",
          laces: "#14213D",
          details: "#FFFFFF"
        },
        materials: {
          sole: "performance rubber",
          body: "mesh"
        },
        textures: {},
        decals: [],
        cameraPosition: [5, 3, 5],
        thumbnail: "/api/placeholder/400/300",
        likes: 204,
        views: 2100,
        tags: ["спорт", "энергия", "динамика"],
        style: "sport",
        createdAt: new Date('2024-01-10'),
        updatedAt: new Date('2024-01-10')
      },
      {
        id: '4',
        name: "Спортивный взрыв",
        // title: "Спортивный взрыв",
        designer: "Mike Runner", 
        // avatar: "",
        description: "Энергичный дизайн для активного образа жизни",
        isPublic: true,
        showInGallery: true,
        colors: {
          sole: "#E63946",
          body: "#FCA311",
          laces: "#14213D",
          details: "#FFFFFF"
        },
        materials: {
          sole: "performance rubber",
          body: "mesh"
        },
        textures: {},
        decals: [],
        cameraPosition: [5, 3, 5],
        thumbnail: "/api/placeholder/400/300",
        likes: 204,
        views: 2100,
        tags: ["спорт", "энергия", "динамика"],
        style: "sport",
        createdAt: new Date('2024-01-10'),
        updatedAt: new Date('2024-01-10')
      },
      {
        id: '5',
        name: "Спортивный взрыв",
        // title: "Спортивный взрыв",
        designer: "Mike Runner", 
        // avatar: "",
        description: "Энергичный дизайн для активного образа жизни",
        isPublic: true,
        showInGallery: true,
        colors: {
          sole: "#E63946",
          body: "#FCA311",
          laces: "#14213D",
          details: "#FFFFFF"
        },
        materials: {
          sole: "performance rubber",
          body: "mesh"
        },
        textures: {},
        decals: [],
        cameraPosition: [5, 3, 5],
        thumbnail: "/api/placeholder/400/300",
        likes: 204,
        views: 2100,
        tags: ["спорт", "энергия", "динамика"],
        style: "sport",
        createdAt: new Date('2024-01-10'),
        updatedAt: new Date('2024-01-10')
      },
      {
        id: '6',
        name: "Спортивный взрыв",
        // title: "Спортивный взрыв",
        designer: "Mike Runner", 
        // avatar: "",
        description: "Энергичный дизайн для активного образа жизни",
        isPublic: true,
        showInGallery: true,
        colors: {
          sole: "#E63946",
          body: "#FCA311",
          laces: "#14213D",
          details: "#FFFFFF"
        },
        materials: {
          sole: "performance rubber",
          body: "mesh"
        },
        textures: {},
        decals: [],
        cameraPosition: [5, 3, 5],
        thumbnail: "/api/placeholder/400/300",
        likes: 204,
        views: 2100,
        tags: ["спорт", "энергия", "динамика"],
        style: "sport",
        createdAt: new Date('2024-01-10'),
        updatedAt: new Date('2024-01-10')
      }
    ];
  }
};