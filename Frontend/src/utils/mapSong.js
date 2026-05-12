export const mapSong = (song) => ({
  id: song?.id,
  title: song?.title,
  thumbnail: song?.thumbnail,
  encryptedUrl: song?.encryptedUrl
});