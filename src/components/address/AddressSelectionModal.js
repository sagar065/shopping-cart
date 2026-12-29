import { useState } from "react";
import AddressFormModal from "../address/AddressFormModal";
import { useAddressOperations } from "../../hooks/useAddressOperations";
import { getAddressIcon } from "../../utils/addressUtils";
import ConfirmModal from "../../components/common/ConfirmModal";
import { 
    FaTimes, 
    FaPlus, 
    FaCheckCircle, 
    FaEdit, 
    FaTrashAlt, 
    FaPhoneAlt
} from "react-icons/fa";



const AddressSelectionModal = ({
    isOpen,
    onClose,
    selectedAddress,
    onSelectAddress
}) => {
    const { 
        loading,
        addresses,
        handleAddAddress, 
        handleEditAddress, 
        handleDeleteAddress 
    } = useAddressOperations()

    const [isAddressFormModalOpen, setIsAddressFormModalOpen] = useState(false)
    const [editingAddressData, setEditingAddressData] = useState(null)
    const [deletingId, setDeletingId] = useState(null)
    const [showDeleteModal, setShowDeleteModal] = useState(false)

    if (!isOpen) return null;

    const selectedId = selectedAddress?._id || selectedAddress?.id
    
    // Sort addresses to bring the selected address to the top
    const sortedAddresses = Array.isArray(addresses) ? [...addresses] : []
    const addressList = sortedAddresses.sort((a, b) => {
        const aId = a?._id || a?.id
        const bId = b?._id || b?.id
        if (aId === selectedId) return -1
        if (bId === selectedId) return 1
        return 0;
    })

    const addressType = (addr) => {
        return addr?.addressType || addr?.type || addr?.name || "Home"
    }

    const handleFormSubmit = async (formData) => {
        if (editingAddressData) {
            const payload = { ...formData, _id: editingAddressData._id || editingAddressData.id }
            const updatedAddr = await handleEditAddress(payload, () => setIsAddressFormModalOpen(false))
            
            if (updatedAddr && onSelectAddress) {
                onSelectAddress(updatedAddr)
            }
        } else {
            const newAddr = await handleAddAddress(formData, () => setIsAddressFormModalOpen(false))
            if (newAddr && onSelectAddress) {
                onSelectAddress(newAddr)
            }
        }
    }
  
    const onDeleteClick = async (e, addressId) => {
        e.stopPropagation()
        setDeletingId(addressId)
        setShowDeleteModal(true)
    }
    
    const handleConfirmDelete = async () => {
        if(!deletingId) return;
        
        try {
            await handleDeleteAddress(deletingId)
        } finally {
            setShowDeleteModal(false)
            setDeletingId(null)
        }
    }

    
    
    return (
        <>
            <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 backdrop-blur-sm p-3 sm:p-4 overflow-y-auto animate-in fade-in duration-200">
                <div className="bg-slate-900 w-full max-w-md sm:max-w-lg rounded-2xl max-h-[85vh] sm:max-h-[80vh] flex flex-col overflow-hidden shadow-2xl border border-slate-800 text-slate-100">
                    
                    <div className="p-3.5 sm:p-4 border-b border-slate-800 flex items-center justify-between bg-slate-950/60 shrink-0">
                        <h3 className="font-extrabold text-sm sm:text-base text-slate-100 tracking-tight">
                            Select Delivery Address
                        </h3>
                        <button 
                            onClick={onClose} 
                            className="p-2 rounded-xl text-slate-400 hover:text-slate-100 hover:bg-slate-800 transition-all cursor-pointer"
                        >
                            <FaTimes className="text-sm sm:text-base" />
                        </button>
                    </div>

                    <div className="p-3.5 sm:p-4 overflow-y-auto space-y-3.5 flex-1">
                        
                        <button
                            onClick={() => {
                                setEditingAddressData(null);
                                setIsAddressFormModalOpen(true);                       
                            }}
                            className="w-full flex items-center justify-center gap-2 p-3 rounded-xl border-2 border-dashed border-indigo-500/30 bg-indigo-600/10 text-indigo-400 font-extrabold text-xs sm:text-sm hover:bg-indigo-600/20 active:scale-98 transition-all cursor-pointer"
                        >
                            <FaPlus className="text-xs" />
                            <span>Add New Address</span>
                        </button>

                        <div className="space-y-2.5 pt-1">
                            <p className="text-[11px] font-black text-slate-400 uppercase tracking-wider">
                                Saved Addresses
                            </p>

                            {addressList.length > 0 ? (
                                addressList.map((addr, idx) => {
                                    const addressId = addr?._id || addr?.id || idx;
                                    const isSelected = selectedId === addressId;
                                    const typeLabel = addressType(addr);
                                    const fullName = `${addr?.firstName || ""} ${addr?.lastName || ""}`.trim() || "User";

                                    return (
                                        <div
                                            key={addressId}
                                            onClick={() => {
                                                    if (onSelectAddress) onSelectAddress(addr)
                                                    onClose()
                                            }}
                                            className={`p-4 rounded-2xl border transition-all relative overflow-hidden shadow-xl cursor-pointer ${
                                                isSelected 
                                                    ? "border-emerald-500/60 ring-1 ring-emerald-500/30 bg-gradient-to-br from-slate-900 to-emerald-950/20 text-slate-100 shadow-emerald-500/10" 
                                                    : "border-slate-800 hover:border-slate-700 bg-slate-900 text-slate-300"
                                            }`}
                                        >
                                            <div className="flex items-start justify-between gap-2">
                                                <div className="space-y-2 pr-2 min-w-0 flex-1">
                                                    <div className="flex items-center gap-2.5 flex-wrap">
                                                        <div className="flex items-center gap-1.5 bg-slate-800 text-indigo-400 border border-indigo-500/30 px-2.5 py-1 rounded-lg w-fit">
                                                            <span className="text-xs flex items-center justify-center">
                                                                {getAddressIcon(typeLabel)}
                                                            </span>
                                                            <span className="text-[10px] font-extrabold uppercase tracking-wider">
                                                                {typeLabel}
                                                            </span>
                                                        </div>

                                                        <h4 className="font-semibold text-xs sm:text-sm text-slate-200 truncate">
                                                            {fullName}
                                                        </h4>
                                                    </div>
                                                    
                                                    <p className="text-xs text-slate-400 font-normal leading-relaxed break-words">
                                                        {addr?.street}, {addr?.city}, {addr?.state} - <span className="text-slate-300 font-medium">{addr?.postalCode || addr?.pinCode || ''}</span>
                                                    </p>

                                                    <div className="flex items-center gap-2 pt-0.5 text-xs text-slate-400 font-medium">
                                                        <FaPhoneAlt className="text-[10px] text-indigo-400 shrink-0" />
                                                        <span>{addr?.contactNumber || addr?.phone || "N/A"}</span>
                                                    </div>
                                                </div>

                                                {isSelected && (
                                                    <span className="bg-emerald-500 text-slate-950 px-2.5 py-0.5 rounded-md text-[10px] font-extrabold flex items-center gap-1 shadow-md shadow-emerald-500/20 shrink-0 mt-0.5">
                                                        <FaCheckCircle className="text-[9px]" /> Selected
                                                    </span>
                                                )}
                                            </div>

                                            <div className="flex items-center gap-3 mt-4 pt-3 border-t border-slate-800/80 text-xs">
                                                <button
                                                    onClick={(e) => {
                                                        e.stopPropagation()
                                                        setEditingAddressData(addr)
                                                        setIsAddressFormModalOpen(true)
                                                    }}

                                                    className="flex items-center gap-1.5 text-indigo-400 hover:text-indigo-300 font-semibold cursor-pointer transition-colors disabled:opacity-50"
                                                >
                                                    <FaEdit className="text-xs" /> Edit
                                                </button>

                                                {addressList.length > 1 && (
                                                    <>
                                                        <span className="text-slate-700">|</span>
                                                        <button
                                                            onClick={(e) => onDeleteClick(e, addressId)}
                                                            className="flex items-center gap-1.5 font-bold text-rose-400 hover:text-rose-300 cursor-pointer transition-colors"
                                                        >  
                                                            <FaTrashAlt className="text-xs" /> Delete
                                                        </button>
                                                    </>
                                                )}
                                            </div>
                                        </div>
                                    )
                                })
                            ) : (
                                <p className="text-xs text-slate-500 font-semibold text-center py-6">
                                    No saved addresses found. Please add a new one.
                                </p>
                            )}
                        </div>
                    </div>
                </div>
            </div>

            <AddressFormModal 
                isOpen={isAddressFormModalOpen}
                onClose={() => setIsAddressFormModalOpen(false)}
                editingAddressData={editingAddressData}
                onAddNewAddress={handleFormSubmit}
                onEditAddress={handleFormSubmit}
                loading={loading}
            />

            <ConfirmModal 
                isOpen={showDeleteModal}
                onClose={() => {
                    setShowDeleteModal(false)
                    setDeletingId(null)
                }}
                onConfirm={handleConfirmDelete}
                title="Delete Address?"
                message="Are you sure you want to delete this delivery address? This action cannot be undone."
                confirmText="Delete"
                cancelText="Cancel"
                loading={loading}
            />
        </>
    )
}

export default AddressSelectionModal