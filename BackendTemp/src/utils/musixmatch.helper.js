import crypto from "crypto";

const MXM_API_URL = "https://apic.musixmatch.com/ws/1.1/";
const MXM_APP_ID = "android-player-v1.0";
const MXM_SIGNATURE_SECRET =
  "mNdca@6W7TeEcFn6*3.s97sJ*yPMd";

export const MXM_USER_AGENT =
  "Dalvik/2.1.0 (Linux; U; Android 13; Pixel 6 Build/T3B2.230316.003)";

export const STATIC_ADV_ID =
  "12345678-1234-1234-1234-123456789abc";

export const TOKEN_CACHE_TIME =
  6 * 60 * 60 * 1000;

export const formatDateYYYYMMDD = (
  date = new Date()
) => {
  const y = date.getUTCFullYear();
  const m = String(date.getUTCMonth() + 1).padStart(2, "0");
  const d = String(date.getUTCDate()).padStart(2, "0");

  return `${y}${m}${d}`;
};

export const randomGuid = () =>
  Math.random().toString(16).substring(2, 18);

export const modelString = () =>
  "manufacturer/Google brand/Google model/Pixel 6";

export const createSignature = (url) => {
  const dateString = formatDateYYYYMMDD();

  const hmac = crypto.createHmac(
    "sha1",
    MXM_SIGNATURE_SECRET
  );

  hmac.update(url);
  hmac.update(dateString);

  return hmac.digest("base64") + "\n";
};

export const buildSignedUrl = (
  endpoint,
  params = {}
) => {
  const url = new URL(MXM_API_URL + endpoint);

  Object.entries({
    ...params,
    app_id: MXM_APP_ID,
    format: "json",
  }).forEach(([key, value]) => {
    url.searchParams.append(key, value);
  });

  const signature = createSignature(url.toString());

  url.searchParams.append(
    "signature",
    signature
  );

  url.searchParams.append(
    "signature_protocol",
    "sha1"
  );

  return url.toString();
};