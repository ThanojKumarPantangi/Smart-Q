import crypto from "crypto";
import QRCode from "qrcode";

import Visit from "../../models/visit/visit.model.js";
import redis from "../../config/redisClient.js";

import mongoose from "mongoose";
import Inventory from "../../models/medicines/inventory.model.js";
import StockTransaction from "../../models/medicines/stockTransaction.model.js";
import PharmacyOrder from "../../models/medicines/pharmacyOrder.model.js";


const TOKEN_TTL = 60 * 5; // 5 minutes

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

export const getVisitPrescription = async (identifier) => {
  
  let data = await redis.get(
    `smartq:pharmacy:token:${identifier}`
  );

  if (!data) {
    data = await redis.get(
      `smartq:pharmacy:code:${identifier}`
    );
  }

  if (!data) {
    throw new Error("QR/Code expired or invalid");
  }

  const { visitId } = data;

  const visit = await Visit.findById(visitId)
    .populate("patient", "name")
    .populate("doctor", "name");

  if (!visit) {
    throw new Error("Visit not found");
  }

  const medicineIds = visit.prescriptions
    .map((p) => p.medicine)
    .filter(Boolean);

  const inventories = await Inventory.find({
    medicine: { $in: medicineIds },
    isActive: true,
  }).lean();

  const inventoryMap = new Map();

  for (const inventory of inventories) {
    const key = inventory.medicine.toString();

    const existing = inventoryMap.get(key);

    if (
      !existing ||
      inventory.quantityInStock > existing.quantityInStock
    ) {
      inventoryMap.set(key, inventory);
    }
  }

  return {
    patient: {
      name: visit.patient.name,
      _id : visit.patient._id,
    },

    doctor: {
      name: visit.doctor.name,
    },

    visitId : visit._id,

    diagnosis: visit.diagnosis,

    followUpDate: visit.followUpDate,

    prescriptions: visit.prescriptions.map((p) => {
      const inventory = p.medicine
        ? inventoryMap.get(p.medicine.toString())
        : null;

      return {
        medicineId: p.medicine,

        medicineName: p.medicineName,

        form: p.form,

        strength: p.strength,

        dosage: p.dosage,

        frequency: p.frequency,

        duration: p.duration,

        instructions: p.instructions,

        available: !!inventory,

        stockQuantity:
          inventory?.quantityInStock ?? 0,

        sellingPrice:
          inventory?.sellingPrice ?? null,

        inventoryId:
          inventory?._id ?? null,
      };
    }),
  };
};

const completePurchase = async (identifier) => {
  
  if(!identifier?.trim()){
    throw new Error("Identifier is required");
  }

  let accessData = await redis.get(
    `smartq:pharmacy:token:${identifier}`
  );

  if (!accessData) {
    accessData = await redis.get(
      `smartq:pharmacy:code:${identifier}`
    );
  }

  if (!accessData) {
    throw new Error("QR expired or invalid");
  }

  const { visitId } = accessData;

  const visitKey = `smartq:pharmacy:visit:${visitId}`;

  const visitAccess = await redis.get(visitKey);

  if (!visitAccess) {
    throw new Error("Session expired");
  }

  // Remove active token
  if (visitAccess.token) {
    await redis.del(
      `smartq:pharmacy:token:${visitAccess.token}`
    );
  }

  // Remove active fallback code
  if (visitAccess.code) {
    await redis.del(
      `smartq:pharmacy:code:${visitAccess.code}`
    );
  }

  // Remove visit mapping
  await redis.del(visitKey);

  return {
    success: true,
    message: "Purchase completed successfully",
  };
};

export const createPharmacyOrder = async ({
  patient,
  visit,
  pharmacist,
  items,
  token,
}) => {
  const session = await mongoose.startSession();

  try {
    session.startTransaction();

    let totalAmount = 0;
    const orderItems = [];

    for (const item of items) {

      const inventory = await Inventory.findById(
        item.inventory
      ).session(session);

      if (!inventory) {
        throw new Error("Inventory not found");
      }

      if (inventory.quantityInStock < item.quantity) {
        throw new Error(
          `${inventory.batchNumber} has insufficient stock`
        );
      }

      const quantityBefore =
        inventory.quantityInStock;

      const quantityAfter =
        quantityBefore - item.quantity;

      inventory.quantityInStock =
        quantityAfter;

      await inventory.save({ session });

      const tx =
        await StockTransaction.create(
          [
            {
              inventory: inventory._id,
              medicine:
                inventory.medicine,

              type: "SALE",

              quantity: item.quantity,

              quantityBefore,
              quantityAfter,

              purchasePrice:
                inventory.purchasePrice,

              sellingPrice:
                inventory.sellingPrice,

              patient,

              performedBy:
                pharmacist,

              notes: "Medicine sold",
            },
          ],
          { session }
        );

      const itemTotal =
        inventory.sellingPrice *
        item.quantity;

      totalAmount += itemTotal;

      orderItems.push({
        inventory: inventory._id,
        medicine: inventory.medicine,
        medicineName:
          item.medicineName ||
          inventory.medicineName,

        quantity: item.quantity,

        unitPrice:
          inventory.sellingPrice,

        totalPrice: itemTotal,
      });

    }

    const [order] =
      await PharmacyOrder.create(
        [
          {
            patient,
            visit,
            pharmacist,
            items: orderItems,
            totalAmount,
          },
        ],
        { session }
      );

    await session.commitTransaction();

    try {

      await completePurchase(token);

    } catch (error) {
        // 
    }

    return order;
  } catch (error) {

    await session.abortTransaction();

    throw error;
  } finally {
    await session.endSession();
  }
};