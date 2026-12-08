import mongoose from "mongoose";

const { Schema, model } = mongoose;

const inventorySchema = new Schema(
  {
    medicine: {
      type: Schema.Types.ObjectId,
      ref: "Medicine",
      required: true,
    },

    variant: {
      form: {
        type: String,
        required: true,
      },

      strength: {
        type: String,
        required: true,
      },
    },

    batchNumber: {
      type: String,
      required: true,
      trim: true,
    },

    quantityInStock: {
      type: Number,
      required: true,
      min: 0,
      default: 0,
    },

    reorderLevel: {
      type: Number,
      default: 20,
    },

    purchasePrice: {
      type: Number,
      required: true,
      min: 0,
    },

    sellingPrice: {
      type: Number,
      required: true,
      min: 0,
    },

    expiryDate: {
      type: Date,
      required: true,
    },

    supplier: {
      type: String,
      trim: true,
    },

    location: {
      type: String,
      trim: true,
    },

    isActive: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
  }
);

inventorySchema.index({ medicine: 1 });
inventorySchema.index({ expiryDate: 1 });
inventorySchema.index({ quantityInStock: 1 });

export default model("Inventory", inventorySchema);