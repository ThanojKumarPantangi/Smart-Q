export const getImageBySize = (url, size = "150x150") => {
  if (!url) return url;
  return url.replace("{size}", size);
};