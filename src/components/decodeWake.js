// Decoding a Retina image can take longer than one display frame. Hand the
// bitmap over without copying the pixels or holding up the camera clock.
self.onmessage = async ({ data: { index, blob } }) => {
  try {
    const image = await createImageBitmap(blob);
    self.postMessage({ index, image }, [image]);
  } catch {
    self.postMessage({ index });
  }
};
