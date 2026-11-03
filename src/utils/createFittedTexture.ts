import * as THREE from 'three';

function loadImage(url: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const image = new Image();
    image.onload = () => resolve(image);
    image.onerror = reject;
    image.src = url;
  });
}

/**
 * Создаёт текстуру, где изображение вписано в квадрат (object-fit: contain)
 * без растягивания — пустые края заполнены белым.
 */
export async function createFittedTexture(
  file: File,
  size = 1024
): Promise<THREE.CanvasTexture> {
  const imageUrl = URL.createObjectURL(file);
  try {
    const image = await loadImage(imageUrl);
    const canvas = document.createElement('canvas');
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext('2d');
    if (!ctx) {
      throw new Error('Canvas 2D context unavailable');
    }

    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, size, size);

    const imgAspect = image.width / image.height;
    let drawW: number;
    let drawH: number;
    if (imgAspect >= 1) {
      drawW = size;
      drawH = size / imgAspect;
    } else {
      drawH = size;
      drawW = size * imgAspect;
    }

    const dx = (size - drawW) / 2;
    const dy = (size - drawH) / 2;
    ctx.drawImage(image, dx, dy, drawW, drawH);

    const texture = new THREE.CanvasTexture(canvas);
    texture.colorSpace = THREE.SRGBColorSpace;
    texture.wrapS = THREE.ClampToEdgeWrapping;
    texture.wrapT = THREE.ClampToEdgeWrapping;
    texture.center.set(0.5, 0.5);
    texture.flipY = false;
    texture.needsUpdate = true;
    return texture;
  } finally {
    URL.revokeObjectURL(imageUrl);
  }
}
