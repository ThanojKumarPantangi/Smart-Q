export const normalizeThumbnail = (url) => {
  if (!url) return url;

  const match = url.match(/\d+x\d+/);
  return match ? url.replace(match[0], "{size}") : url;
};