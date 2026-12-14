/**
 * Center-crops and compresses an optional user profile picture into a lightweight
 * JPEG data URL (< 64KB) so it stores safely in Firestore alongside profile cards.
 */
export async function compressProfileAvatarFile(file: File): Promise<string> {
  if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
    throw new Error('Please choose a JPEG, PNG, or WebP photo for your profile picture.');
  }
  if (file.size > 10 * 1024 * 1024) {
    throw new Error('Selected profile image is too large (max 10MB).');
  }

  const rawDataUrl = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(new Error('Could not read the selected image file.'));
    reader.readAsDataURL(file);
  });

  return new Promise<string>((resolve, reject) => {
    const img = new Image();
    img.onload = () => {
      const side = Math.min(img.width, img.height);
      const sx = Math.max(0, Math.floor((img.width - side) / 2));
      const sy = Math.max(0, Math.floor((img.height - side) / 2));

      const tryRender = (sizePx: number, quality: number): string => {
        const canvas = document.createElement('canvas');
        canvas.width = sizePx;
        canvas.height = sizePx;
        const ctx = canvas.getContext('2d');
        if (!ctx) throw new Error('Canvas unavailable in this browser.');
        ctx.fillStyle = '#0f172a';
        ctx.fillRect(0, 0, sizePx, sizePx);
        ctx.drawImage(img, sx, sy, side, side, 0, 0, sizePx, sizePx);
        return canvas.toDataURL('image/jpeg', quality);
      };

      try {
        let out = tryRender(160, 0.78);
        if (out.length > 60_000) out = tryRender(140, 0.68);
        if (out.length > 60_000) out = tryRender(112, 0.56);
        if (out.length > 64_000) {
          reject(new Error('Profile photo could not be compressed under the 64KB limit. Please try another photo.'));
          return;
        }
        resolve(out);
      } catch (err) {
        reject(err instanceof Error ? err : new Error('Failed to process profile picture.'));
      }
    };
    img.onerror = () => reject(new Error('Unable to decode the selected image file.'));
    img.src = rawDataUrl;
  });
}
