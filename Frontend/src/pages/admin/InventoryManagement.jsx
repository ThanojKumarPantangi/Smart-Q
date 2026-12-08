import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  PackagePlus, 
  ArrowRightLeft, 
  Save, 
  AlertCircle,
  Pill,
  MapPin,
  Calendar,
  IndianRupee,
  Building2,
  FileText,
  User
} from 'lucide-react';

// --- Shared UI Components ---

const Input = ({ label, icon: Icon, ...props }) => (
  <div className="flex flex-col gap-1.5">
    <label className="text-sm font-medium text-gray-700 dark:text-gray-300">
      {label}
    </label>
    <div className="relative">
      {Icon && (
        <div className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 dark:text-gray-500">
          <Icon size={18} />
        </div>
      )}
      <input
        className={`w-full rounded-xl border border-gray-200 bg-white/50 px-4 py-2.5 text-sm transition-all placeholder:text-gray-400 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20 dark:border-gray-700 dark:bg-gray-900/50 dark:text-white dark:focus:border-blue-400 dark:focus:ring-blue-400/20 ${
          Icon ? 'pl-10' : ''
        }`}
        {...props}
      />
    </div>
  </div>
);

const Select = ({ label, icon: Icon, options, ...props }) => (
  <div className="flex flex-col gap-1.5">
    <label className="text-sm font-medium text-gray-700 dark:text-gray-300">
      {label}
    </label>
    <div className="relative">
      {Icon && (
        <div className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 dark:text-gray-500 z-10">
          <Icon size={18} />
        </div>
      )}
      <select
        className={`w-full appearance-none rounded-xl border border-gray-200 bg-white/50 px-4 py-2.5 text-sm transition-all focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20 dark:border-gray-700 dark:bg-gray-900/50 dark:text-white dark:focus:border-blue-400 dark:focus:ring-blue-400/20 ${
          Icon ? 'pl-10' : ''
        }`}
        {...props}
      >
        <option value="" disabled className="dark:bg-gray-800">Select an option</option>
        {options.map((opt) => (
          <option key={opt.value} value={opt.value} className="dark:bg-gray-800">
            {opt.label}
          </option>
        ))}
      </select>
    </div>
  </div>
);

// --- Forms ---

const StockMovementForm = () => {
  const [formData, setFormData] = useState({
    inventoryId: '',
    type: '',
    quantity: '',
    adjustmentType: '',
    patient: '',
    notes: '',
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    console.log('Submit Movement:', formData);
    // Add your API call here mapping to recordStockMovementController
  };

  return (
    <motion.form 
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -10 }}
      onSubmit={handleSubmit}
      className="space-y-6"
    >
      <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
        <Input 
          label="Inventory ID" 
          icon={PackagePlus} 
          placeholder="Scan or enter ID" 
          required 
        />
        <Select 
          label="Movement Type" 
          icon={ArrowRightLeft}
          options={[
            { label: 'Purchase', value: 'PURCHASE' },
            { label: 'Sale', value: 'SALE' },
            { label: 'Return', value: 'RETURN' },
            { label: 'Expired', value: 'EXPIRED' },
            { label: 'Damaged', value: 'DAMAGED' },
            { label: 'Adjustment', value: 'ADJUSTMENT' },
          ]}
          value={formData.type}
          onChange={(e) => setFormData({ ...formData, type: e.target.value })}
          required
        />
        
        {formData.type === 'ADJUSTMENT' && (
          <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }}>
            <Select 
              label="Adjustment Type" 
              icon={AlertCircle}
              options={[
                { label: 'Increase', value: 'INCREASE' },
                { label: 'Decrease', value: 'DECREASE' },
              ]}
              required
            />
          </motion.div>
        )}

        <Input 
          label="Quantity" 
          type="number" 
          min="1" 
          placeholder="0" 
          required 
        />
        <Input 
          label="Patient ID (Optional)" 
          icon={User} 
          placeholder="Enter patient reference" 
        />
      </div>
      
      <Input 
        label="Notes" 
        icon={FileText} 
        placeholder="Reason for movement..." 
      />

      <div className="flex justify-end pt-4">
        <motion.button
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          type="submit"
          className="flex items-center gap-2 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 px-6 py-2.5 text-sm font-semibold text-white shadow-lg shadow-blue-500/30 transition-all hover:from-blue-500 hover:to-indigo-500 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 dark:focus:ring-offset-gray-900"
        >
          <Save size={18} />
          Record Movement
        </motion.button>
      </div>
    </motion.form>
  );
};

