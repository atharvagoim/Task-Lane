const SIZE = 256;
const MAX_LENGTH = 45_000; // The API accepts requests up to 50 kB.

// Crops a picture to a centred square and returns it as a small base64 JPEG.
// Redrawing it also removes hidden details such as the location it was taken.
export async function shrinkPhoto(file) {
  const picture = await createImageBitmap(file).catch(() => {
    throw new Error('This file could not be opened as a picture. Try a JPG or PNG.');
  });
  const side = Math.min(picture.width, picture.height);
  const canvas = document.createElement('canvas');
  canvas.width = SIZE;
  canvas.height = SIZE;
  const context = canvas.getContext('2d');
  context.fillStyle = '#fff'; // behind see-through pictures
  context.fillRect(0, 0, SIZE, SIZE);
  context.imageSmoothingQuality = 'high';
  context.drawImage(picture, (picture.width - side) / 2, (picture.height - side) / 2, side, side, 0, 0, SIZE, SIZE);
  picture.close();

  for (const quality of [0.9, 0.75, 0.6, 0.45, 0.3]) {
    const image = canvas.toDataURL('image/jpeg', quality).split(',')[1];
    if (image.length <= MAX_LENGTH) return image;
  }
  throw new Error('This picture is too detailed to use. Please try another one.');
}
