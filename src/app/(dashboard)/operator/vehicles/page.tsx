"use client";

import { useEffect, useState } from "react";
import { Bus, Plus, MoreVertical, Loader2, Edit, Trash2 } from "lucide-react";
import VehicleFormModal, { VehicleData } from "./VehicleFormModal";

export default function OperatorVehiclesPage() {
  const [vehicles, setVehicles] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingVehicle, setEditingVehicle] = useState<VehicleData | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  
  const [openMenuId, setOpenMenuId] = useState<string | null>(null);

  const fetchVehicles = async () => {
    try {
      const res = await fetch("/api/vehicles");
      const data = await res.json();
      if (data.success) {
        setVehicles(data.vehicles);
      } else {
        setError(data.error);
      }
    } catch (err) {
      setError("Failed to load vehicles");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchVehicles();
  }, []);

  useEffect(() => {
    const handleClick = () => setOpenMenuId(null);
    document.addEventListener("click", handleClick);
    return () => document.removeEventListener("click", handleClick);
  }, []);

  const handleOpenAddModal = () => {
    setEditingVehicle(null);
    setIsModalOpen(true);
  };

  const handleOpenEditModal = (vehicle: any) => {
    setEditingVehicle(vehicle);
    setIsModalOpen(true);
  };

  const handleSubmit = async (formData: Partial<VehicleData>) => {
    setIsSaving(true);
    try {
      const url = editingVehicle ? `/api/vehicles/${editingVehicle._id}` : "/api/vehicles";
      const method = editingVehicle ? "PUT" : "POST";
      
      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });
      
      const data = await res.json();
      
      if (!res.ok || !data.success) {
        throw new Error(data.error || "Failed to save vehicle");
      }
      
      await fetchVehicles();
      setIsModalOpen(false);
    } catch (err: any) {
      alert(err.message);
    } finally {
      setIsSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Are you sure you want to delete this vehicle? This action cannot be undone.")) return;
    
    try {
      const res = await fetch(`/api/vehicles/${id}`, { method: "DELETE" });
      const data = await res.json();
      
      if (!res.ok || !data.success) {
        throw new Error(data.error || "Failed to delete vehicle");
      }
      
      setVehicles((prev) => prev.filter((v) => v._id !== id));
    } catch (err: any) {
      alert(err.message);
    }
  };

  return (
    <div className="animate-fade-up">
      <div className="mb-8 flex justify-between items-end">
        <div>
          <h1 className="text-2xl font-extrabold text-gray-900 mb-1">My Fleet</h1>
          <p className="text-sm font-medium text-gray-500">Manage your buses, micros, sumos, and hiaces.</p>
        </div>
        <button 
          onClick={handleOpenAddModal}
          className="inline-flex items-center gap-2 px-4 py-2.5 bg-brand hover:bg-brand-light text-white font-bold rounded-xl transition-colors text-sm shadow-lg shadow-brand/20"
        >
          <Plus size={16} /> Add Vehicle
        </button>
      </div>

      {error && (
        <div className="mb-6 p-4 bg-red-50 text-red-700 rounded-xl border border-red-100 font-medium">
          {error}
        </div>
      )}

      {loading ? (
        <div className="flex justify-center p-12">
          <Loader2 className="animate-spin text-brand" size={32} />
        </div>
      ) : vehicles.length === 0 ? (
        <div className="text-center p-12 bg-white rounded-2xl border border-gray-100 shadow-sm">
          <Bus size={48} className="mx-auto text-gray-300 mb-4" />
          <h3 className="text-lg font-bold text-gray-900 mb-2">No vehicles found</h3>
          <p className="text-gray-500 mb-6">Add your first vehicle to start scheduling trips.</p>
          <button 
            onClick={handleOpenAddModal}
            className="inline-flex items-center gap-2 px-4 py-2.5 bg-brand hover:bg-brand-light transition-colors text-white font-bold rounded-xl text-sm shadow-md shadow-brand/20"
          >
            <Plus size={16} /> Add Vehicle
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {vehicles.map((vehicle) => (
            <div key={vehicle._id} className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-visible group hover:shadow-md transition-shadow flex flex-col">
              <div className="h-32 bg-gray-100 relative overflow-hidden rounded-t-2xl">
                {vehicle.photos && vehicle.photos.length > 0 ? (
                  <img src={vehicle.photos[0]} alt={vehicle.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                ) : (
                  <div className="absolute inset-0 flex items-center justify-center text-gray-300 group-hover:scale-110 transition-transform">
                    <Bus size={48} />
                  </div>
                )}
                <div className="absolute top-3 right-3 bg-white/90 backdrop-blur-sm px-2.5 py-1 rounded-lg text-xs font-bold text-gray-700 shadow-sm">
                  {vehicle.plateNo}
                </div>
              </div>
              <div className="p-5 flex-1 flex flex-col">
                <div className="flex justify-between items-start mb-3 relative">
                  <div>
                    <h3 className="font-bold text-gray-900 text-lg line-clamp-1" title={vehicle.name}>{vehicle.name}</h3>
                    <p className="text-xs font-medium text-gray-500 capitalize">{vehicle.totalSeats} Seater {vehicle.type} • {vehicle.seatLayout}</p>
                  </div>
                  
                  <div className="relative">
                    <button 
                      onClick={(e) => {
                        e.stopPropagation();
                        setOpenMenuId(openMenuId === vehicle._id ? null : vehicle._id);
                      }}
                      className="text-gray-400 hover:text-gray-900 p-1 rounded-lg hover:bg-gray-50 transition-colors"
                    >
                      <MoreVertical size={16} />
                    </button>
                    
                    {openMenuId === vehicle._id && (
                      <div className="absolute right-0 mt-1 w-36 bg-white rounded-xl shadow-lg border border-gray-100 py-1 z-10 animate-dropdown">
                        <button 
                          onClick={() => handleOpenEditModal(vehicle)}
                          className="w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-50 flex items-center gap-2"
                        >
                          <Edit size={14} /> Edit
                        </button>
                        <button 
                          onClick={() => handleDelete(vehicle._id)}
                          className="w-full text-left px-4 py-2 text-sm text-red-600 hover:bg-red-50 flex items-center gap-2"
                        >
                          <Trash2 size={14} /> Delete
                        </button>
                      </div>
                    )}
                  </div>
                </div>
                
                <div className="flex flex-wrap gap-2 mt-auto pt-4">
                  {vehicle.amenities?.length > 0 ? vehicle.amenities.map((amenity: string, idx: number) => (
                    <span key={idx} className="px-2 py-1 bg-brand/5 text-brand rounded text-[10px] font-bold uppercase tracking-wider border border-brand/10">
                      {amenity}
                    </span>
                  )) : (
                    <span className="text-xs text-gray-400 italic">No amenities specified</span>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Vehicle Form Modal */}
      <VehicleFormModal 
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSubmit={handleSubmit}
        initialData={editingVehicle}
        loading={isSaving}
      />
    </div>
  );
}
