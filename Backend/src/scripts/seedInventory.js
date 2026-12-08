import mongoose from "mongoose";

import Medicine from "../models/medicines/medicine.model.js";
import Inventory from "../models/medicines/inventory.model.js";
import StockTransaction from "../models/medicines/stockTransaction.model.js";

function random(min, max) {
  return Math.floor(
    Math.random() * (max - min + 1)
  ) + min;
}

function randomFutureDate(
  minMonths = 6,
  maxMonths = 36
) {
  const date = new Date();

  date.setMonth(
    date.getMonth() +
      random(minMonths, maxMonths)
  );

  return date;
}

function generateBatchNumber(
  medicineName
) {
  const prefix = medicineName
    .replace(/[^A-Za-z]/g, "")
    .substring(0, 4)
    .toUpperCase();

  return `${prefix}-${Date.now()}-${random(
    100,
    999
  )}`;
}

async function seedInventory() {
  try {
    await mongoose.connect(
      process.env.MONGO_URI
    );

    console.log(
      "âœ… Connected to MongoDB"
    );

    await Inventory.deleteMany({});
    await StockTransaction.deleteMany(
      {}
    );

    console.log(
      "ðŸ—‘ï¸ Existing inventory deleted"
    );

    const medicines =
      await Medicine.find();

    if (!medicines.length) {
      throw new Error(
        "No medicines found. Run medicine seed first."
      );
    }

    const inventoryDocs = [];
    const transactionDocs = [];

    // Replace with actual admin/pharmacist user id
    const performedBy =
        "69a001b6beecde253943da70";

    for (const medicine of medicines) {
      const batchCount = random(1, 3);

      for (
        let batch = 0;
        batch < batchCount;
        batch++
      ) {
        const variant =
          medicine.variants[
            random(
              0,
              medicine.variants.length - 1
            )
          ];

        const quantityInStock =
          random(20, 500);

        const purchasePrice =
          random(5, 100);

        const sellingPrice =
          purchasePrice +
          random(2, 25);

        const inventory =
          new Inventory({
            medicine: medicine._id,

            variant: {
              form: variant.form,
              strength: variant.strength,
            },

            batchNumber:
              generateBatchNumber(
                medicine.name
              ),

            quantityInStock,

            purchasePrice,

            sellingPrice,

            expiryDate:
              randomFutureDate(),

            supplier:
              "Test Pharma Supplier",

            location: `Rack-${random(
              1,
              20
            )}`,

            reorderLevel:
              random(10, 30),

            isActive: true,
          });

        inventoryDocs.push(
          inventory
        );

        transactionDocs.push({
            inventory: inventory._id,

            medicine: medicine._id,

            type: "PURCHASE",

            quantity: quantityInStock,

            quantityBefore: 0,

            quantityAfter: quantityInStock,

            purchasePrice,

            sellingPrice,

            performedBy,

            notes: "Seed inventory stock",
        });
      }
    }

    await Inventory.insertMany(
      inventoryDocs
    );

    await StockTransaction.insertMany(
      transactionDocs
    );

    console.log(
      `âœ… Inserted ${inventoryDocs.length} inventory batches`
    );

    console.log(
      `âœ… Inserted ${transactionDocs.length} stock transactions`
    );

    console.log(
      "ðŸŽ‰ Inventory seeding completed"
    );
  } catch (error) {
    console.error(
      "âŒ Seeding failed"
    );
    console.error(error);
  } finally {
    await mongoose.disconnect();

    console.log(
      "ðŸ”Œ MongoDB disconnected"
    );
  }
}

seedInventory();