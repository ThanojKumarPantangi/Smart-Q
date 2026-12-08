import React, { useState } from "react";
import { motion } from "framer-motion";
import {
  Pill,
  User,
  Stethoscope,
  Calendar,
  Activity,
  Clock,
  AlertCircle,
  Minus,
  Plus,
  QrCode,
  Search,
  ClipboardList,
  X,
  Loader2 // Added Loader for the search bar
} from "lucide-react";

import QRScanner from "../../components/QRScanner/QRScanner.jsx";
import { getVisitPrescriptionApi, createPharmacyOrderApi } from "../../api/pharmacy.api.js";
import { showToast } from "../../utils/toastBus.js"; // Imported your toast utility

const containerVariants = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: { staggerChildren: 0.1 },
  },
};

const itemVariants = {
  hidden: { opacity: 0, y: 20 },
  show: {
    opacity: 1,
    y: 0,
    transition: {
      type: "spring",
      stiffness: 300,
      damping: 24,
    },
  },
};

export default function PharmacyDashboard() {
  const calculateRequiredQty = (med) => {
    const dosage = parseInt(med.dosage) || 1;
    const dailyFrequency = med.frequency
      .split("-")
      .reduce((sum, value) => sum + Number(value || 0), 0);
    const duration = parseInt(med.duration) || 1;
    return dosage * dailyFrequency * duration;
  };

  const getMaxPurchasableQty = (med) => {
    const required = calculateRequiredQty(med);
    return med.available ? Math.min(required, med.stockQuantity) : 0;
  };

  // --- Dynamic Dashboard State ---
  const [dashboardData, setDashboardData] = useState(null);
  const [purchasedQuantities, setPurchasedQuantities] = useState([]);

  // --- Search & Scanner State ---
  const [manualId, setManualId] = useState("");
  const [showScanner, setShowScanner] = useState(false);
  const [isScanning, setIsScanning] = useState(false);
  const [scanError, setScanError] = useState("");
  const [activePrescriptionId, setActivePrescriptionId] = useState(null);

  // --- Fetch Handler ---
  const handleFetchPrescription = async (identifier) => {
    if (!identifier || identifier.trim() === "") return;

    setIsScanning(true);
    setScanError("");
    showToast({ type: "info", message: "Fetching Prescription" });

    try {
      const response = await getVisitPrescriptionApi(identifier);
      const newData = response?.data?.data || response?.data || response;

      setDashboardData(newData);
      setActivePrescriptionId(identifier);
      setPurchasedQuantities(
        newData.prescriptions.map((med) => getMaxPurchasableQty(med))
      );

      showToast({ type: "success", message: "Prescription loaded successfully!" });

      setShowScanner(false);
      setManualId("");
    } catch (err) {
      const message = err?.response?.data?.message || err?.message || "Invalid ID or Prescription not found.";
      
      setScanError(message);

      showToast({ type: "error", message });
    } finally {
      setIsScanning(false);
    }
  };

  const completePurchase = async () => {
    if (!activePrescriptionId || !dashboardData) return;

    // Mapping items to match the PharmacyOrder schema:
    // Backend expects: inventory (id), medicine (id), medicineName, quantity, unitPrice, totalPrice
    const orderItems = dashboardData.prescriptions
      .map((med, index) => {
        const qty = purchasedQuantities[index] || 0;
        if (qty <= 0) return null;

        return {
          inventory: med.inventoryId, // Maps to schema.inventory
          medicine: med.medicineId,   // Maps to schema.medicine
          medicineName: med.medicineName,
          quantity: qty,
          unitPrice: med.sellingPrice,
          totalPrice: qty * med.sellingPrice
        };
      })
      .filter((item) => item !== null);

    const orderPayload = {
      token: activePrescriptionId,
      patient: dashboardData.patient._id,
      visit: dashboardData.visitId,
      items: orderItems,
      totalAmount: orderItems.reduce((sum, item) => sum + item.totalPrice, 0),
    };

    try {
      showToast({ type: "info", message: "Processing order..." });
      await createPharmacyOrderApi(orderPayload);
      showToast({ type: "success", message: "Order placed successfully!" });
      handleClearData();
    } catch (error) {
      console.error("Order failed:", error);
      showToast({ 
        type: "error", 
        message: error?.response?.data?.message || "Failed to place order." 
      });
    }
  };

  // --- Clear Data Handler ---
  const handleClearData = () => {
    setDashboardData(null);
    setPurchasedQuantities([]);
    setManualId("");
    setActivePrescriptionId(null);
  };

  const updateQuantity = (index, delta) => {
    setPurchasedQuantities((prev) => {
      const updated = [...prev];
      const maxQty = getMaxPurchasableQty(dashboardData.prescriptions[index]);

      updated[index] = Math.max(0, Math.min(maxQty, updated[index] + delta));
      return updated;
    });
  };

  const skipMedicine = (index) => {
    setPurchasedQuantities((prev) => {
      const updated = [...prev];
      updated[index] = 0;
      return updated;
    });
  };

  const restoreMedicine = (index) => {
    setPurchasedQuantities((prev) => {
      const updated = [...prev];
      updated[index] = getMaxPurchasableQty(dashboardData.prescriptions[index]);
      return updated;
    });
  };

  const getStatus = (required, purchased, med) => {
    if (!med.available || med.stockQuantity === 0) {
      return {
        label: "Out of Stock",
        badge: "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400",
        card: "bg-red-50/30 border-red-200 dark:bg-red-900/10 dark:border-red-800/30 opacity-75",
      };
    }

    if (purchased === 0) {
      return {
        label: "Not Purchased",
        badge: "bg-gray-100 text-gray-600 dark:bg-gray-800 dark:text-gray-400",
        card: "bg-gray-50 border-gray-200 dark:bg-gray-900/30 dark:border-gray-700",
      };
    }

    if (purchased < required) {
      return {
        label: "Partial Purchase",
        badge: "bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400",
        card: "bg-amber-50 border-amber-200 dark:bg-amber-900/10 dark:border-amber-800/30",
      };
    }

    return {
      label: "Complete",
      badge: "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400",
      card: "bg-emerald-50/50 border-emerald-200 dark:bg-emerald-900/10 dark:border-emerald-800/30",
    };
  };

  const selectedItems = purchasedQuantities.filter((qty) => qty > 0).length;
  const canProcessOrder = selectedItems > 0 && dashboardData !== null;

  // Calculate total price based on selected quantities
  const totalOrderValue = purchasedQuantities.reduce((total, qty, index) => {
    if (!dashboardData?.prescriptions?.[index]) return total;
    return total + qty * dashboardData.prescriptions[index].sellingPrice;
  }, 0);

  const formattedDate = dashboardData?.followUpDate
    ? new Date(dashboardData.followUpDate).toLocaleDateString("en-US", {
        weekday: "short",
        month: "short",
        day: "numeric",
        year: "numeric",
      })
    : "N/A";

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950 text-gray-800 dark:text-gray-200 p-4 md:p-8 transition-colors duration-300 relative">
      <div className="max-w-5xl mx-auto space-y-6">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex flex-col lg:flex-row lg:items-center justify-between gap-4"
        >
          <div>
            <h1 className="text-3xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-blue-600 to-indigo-600 dark:from-blue-400 dark:to-indigo-400">
              Active Prescription
            </h1>
            <p className="text-gray-500 dark:text-gray-400 mt-1 flex items-center gap-2">
              <Clock className="w-4 h-4" />
              Ready for Dispensing
            </p>
          </div>

          <div className="flex flex-col sm:flex-row items-center gap-3">
            {/* Conditional Clear Button */}
            {dashboardData && (
              <button
                onClick={handleClearData}
                disabled={isScanning}
                className="w-full sm:w-auto px-5 py-2.5 rounded-full font-medium flex items-center justify-center gap-2 transition-all duration-300 border border-gray-300 dark:border-gray-700 text-gray-700 dark:text-gray-300 hover:bg-red-50 hover:text-red-600 hover:border-red-200 dark:hover:bg-red-900/20 dark:hover:text-red-400 disabled:opacity-50"
                title="Clear current prescription"
              >
                <X className="w-5 h-5" />
                Clear
              </button>
            )}

            <button
              disabled={!canProcessOrder || isScanning}
              onClick={completePurchase}
              className={`w-full sm:w-auto px-6 py-2.5 rounded-full font-medium flex items-center justify-center gap-2 transition-all duration-300 shadow-lg whitespace-nowrap ${
                canProcessOrder && !isScanning
                  ? "bg-blue-600 hover:bg-blue-700 text-white shadow-blue-500/25"
                  : "bg-gray-300 dark:bg-gray-800 text-gray-500 cursor-not-allowed"
              }`}
            >
              <Pill className="w-5 h-5" />
              {canProcessOrder
                ? `Process Order • ₹${totalOrderValue}`
                : "No Medicines Selected"}
            </button>
          </div>
        </motion.div>

        {/* Search & Scanner */}
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex flex-col sm:flex-row items-center gap-3 bg-white/60 dark:bg-gray-900/40 backdrop-blur-md border border-gray-200 dark:border-gray-800 p-2.5 rounded-2xl shadow-sm"
        >
          <div className="relative flex-1 flex items-center w-full">
     
            <Search className="absolute left-3 w-5 h-5 text-gray-400" />
            <input
              type="text"
              placeholder="Search or enter Prescription ID..."
              value={manualId}
              onChange={(e) => setManualId(e.target.value)}
              disabled={isScanning}
              onKeyDown={(e) => {
                if (e.key === "Enter" && !isScanning) handleFetchPrescription(manualId);
              }}
              className="w-full py-2 pl-10 pr-4 bg-transparent border-none focus:outline-none focus:ring-0 text-sm text-gray-900 dark:text-white placeholder-gray-400 disabled:opacity-50"
            />
          </div>
          
          <div className="hidden sm:block w-[1px] h-8 bg-gray-200 dark:bg-gray-700"></div>
          
          <button
            disabled={isScanning}
            onClick={() => {
              setScanError("");
              setShowScanner(true);
            }}
            className="w-full sm:w-auto px-6 py-2 flex items-center justify-center gap-2 text-sm font-semibold rounded-xl bg-blue-50 text-blue-600 dark:bg-blue-900/30 dark:text-blue-400 hover:bg-blue-100 dark:hover:bg-blue-900/50 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isScanning ? (
              <Loader2 className="w-5 h-5 animate-spin" />
            ) : (
              <QrCode className="w-5 h-5" />
            )}
            <span>Scan QR</span>
          </button>
        </motion.div>

        {/* Conditional Rendering: Only show if data exists */}
        {dashboardData ? (
          <>
            {/* Info Cards */}
            <motion.div
              variants={containerVariants}
              initial="hidden"
              animate="show"
              className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mt-6"
            >
              <InfoCard icon={<User />} label="Patient" value={dashboardData.patient?.name || "N/A"} />
              <InfoCard icon={<Stethoscope />} label="Prescribed By" value={`Dr. ${dashboardData.doctor?.name || "N/A"}`} />
              <InfoCard icon={<Activity />} label="Diagnosis" value={dashboardData.diagnosis || "N/A"} alert />
              <InfoCard icon={<Calendar />} label="Follow-up" value={formattedDate} />
            </motion.div>

            {/* Medicines List */}
            <motion.div variants={containerVariants} initial="hidden" animate="show" className="space-y-4">
              <h2 className="text-xl font-semibold text-gray-700 dark:text-gray-300 pt-4 flex items-center gap-2">
                <Pill className="w-6 h-6 text-indigo-500" />
                Medications to Purchase
              </h2>

              {dashboardData.prescriptions?.map((med, index) => {
                const requiredQty = calculateRequiredQty(med);
                const purchasedQty = purchasedQuantities[index] || 0;
                const maxPurchasable = getMaxPurchasableQty(med);
                const status = getStatus(requiredQty, purchasedQty, med);
                const isOutOfStock = !med.available || med.stockQuantity === 0;

                return (
                  <motion.div
                    key={index}
                    variants={itemVariants}
                    className={`relative overflow-hidden backdrop-blur-md border rounded-2xl p-5 transition-all duration-300 ${status.card}`}
                  >
                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-5">
                      {/* Left */}
                      <div className="flex items-start gap-4 flex-1">
                        <div>
                          <h3 className="text-lg font-bold text-gray-900 dark:text-gray-100 flex items-center gap-2">
                            {med.medicineName}
                            <span className="text-sm font-normal text-gray-500 dark:text-gray-400">
                              {med.strength}
                            </span>
                          </h3>

                          <p className="text-sm text-gray-500 dark:text-gray-400 mt-1 flex items-center gap-2">
                            <span className="bg-gray-100 dark:bg-gray-800 px-2 py-0.5 rounded-md text-xs font-medium">
                              {med.form}
                            </span>
                            • {med.dosage}
                          </p>

                          <div className="flex flex-wrap items-center gap-2 mt-3">
                            <span className="text-xs font-medium px-2 py-1 rounded-md bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-400">
                              ₹{med.sellingPrice} / unit
                            </span>
                            <span className="text-xs font-medium px-2 py-1 rounded-md bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400">
                              Required: {requiredQty}
                            </span>
                            <span className="text-xs font-medium px-2 py-1 rounded-md bg-indigo-100 text-indigo-700 dark:bg-indigo-900/30 dark:text-indigo-400">
                              Purchased: {purchasedQty}
                            </span>
                            <span className={`text-xs font-semibold px-3 py-1 rounded-full ${status.badge}`}>
                              {status.label}
                            </span>
                            {!isOutOfStock && (
                              <span className="text-xs font-medium px-2 py-1 rounded-md bg-emerald-50 text-emerald-600 dark:bg-emerald-900/20 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-800/50">
                                In Stock: {med.stockQuantity}
                              </span>
                            )}
                          </div>
                        </div>
                      </div>

                      {/* Quantity Controls & Line Total */}
                      <div className="flex flex-col items-center gap-3">
                        <div className="flex items-center gap-3">
                          <button
                            onClick={() => updateQuantity(index, -1)}
                            disabled={isOutOfStock}
                            className="w-10 h-10 rounded-xl border border-gray-300 dark:border-gray-700 flex items-center justify-center hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                          >
                            <Minus className="w-4 h-4" />
                          </button>

                          <div className="min-w-[70px] text-center">
                            <input
                              type="number"
                              min={0}
                              max={maxPurchasable}
                              value={purchasedQty}
                              disabled={isOutOfStock}
                              onChange={(e) => {
                                const value = Number(e.target.value);
                                setPurchasedQuantities((prev) => {
                                  const updated = [...prev];
                                  updated[index] = Math.max(0, Math.min(maxPurchasable, value || 0));
                                  return updated;
                                });
                              }}
                              className="w-[70px] text-center text-2xl font-bold bg-transparent border-0 outline-none [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none disabled:opacity-50"
                            />
                            <div className="text-xs text-gray-500">Qty</div>
                          </div>

                          <button
                            onClick={() => updateQuantity(index, 1)}
                            disabled={purchasedQty >= maxPurchasable || isOutOfStock}
                            className="w-10 h-10 rounded-xl border border-gray-300 dark:border-gray-700 flex items-center justify-center hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                          >
                            <Plus className="w-4 h-4" />
                          </button>
                        </div>

                        {!isOutOfStock && (
                          <div className="text-sm font-bold text-gray-700 dark:text-gray-300">
                            Total: ₹{purchasedQty * med.sellingPrice}
                          </div>
                        )}

                        {!isOutOfStock && (
                          purchasedQty > 0 ? (
                            <button
                              onClick={() => skipMedicine(index)}
                              className="text-xs px-3 py-1.5 rounded-lg bg-red-100 text-red-700 hover:bg-red-200 dark:bg-red-900/20 dark:text-red-400 dark:hover:bg-red-900/40 transition-colors"
                            >
                              Skip Medicine
                            </button>
                          ) : (
                            <button
                              onClick={() => restoreMedicine(index)}
                              className="text-xs px-3 py-1.5 rounded-lg bg-emerald-100 text-emerald-700 hover:bg-emerald-200 dark:bg-emerald-900/20 dark:text-emerald-400 dark:hover:bg-emerald-900/40 transition-colors"
                            >
                              Restore Full Qty
                            </button>
                          )
                        )}
                      </div>
                    </div>

                    {/* Prescription Details */}
                    <div className="grid grid-cols-2 md:grid-cols-3 gap-x-8 gap-y-3 text-sm mt-5 pt-4 border-t border-gray-200 dark:border-gray-800">
                      <div className="flex flex-col">
                        <span className="text-gray-400 dark:text-gray-500 text-xs uppercase tracking-wider font-semibold">
                          Frequency
                        </span>
                        <span className="font-medium">{med.frequency}</span>
                      </div>
                      <div className="flex flex-col">
                        <span className="text-gray-400 dark:text-gray-500 text-xs uppercase tracking-wider font-semibold">
                          Duration
                        </span>
                        <span className="font-medium">{med.duration} Days</span>
                      </div>
                      <div className="flex flex-col col-span-2 md:col-span-1">
                        <span className="text-gray-400 dark:text-gray-500 text-xs uppercase tracking-wider font-semibold">
                          Instructions
                        </span>
                        <span className="font-medium flex items-center gap-1">
                          <AlertCircle className="w-4 h-4" />
                          {med.instructions}
                        </span>
                      </div>
                    </div>
                  </motion.div>
                );
              })}
            </motion.div>
          </>
        ) : (
          /* Empty State Display */
          <motion.div 
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex flex-col items-center justify-center py-24 text-center"
          >
            <div className="p-6 bg-gray-100 dark:bg-gray-900/50 rounded-full mb-4">
              <ClipboardList className="w-12 h-12 text-gray-400 dark:text-gray-500" />
            </div>
            <h3 className="text-xl font-bold text-gray-800 dark:text-gray-200 mb-2">No Active Prescription</h3>
            <p className="text-gray-500 dark:text-gray-400 max-w-sm">
              Scan a patient&apos;s QR code or search by prescription ID to load medications for dispensing.
            </p>
          </motion.div>
        )}
      </div>

      {/* Embedded QR Scanner  */}
      {showScanner && (
        <QRScanner
          title="Scan Prescription QR"
          subtitle="Position the QR code inside the frame to load medications."
          onScan={handleFetchPrescription}
          onClose={() => setShowScanner(false)}
          isProcessing={isScanning}
          error={scanError}
        />
      )}
    </div>
  );
}

function InfoCard({ icon, label, value, alert }) {
  return (
    <motion.div
      variants={itemVariants}
      className="bg-white/60 dark:bg-gray-900/40 backdrop-blur-md border border-gray-200 dark:border-gray-800 rounded-2xl p-4 flex items-center gap-4 hover:bg-white/80 dark:hover:bg-gray-900/60 transition-colors"
    >
      <div
        className={`p-3 rounded-xl ${
          alert
            ? "bg-red-100 text-red-600 dark:bg-red-900/30 dark:text-red-400"
            : "bg-blue-100 text-blue-600 dark:bg-blue-900/30 dark:text-blue-400"
        }`}
      >
        {React.cloneElement(icon, {
          className: "w-6 h-6",
        })}
      </div>
      <div>
        <p className="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider">
          {label}
        </p>
        <p className="text-lg font-bold text-gray-800 dark:text-gray-200">
          {value}
        </p>
      </div>
    </motion.div>
  );
}