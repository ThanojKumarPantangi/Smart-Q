import {
  recordStockMovement,
  createInventoryBatch,
} from "../../services/medicines/inventory.service.js";

export const recordStockMovementController = async (
  req,
  res
) => {
  try {
    const {
      inventoryId,
      type,
      quantity,
      adjustmentType,
      patient,
      notes,
    } = req.body;

    const result = await recordStockMovement({
      inventoryId,
      type,
      quantity: Number(quantity),
      adjustmentType,
      patient,
      notes,
      performedBy: req.user.id,
    });

    return res.status(200).json({
      success: true,
      message: "Stock updated successfully",
      data: result,
    });
  } catch (error) {
    return res.status(400).json({
      success: false,
      message: error.message,
    });
  }
};

export const createInventoryBatchController = async (req, res) => {
  try {
    const {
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
    } = req.body;

    const inventory = await createInventoryBatch({
      medicine,
      variant,
      batchNumber,
      quantityInStock: Number(quantityInStock),
      purchasePrice: Number(purchasePrice),
      sellingPrice: Number(sellingPrice),
      expiryDate,
      supplier,
      location,
      reorderLevel,
      performedBy: req.user.id,
    });

    return res.status(201).json({
      success: true,
      message: "Inventory batch created successfully",
      data: inventory,
    });
  } catch (error) {
    return res.status(400).json({
      success: false,
      message: error.message,
    });
  }
};