import { useState, useEffect } from "react";
import { X, Save, Loader2 } from "lucide-react";

export interface VehicleData {
  _id?: string;
  name: string;
  plateNo: string;
  type: string;
  totalSeats: number;
  seatLayout: string;
  amenities: string[];
}

interface VehicleFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (data: Partial<VehicleData>) => Promise<void>;
  initialData?: VehicleData | null;
  loading?: boolean;
}

const AMENITY_OPTIONS = ["ac", "wifi", "charging", "water", "blanket", "tv", "fan"];
const TYPE_OPTIONS = ["bus", "sumo", "micro", "tempo", "hiace"];
const LAYOUT_OPTIONS = ["2x2", "2x3", "1x1", "custom"];

export default function VehicleFormModal({
  isOpen,
  onClose,
  onSubmit,
  initialData,
  loading = false,
}: VehicleFormModalProps) {
  const [formData, setFormData] = useState<Partial<VehicleData>>({
    name: "",
    plateNo: "",
    type: "bus",
    totalSeats: 35,
    seatLayout: "2x2",
    amenities: [],
  });

  useEffect(() => {
    if (initialData && isOpen) {
      setFormData(initialData);
    } else if (isOpen) {
      // Reset form
      setFormData({
        name: "",
        plateNo: "",
        type: "bus",
        totalSeats: 35,
        seatLayout: "2x2",
        amenities: [],
      });
    }
  }, [initialData, isOpen]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value, type } = e.target;
    
    if (type === "number") {
      setFormData((prev) => ({ ...prev, [name]: parseInt(value) || 0 }));
    } else {
      setFormData((prev) => ({ ...prev, [name]: value }));
    }
  };

  const toggleAmenity = (amenity: string) => {
    setFormData((prev) => {
      const current = prev.amenities || [];
      const updated = current.includes(amenity)
        ? current.filter((a) => a !== amenity)
        : [...current, amenity];
      return { ...prev, amenities: updated };
    });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit(formData);
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm animate-in fade-in">
      <div className="bg-white rounded-2xl w-full max-w-2xl shadow-xl border border-gray-100 overflow-hidden flex flex-col max-h-[90vh]">
        
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100 bg-gray-50/50">
          <h2 className="text-xl font-bold text-gray-900">
            {initialData ? "Edit Vehicle" : "Add New Vehicle"}
          </h2>
          <button 
            onClick={onClose}
            className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-xl transition-colors"
          >
            <X size={20} />
          </button>
        </div>

        {/* Form Body */}
        <div className="p-6 overflow-y-auto flex-1">
          <form id="vehicle-form" onSubmit={handleSubmit} className="space-y-6">
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Name */}
              <div className="space-y-1.5">
                <label className="text-sm font-semibold text-gray-700">Vehicle Name</label>
                <input
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  required
                  placeholder="e.g. Sajha Yatayat Deluxe"
                  className="w-full px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-brand focus:border-brand outline-none transition-all"
                />
              </div>

              {/* Plate No */}
              <div className="space-y-1.5">
                <label className="text-sm font-semibold text-gray-700">Plate Number</label>
                <input
                  type="text"
                  name="plateNo"
                  value={formData.plateNo}
                  onChange={handleChange}
                  required
                  placeholder="e.g. BA 1 KHA 1234"
                  className="w-full px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-brand focus:border-brand outline-none transition-all uppercase"
                />
              </div>

              {/* Type */}
              <div className="space-y-1.5">
                <label className="text-sm font-semibold text-gray-700">Vehicle Type</label>
                <select
                  name="type"
                  value={formData.type}
                  onChange={handleChange}
                  className="w-full px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-brand focus:border-brand outline-none transition-all capitalize"
                >
                  {TYPE_OPTIONS.map((opt) => (
                    <option key={opt} value={opt}>{opt}</option>
                  ))}
                </select>
              </div>

              {/* Layout */}
              <div className="space-y-1.5">
                <label className="text-sm font-semibold text-gray-700">Seat Layout</label>
                <select
                  name="seatLayout"
                  value={formData.seatLayout}
                  onChange={handleChange}
                  className="w-full px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-brand focus:border-brand outline-none transition-all"
                >
                  {LAYOUT_OPTIONS.map((opt) => (
                    <option key={opt} value={opt}>{opt}</option>
                  ))}
                </select>
              </div>

              {/* Total Seats */}
              <div className="space-y-1.5">
                <label className="text-sm font-semibold text-gray-700">Total Seats</label>
                <input
                  type="number"
                  name="totalSeats"
                  value={formData.totalSeats}
                  onChange={handleChange}
                  required
                  min="1"
                  max="100"
                  className="w-full px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-brand focus:border-brand outline-none transition-all"
                />
              </div>
            </div>

            {/* Amenities */}
            <div className="space-y-3 pt-2">
              <label className="text-sm font-semibold text-gray-700">Amenities</label>
              <div className="flex flex-wrap gap-2">
                {AMENITY_OPTIONS.map((amenity) => {
                  const isSelected = formData.amenities?.includes(amenity);
                  return (
                    <button
                      type="button"
                      key={amenity}
                      onClick={() => toggleAmenity(amenity)}
                      className={`px-3 py-1.5 rounded-lg border text-sm font-medium transition-colors uppercase tracking-wide ${
                        isSelected 
                          ? "bg-brand/10 border-brand text-brand" 
                          : "bg-white border-gray-200 text-gray-600 hover:bg-gray-50"
                      }`}
                    >
                      {amenity}
                    </button>
                  );
                })}
              </div>
            </div>

          </form>
        </div>

        {/* Footer */}
        <div className="p-6 border-t border-gray-100 bg-gray-50/50 flex justify-end gap-3">
          <button
            type="button"
            onClick={onClose}
            disabled={loading}
            className="px-5 py-2.5 text-gray-600 font-semibold hover:bg-gray-100 rounded-xl transition-colors disabled:opacity-50"
          >
            Cancel
          </button>
          <button
            form="vehicle-form"
            type="submit"
            disabled={loading}
            className="inline-flex items-center gap-2 px-6 py-2.5 bg-brand hover:bg-brand-light text-white font-bold rounded-xl shadow-lg shadow-brand/20 transition-all disabled:opacity-70"
          >
            {loading ? <Loader2 size={18} className="animate-spin" /> : <Save size={18} />}
            {initialData ? "Save Changes" : "Create Vehicle"}
          </button>
        </div>

      </div>
    </div>
  );
}
