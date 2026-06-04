import crypto from "crypto";
import QRCode from "qrcode";

import Visit from "../../models/visit.model.js";
import redis from "../../config/redisClient.js";

const TOKEN_TTL = 60 * 15; // 15 minutes

function generateToken() {
  return crypto.randomBytes(32).toString("hex");
}

function generateFallbackCode() {
  return Math.floor(
    100000 + Math.random() * 900000
  ).toString();
}

export const generatePharmacyAccess = async (visitId) => {
  const visit = await Visit.findById(visitId);

  if (!visit) {
    throw new Error("Visit not found");
  }

  const visitKey = `smartq:pharmacy:visit:${visitId}`;

  // Return existing active access if present
  const existing = await redis.get(visitKey);

  if (existing) {
    const qrImage = await QRCode.toDataURL(
      `PHARMACY_QR:${existing.token}`
    );

    return {
      code: existing.code,
      expiresIn: TOKEN_TTL,
      qrImage,
    };
  }

  const token = generateToken();
  const code = generateFallbackCode();

  // Token lookup
  await redis.set(
    `smartq:pharmacy:token:${token}`,
    {
      visitId,
    },
    {
      ex: TOKEN_TTL,
    }
  );

  // Fallback code lookup
  await redis.set(
    `smartq:pharmacy:code:${code}`,
    {
      visitId,
    },
    {
      ex: TOKEN_TTL,
    }
  );

  const response = {
    token,
    code,
    expiresIn: TOKEN_TTL,
  };

  // Visit -> active access mapping
  await redis.set(
    visitKey,
    response,
    {
      ex: TOKEN_TTL,
    }
  );

  const qrImage = await QRCode.toDataURL(
    `PHARMACY_QR:${token}`
  );

  return {
    code,
    expiresIn: TOKEN_TTL,
    qrImage,
  };
};

export const getVisitByToken = async (token) => {
  const data = await redis.get(
    `smartq:pharmacy:token:${token}`
  );

  if (!data) {
    throw new Error("QR expired or invalid");
  }

  const { visitId } = data;

  const visit = await Visit.findById(visitId)
    .populate("patient", "name")
    .populate("doctor", "name");

  if (!visit) {
    throw new Error("Visit not found");
  }

  return {
    patient: {
      name: visit.patient.name,
    },

    doctor: {
      name: visit.doctor.name,
    },

    diagnosis: visit.diagnosis,

    followUpDate: visit.followUpDate,

    prescriptions: visit.prescriptions.map((p) => ({
      medicineName: p.medicineName,
      form: p.form,
      strength: p.strength,
      dosage: p.dosage,
      frequency: p.frequency,
      duration: p.duration,
      instructions: p.instructions,
    })),
  };
};

export const getVisitByCode = async (code) => {
  const data = await redis.get(
    `smartq:pharmacy:code:${code}`
  );

  if (!data) {
    throw new Error("Code expired or invalid");
  }

  const { visitId } = data;

  const visit = await Visit.findById(visitId)
    .populate("patient", "name")
    .populate("doctor", "name");


  if (!visit) {
    throw new Error("Visit not found");
  }

  return {
    patient: {
      name: visit.patient.name,
    },

    doctor: {
      name: visit.doctor.name,
    },

    diagnosis: visit.diagnosis,

    followUpDate: visit.followUpDate,

    prescriptions: visit.prescriptions.map((p) => ({
      medicineName: p.medicineName,
      form: p.form,
      strength: p.strength,
      dosage: p.dosage,
      frequency: p.frequency,
      duration: p.duration,
      instructions: p.instructions,
    })),
  };
};

export const completePurchase = async (token) => {
  const tokenData = await redis.get(
    `smartq:pharmacy:token:${token}`
  );

  if (!tokenData) {
    throw new Error("QR expired or invalid");
  }

  const { visitId } = tokenData;

  const visitKey = `smartq:pharmacy:visit:${visitId}`;

  const visitAccess = await redis.get(visitKey);

  if (!visitAccess) {
    throw new Error("Session expired");
  }

  // remove old token
  await redis.del(
    `smartq:pharmacy:token:${visitAccess.token}`
  );

  // remove old code
  await redis.del(
    `smartq:pharmacy:code:${visitAccess.code}`
  );

  // remove visit mapping
  await redis.del(visitKey);

  return {
    success: true,
    message: "Purchase completed successfully"
  };
};