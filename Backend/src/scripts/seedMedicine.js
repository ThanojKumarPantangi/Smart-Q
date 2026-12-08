import mongoose from "mongoose";
import Medicine from "../models/medicines/medicine.model.js";

const GENERIC_MASTER = {
  "Analgesic / Antipyretic": [
    "Paracetamol",
    "Ibuprofen",
    "Diclofenac",
    "Aceclofenac",
    "Naproxen",
    "Tramadol",
    "Ketorolac",
    "Mefenamic Acid",
  ],

  Antibiotic: [
    "Amoxicillin",
    "Azithromycin",
    "Ciprofloxacin",
    "Levofloxacin",
    "Doxycycline",
    "Cefixime",
    "Ceftriaxone",
    "Clarithromycin",
    "Metronidazole",
    "Linezolid",
  ],

  Antidiabetic: [
    "Metformin",
    "Glimepiride",
    "Gliclazide",
    "Sitagliptin",
    "Vildagliptin",
    "Empagliflozin",
    "Insulin Regular",
    "Insulin Glargine",
  ],

  Cardiovascular: [
    "Amlodipine",
    "Telmisartan",
    "Losartan",
    "Atorvastatin",
    "Rosuvastatin",
    "Clopidogrel",
    "Aspirin",
    "Metoprolol",
    "Carvedilol",
    "Furosemide",
  ],

  Gastrointestinal: [
    "Omeprazole",
    "Pantoprazole",
    "Rabeprazole",
    "Ranitidine",
    "Domperidone",
    "Ondansetron",
    "Lactulose",
  ],

  Respiratory: [
    "Salbutamol",
    "Budesonide",
    "Montelukast",
    "Levocetirizine",
    "Cetirizine",
    "Theophylline",
  ],

  Psychiatric: [
    "Sertraline",
    "Fluoxetine",
    "Escitalopram",
    "Alprazolam",
    "Clonazepam",
    "Olanzapine",
    "Risperidone",
  ],
};

const FORM_CONFIG = {
  Tablet: {
    strengths: ["250 mg", "500 mg", "650 mg"],
    dosages: ["1 Tablet", "2 Tablets"],
  },

  Capsule: {
    strengths: ["250 mg", "500 mg"],
    dosages: ["1 Capsule", "2 Capsules"],
  },

  Syrup: {
    strengths: ["125 mg/5 ml", "250 mg/5 ml"],
    dosages: ["2.5 ml", "5 ml", "10 ml"],
  },

  Injection: {
    strengths: ["50 mg", "100 mg", "500 mg"],
    dosages: ["1 Injection", "2 ml", "5 ml"],
  },
};

function randomItem(arr) {
  return arr[Math.floor(Math.random() * arr.length)];
}

function createVariants() {
  const variants = [];
  const forms = Object.keys(FORM_CONFIG);

  const variantCount = 2 + Math.floor(Math.random() * 3); // 2-4 variants

  for (let i = 0; i < variantCount; i++) {
    const form = randomItem(forms);

    variants.push({
      form,
      strength: randomItem(FORM_CONFIG[form].strengths),
      defaultDosage: randomItem(FORM_CONFIG[form].dosages),
    });
  }

  return variants;
}

async function seedMedicines() {
  try {
    await mongoose.connect(process.env.MONGO_URI);

    console.log("âœ… Connected to MongoDB");

    // Delete all existing medicines
    const deleted = await Medicine.deleteMany({});
    console.log(`ðŸ—‘ï¸ Deleted ${deleted.deletedCount} existing medicines`);

    const medicines = [];

    for (const category in GENERIC_MASTER) {
      for (const drug of GENERIC_MASTER[category]) {
        medicines.push({
          name: drug,
          genericName: drug,
          category,
          variants: createVariants(),
          isActive: true,
        });
      }
    }

    await Medicine.insertMany(medicines);

    console.log(`âœ… Inserted ${medicines.length} medicines`);
    console.log("ðŸŽ‰ Medicine seeding completed");
  } catch (error) {
    console.error("âŒ Seeding failed");
    console.error(error);
  } finally {
    await mongoose.disconnect();
    console.log("ðŸ”Œ MongoDB disconnected");
  }
}

seedMedicines();