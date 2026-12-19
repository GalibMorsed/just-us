// Decode locally. Load the larger codecs only when native decoding fails.
export async function load(url) {
  const image = new Image();
  image.src = url;
  await image.decode();
  return image;
}

async function openBlob(blob) {
  const url = URL.createObjectURL(blob);
  try {
    return await load(url);
  } catch (error) {
    URL.revokeObjectURL(url);
    throw error;
  }
}

function encode(canvas, type) {
  return new Promise((resolve, reject) => {
    canvas.toBlob(blob => {
      canvas.width = canvas.height = 0;
      if (blob) resolve(blob);
      else reject(new Error("Image conversion failed"));
    }, type, .94);
  });
}

async function convertTiff(file) {
  const { default: tiff } = await import("../vendor/utif.js");
  const bytes = await file.arrayBuffer();
  const [page] = tiff.decode(bytes);
  const width = page.t256[0], height = page.t257[0];
  if (!(width > 0 && height > 0 && width * height <= 32000000))
    throw new Error("Invalid or oversized TIFF");
  tiff.decodeImage(bytes, page);
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const pixels = new Uint8ClampedArray(tiff.toRGBA8(page));
  canvas.getContext("2d").putImageData(new ImageData(pixels, width, height), 0, 0);
  return encode(canvas, "image/png");
}

export async function importPhoto(file) {
  const header = new Uint8Array(await file.slice(0, 16).arrayBuffer());
  const magic = String.fromCharCode(...header);
  let image, blob = file;
  try {
    image = await openBlob(file);
  } catch (error) {
    if (magic.slice(4, 8) === "ftyp" || /\.hei[cf]$/i.test(file.name)) {
      const { heicTo } = await import("../vendor/heic-to.js");
      blob = await heicTo({ blob: file, type: "image/jpeg", quality: .94 });
    } else if (/^(II\x2a\x00|MM\x00\x2a)/.test(magic)) {
      blob = await convertTiff(file);
    } else throw error;
    image = await openBlob(blob);
  }

  // Use file signatures because phone pickers can change formats or omit MIME types.
  const webFormat = magic.startsWith("\xff\xd8\xff") ? "jpg"
    : magic.startsWith("\x89PNG") ? "png"
    : magic.startsWith("GIF8") ? "gif"
    : magic.slice(8, 12) === "WEBP" ? "webp" : null;
  if (blob === file && !webFormat) {
    // Make even natively supported HEIC and other formats portable in exported albums.
    const canvas = document.createElement("canvas");
    try {
      const scale = Math.min(1, 4096 / Math.max(image.naturalWidth, image.naturalHeight));
      canvas.width = Math.max(1, Math.round(image.naturalWidth * scale));
      canvas.height = Math.max(1, Math.round(image.naturalHeight * scale));
      canvas.getContext("2d").drawImage(image, 0, 0, canvas.width, canvas.height);
      blob = await encode(canvas, /ftyp(hei|mif)/.test(magic) ? "image/jpeg" : "image/png");
    } finally {
      URL.revokeObjectURL(image.src);
    }
    image = await openBlob(blob);
  }
  const extension = blob === file ? webFormat : blob.type === "image/jpeg" ? "jpg" : "png";
  return { image, file: new File([blob], "photo." + extension, { type: blob.type }) };
}
