import mongoose from "mongoose";
import Inventory from "../../models/medicines/inventory.model.js";
import StockTransaction from "../../models/medicines/stockTransaction.model.js";

const INCREASE_TYPES = ["PURCHASE", "RETURN"];
const DECREASE_TYPES = ["SALE", "EXPIRED", "DAMAGED"];

export const recordStockMovement = async ({
  inventoryId,
  type,
  quantity,
  adjustmentType,
  patient = null,
  performedBy,
  notes = "",
}) => {
  const session = await mongoose.startSession();

  try {
    session.startTransaction();

    const inventory = await Inventory.findById(inventoryId).session(session);

    if (!inventory) {
      throw new Error("Inventory not found");
    }

    if (!inventory.isActive) {
      throw new Error("Inventory is inactive");
    }

    if (!quantity || quantity <= 0) {
      throw new Error("Quantity must be greater than 0");
    }

    const quantityBefore = inventory.quantityInStock;
    let quantityAfter;

    if (INCREASE_TYPES.includes(type)) {
      quantityAfter = quantityBefore + quantity;
    }

    else if (DECREASE_TYPES.includes(type)) {
      if (quantityBefore < quantity) {
        throw new Error("Insufficient stock");
      }

      quantityAfter = quantityBefore - quantity;
    }

    else if (type === "ADJUSTMENT") {
      if (!adjustmentType) {
        throw new Error(
          "adjustmentType is required for ADJUSTMENT"
        );
      }

      if (adjustmentType === "INCREASE") {
        quantityAfter = quantityBefore + quantity;
      }

      else if (adjustmentType === "DECREASE") {
        if (quantityBefore < quantity) {
          throw new Error("Insufficient stock");
        }

        quantityAfter = quantityBefore - quantity;
      }

      else {
        throw new Error("Invalid adjustmentType");
      }
    }

    else {
      throw new Error("Invalid transaction type");
    }

    inventory.quantityInStock = quantityAfter;

    await inventory.save({ session });

    const [transaction] = await StockTransaction.create(
      [
        {
          inventory: inventory._id,
          medicine: inventory.medicine,

          type,
          quantity,

          quantityBefore,
          quantityAfter,

          adjustmentType,

          purchasePrice: inventory.purchasePrice,
          sellingPrice: inventory.sellingPrice,

          patient,
          performedBy,
          notes,
        },
      ],
      { session }
    );

    await session.commitTransaction();

    return {
      inventory,
      transaction,
    };
  } catch (error) {
    await session.abortTransaction();
    throw error;
  } finally {
    session.endSession();
  }
};

export const createInventoryBatch = async ({
  medicine,
  variant,
  batchNumber,
  quantityInStock,
  purchasePrice,
  sellingPrice,
  expiryDate,
  supplier,
  location,
  reorderLevel = 20,
  performedBy,
}) => {
  const session = await mongoose.startSession();

  try {
    session.startTransaction();

    const existingBatch = await Inventory.findOne({
      medicine,
      batchNumber,
    }).session(session);

    if (existingBatch) {
      throw new Error("Batch already exists");
    }

    const [inventory] = await Inventory.create(
      [
        {
          medicine,
          variant,
          batchNumber,
          quantityInStock,
          purchasePrice,
          sellingPrice,
          expiryDate,
          supplier,
          location,
          reorderLevel,
        },
      ],
      { session }
    );

    await StockTransaction.create(
      [
        {
          inventory: inventory._id,
          medicine,

          type: "PURCHASE",

          quantity: quantityInStock,

          quantityBefore: 0,
          quantityAfter: quantityInStock,

          purchasePrice,
          sellingPrice,

          performedBy,

          notes: "Initial batch creation",
        },
      ],
      { session }
    );

    await session.commitTransaction();

    return inventory;
  } catch (error) {
    await session.abortTransaction();
    throw error;
  } finally {
    session.endSession();
  }
};