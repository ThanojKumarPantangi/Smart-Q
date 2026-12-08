import mongoose from "mongoose";

const { Schema, model } = mongoose;

const stockTransactionSchema = new Schema(
  {
    inventory: {
      type: Schema.Types.ObjectId,
      ref: "Inventory",
      required: true,
    },

    medicine: {
      type: Schema.Types.ObjectId,
      ref: "Medicine",
      required: true,
    },

    type: {
      type: String,
      enum: [
        "PURCHASE",
        "SALE",
        "RETURN",
        "EXPIRED",
        "DAMAGED",
        "ADJUSTMENT",
      ],
      required: true,
    },

    quantity: {
      type: Number,
      required: true,
      min: 1,
    },

    quantityBefore: {
      type: Number,
      required: true,
      min: 0,
    },

    quantityAfter: {
      type: Number,
      required: true,
      min: 0,
    },

    adjustmentType: {
      type: String,
      enum: ["INCREASE", "DECREASE"],
    },

    purchasePrice: {
      type: Number,
      min: 0,
    },

    sellingPrice: {
      type: Number,
      min: 0,
    },

    patient: {
      type: Schema.Types.ObjectId,
      ref: "User",
    },

    performedBy: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    notes: {
      type: String,
      trim: true,
      maxlength: 500,
    },
  },
  {
    timestamps: true,
  }
);

stockTransactionSchema.index({ inventory: 1 });

stockTransactionSchema.index({ medicine: 1 });

stockTransactionSchema.index({ type: 1 });

stockTransactionSchema.index({ createdAt: -1 });

stockTransactionSchema.index({
  medicine: 1,
  createdAt: -1,
});

export default model("StockTransaction", stockTransactionSchema);