const CreateBatchForm = () => {
  const handleSubmit = (e) => {
    e.preventDefault();
    console.log('Submit Batch');
    // Add your API call here mapping to createInventoryBatchController
  };

  return (
    <motion.form 
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -10 }}
      onSubmit={handleSubmit}
      className="space-y-6"
    >
      <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
        <Input label="Medicine Name" icon={Pill} placeholder="e.g. Amoxicillin" required />
        <Input label="Variant/Strength" placeholder="e.g. 500mg" required />
        <Input label="Batch Number" icon={PackagePlus} placeholder="BCH-2024-XXX" required />
        
        <Input label="Quantity in Stock" type="number" min="0" placeholder="0" required />
        <Input label="Purchase Price" icon={IndianRupee} type="number" step="0.01" placeholder="0.00" required />
        <Input label="Selling Price" icon={IndianRupee} type="number" step="0.01" placeholder="0.00" required />
        
        <Input label="Expiry Date" icon={Calendar} type="date" required />
        <Input label="Supplier" icon={Building2} placeholder="Supplier Name" required />
        <Input label="Location" icon={MapPin} placeholder="e.g. Shelf A-12" required />
        
        <Input label="Reorder Level" type="number" min="0" defaultValue="20" required />
      </div>

      <div className="flex justify-end pt-4">
        <motion.button
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          type="submit"
          className="flex items-center gap-2 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 px-6 py-2.5 text-sm font-semibold text-white shadow-lg shadow-emerald-500/30 transition-all hover:from-emerald-500 hover:to-teal-500 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:ring-offset-2 dark:focus:ring-offset-gray-900"
        >
          <PackagePlus size={18} />
          Create Batch
        </motion.button>
      </div>
    </motion.form>
  );
};

// --- Main Page Component ---

export default function InventoryManagement() {
  const [activeTab, setActiveTab] = useState('movement');

  return (
    <div className="min-h-screen bg-gray-50/50 p-4 sm:p-6 lg:p-8 dark:bg-gray-950">
      <div className="mx-auto max-w-5xl">
        
        {/* Header */}
        <div className="mb-8 flex flex-col gap-2">
          <h1 className="bg-gradient-to-r from-gray-900 to-gray-600 bg-clip-text text-3xl font-bold tracking-tight text-transparent dark:from-white dark:to-gray-400">
            Inventory Management
          </h1>
          <p className="text-gray-500 dark:text-gray-400">
            Record stock operations, create new batches, and manage pharmacy inventory.
          </p>
        </div>

        {/* Main Card */}
        <div className="overflow-hidden rounded-3xl border border-gray-200/60 bg-white/70 shadow-xl shadow-gray-200/40 backdrop-blur-xl dark:border-gray-800/60 dark:bg-gray-900/70 dark:shadow-gray-900/40">
          
          {/* Tabs */}
          <div className="flex border-b border-gray-200/60 p-2 dark:border-gray-800/60">
            <button
              onClick={() => setActiveTab('movement')}
              className={`relative flex flex-1 items-center justify-center gap-2 rounded-2xl py-3 text-sm font-medium transition-colors sm:flex-none sm:px-8 ${
                activeTab === 'movement' 
                  ? 'text-blue-600 dark:text-blue-400' 
                  : 'text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200'
              }`}
            >
              {activeTab === 'movement' && (
                <motion.div
                  layoutId="activeTab"
                  className="absolute inset-0 rounded-2xl bg-blue-50 dark:bg-blue-500/10"
                  transition={{ type: "spring", duration: 0.6 }}
                />
              )}
              <ArrowRightLeft size={18} className="relative z-10" />
              <span className="relative z-10">Record Movement</span>
            </button>

            <button
              onClick={() => setActiveTab('batch')}
              className={`relative flex flex-1 items-center justify-center gap-2 rounded-2xl py-3 text-sm font-medium transition-colors sm:flex-none sm:px-8 ${
                activeTab === 'batch' 
                  ? 'text-emerald-600 dark:text-emerald-400' 
                  : 'text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200'
              }`}
            >
              {activeTab === 'batch' && (
                <motion.div
                  layoutId="activeTab"
                  className="absolute inset-0 rounded-2xl bg-emerald-50 dark:bg-emerald-500/10"
                  transition={{ type: "spring", duration: 0.6 }}
                />
              )}
              <PackagePlus size={18} className="relative z-10" />
              <span className="relative z-10">New Batch</span>
            </button>
          </div>

          {/* Form Area */}
          <div className="p-6 sm:p-8">
            <AnimatePresence mode="wait">
              {activeTab === 'movement' ? (
                <StockMovementForm key="movement" />
              ) : (
                <CreateBatchForm key="batch" />
              )}
            </AnimatePresence>
          </div>
        </div>

      </div>
    </div>
  );
}