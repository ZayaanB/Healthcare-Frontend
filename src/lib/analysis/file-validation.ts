import type { ValidatedUpload } from '@/lib/analysis/types';

const PNG_SIGNATURE = [0x89, 0x50, 0x4e, 0x47];
const JPEG_SIGNATURE = [0xff, 0xd8, 0xff];

function getMaxUploadBytes() {
  const megabytes = Number(process.env.NEXT_PUBLIC_UPLOAD_MAX_MB ?? 15);
  return Number.isFinite(megabytes) ? megabytes * 1024 * 1024 : 15 * 1024 * 1024;
}

export async function validateUploadFile(file: File): Promise<ValidatedUpload> {
  const mimeType = file.type;
  if (!['image/png', 'image/jpeg'].includes(mimeType)) {
    throw new Error('Unsupported file type. Please upload a PNG or JPG image.');
  }

  if (file.size > getMaxUploadBytes()) {
    throw new Error('This image is too large for safe analysis. Please compress it or upload a smaller file.');
  }

  const signature = new Uint8Array(await file.slice(0, 8).arrayBuffer());
  const isPng = PNG_SIGNATURE.every((value, index) => signature[index] === value);
  const isJpeg = JPEG_SIGNATURE.every((value, index) => signature[index] === value);

  if (!isPng && !isJpeg) {
    throw new Error('The uploaded file does not look like a valid PNG or JPG image.');
  }

  const bitmap = await createImageBitmap(file);
  const previewUrl = URL.createObjectURL(file);
  const validated = {
    file,
    previewUrl,
    width: bitmap.width,
    height: bitmap.height,
    size: file.size,
    mimeType,
  };
  bitmap.close();
  return validated;
}
