import crypto from "crypto";
import redis from "../config/redisClient.js";

const QR_EXPIRY_SECONDS =  Number(process.env.PATIENT_QR_EXPIRES);

export const generatePatientQrSession = async (
  patientId
) => {
  const qrSessionId = crypto.randomUUID();

  await redis.set(
    `patient_qr:${qrSessionId}`,
    JSON.stringify({
      patientId,
    }),
    {
      ex: QR_EXPIRY_SECONDS,
    }
  );

  return qrSessionId;
};

export const verifyPatientQrSession = async (
  qrSessionId
) => {
  const key = `patient_qr:${qrSessionId}`;

  const session = await redis.get(key);

  if (!session) {
    throw new Error("QR expired or invalid");
  }

  const parsed =
    typeof session === "string"
      ? JSON.parse(session)
      : session;

  // delete immediately after successful read
  await redis.del(key);

  return {
    patientId: parsed.patientId,
  };
};