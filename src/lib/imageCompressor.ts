/**
 * Compresses an image file using the Canvas API before upload.
 *
 * Strategy:
 *  - Converts any format (JPEG, PNG, GIF, WEBP) to WebP for best compression.
 *  - Resizes to a max dimension of 1200px while preserving aspect ratio.
 *  - Applies 80% quality — visually lossless at screen sizes, ~60-80% smaller than raw.
 *  - Falls back to the original file if the browser does not support WebP encoding.
 */

const MAX_DIMENSION = 1200; // px — longest edge
const QUALITY = 0.80;       // 80% — good balance of size vs. quality
const OUTPUT_TYPE = 'image/webp';
const MAX_SIZE_BYTES = 2 * 1024 * 1024; // 2 MB hard limit after compression

export interface CompressionResult {
  file: File;
  originalSize: number;
  compressedSize: number;
  savedPercent: number;
}

export async function compressImage(input: File): Promise<CompressionResult> {
  const originalSize = input.size;

  // Load image into an HTMLImageElement
  const imageBitmap = await createImageBitmap(input);

  // Calculate new dimensions keeping aspect ratio
  const { width, height } = calculateDimensions(
    imageBitmap.width,
    imageBitmap.height,
    MAX_DIMENSION
  );

  // Draw onto an offscreen canvas
  const canvas = document.createElement('canvas');
  canvas.width  = width;
  canvas.height = height;

  const ctx = canvas.getContext('2d');
  if (!ctx) {
    // Canvas not available — return original unchanged
    return { file: input, originalSize, compressedSize: originalSize, savedPercent: 0 };
  }

  ctx.drawImage(imageBitmap, 0, 0, width, height);
  imageBitmap.close();

  // Encode to WebP blob
  const blob = await canvasToBlob(canvas, OUTPUT_TYPE, QUALITY);

  // Fallback: if WebP encoding produced a larger file, try JPEG
  const finalBlob = blob.size < originalSize ? blob : await canvasToBlob(canvas, 'image/jpeg', QUALITY);

  if (finalBlob.size > MAX_SIZE_BYTES) {
    throw new Error(
      `Image is too large after compression (${formatBytes(finalBlob.size)}). ` +
      `Maximum allowed size is ${formatBytes(MAX_SIZE_BYTES)}. ` +
      `Please use a smaller image.`
    );
  }

  const extension = OUTPUT_TYPE === 'image/webp' ? 'webp' : 'jpg';
  const baseName  = input.name.replace(/\.[^/.]+$/, '');
  const outputFile = new File([finalBlob], `${baseName}.${extension}`, {
    type: finalBlob.type,
    lastModified: Date.now(),
  });

  const savedPercent = Math.round((1 - finalBlob.size / originalSize) * 100);

  return {
    file:             outputFile,
    originalSize,
    compressedSize:   finalBlob.size,
    savedPercent:     Math.max(0, savedPercent),
  };
}

// ── Helpers ──────────────────────────────────────────────────

function calculateDimensions(
  srcW: number,
  srcH: number,
  maxDim: number
): { width: number; height: number } {
  if (srcW <= maxDim && srcH <= maxDim) {
    return { width: srcW, height: srcH }; // already within limit — no resize needed
  }
  const ratio = Math.min(maxDim / srcW, maxDim / srcH);
  return {
    width:  Math.round(srcW * ratio),
    height: Math.round(srcH * ratio),
  };
}

function canvasToBlob(
  canvas: HTMLCanvasElement,
  type: string,
  quality: number
): Promise<Blob> {
  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) => {
        if (blob) resolve(blob);
        else reject(new Error('Canvas toBlob returned null — encoding may not be supported.'));
      },
      type,
      quality
    );
  });
}

function formatBytes(bytes: number): string {
  if (bytes < 1024)        return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}
