type ImageCompressionOptions = {
  maxDimension?: number;
  quality?: number;
  maxDataUrlLength?: number;
};

export function compressImageFile(
  file: File,
  {
    maxDimension = 1280,
    quality = 0.76,
    maxDataUrlLength = 900_000,
  }: ImageCompressionOptions = {},
) {
  return new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    const image = new window.Image();

    reader.onerror = () => reject(new Error("We couldn’t read that image. Please choose another."));
    reader.onload = () => {
      if (typeof reader.result !== "string") {
        reject(new Error("We couldn’t read that image. Please choose another."));
        return;
      }

      image.onerror = () => reject(new Error("That file doesn’t look like a supported image."));
      image.onload = () => {
        const scale = Math.min(1, maxDimension / Math.max(image.naturalWidth, image.naturalHeight));
        const canvas = document.createElement("canvas");
        canvas.width = Math.max(1, Math.round(image.naturalWidth * scale));
        canvas.height = Math.max(1, Math.round(image.naturalHeight * scale));
        const context = canvas.getContext("2d");
        if (!context) {
          reject(new Error("We couldn’t prepare that image. Please choose another."));
          return;
        }

        context.fillStyle = "#ffffff";
        context.fillRect(0, 0, canvas.width, canvas.height);
        context.drawImage(image, 0, 0, canvas.width, canvas.height);
        const imageData = canvas.toDataURL("image/jpeg", quality);
        if (imageData.length > maxDataUrlLength) {
          reject(new Error("That image is too large to keep in this browser. Choose a smaller image."));
          return;
        }
        resolve(imageData);
      };
      image.src = reader.result;
    };
    reader.readAsDataURL(file);
  });
}
