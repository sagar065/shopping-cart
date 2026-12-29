import { useState } from "react";
import { getAddressIcon } from "../../utils/addressUtils";
import ConfirmModal from "../../components/common/ConfirmModal"
import { 
    FaEdit, 
    FaTrashAlt, 
    FaPhoneAlt, 
    FaCheckCircle
} from "react-icons/fa";



const AddressCard = ({ 
    addr, 
    showDeleteButton,
    onEdit, 
    onDelete, 
    onSetAsDefault 
}) => {
    
    const [showDeleteModal, setShowDeleteModal] = useState(false)
    const [isDeleting, setIsDeleting] = useState(null)

    const addressId = addr?._id || addr?.id
    const isDefault = addr?.isDefault === true

    const fullName = `${addr?.firstName || ""} ${addr?.lastName || ""}`.trim() || "User"

    const addressType = addr?.addressType || 
                        addr?.type || 
                        addr?.name || 
                        "Home"


    const onDeleteClick = async (e) => {
        e.stopPropagation()
        setShowDeleteModal(true)
    }   

    const handleConfirmDelete = async () => {   
        try {
            setIsDeleting(true)
            await onDelete(addressId)
        } finally {
            setIsDeleting(false)
            setShowDeleteModal(false)
        }
    }




    return (
        <div 
            className={`bg-slate-900 p-4 sm:p-5 rounded-2xl border transition-all flex flex-col justify-between shadow-xl relative overflow-hidden ${
                isDefault 
                    ? 'border-emerald-500/60 ring-1 ring-emerald-500/30 bg-gradient-to-br from-slate-900 to-emerald-950/20' 
                    : 'border-slate-800 hover:border-slate-700'
            }`}
        >
            <div className="space-y-3">
                <div className="flex items-center justify-between pb-3 border-b border-slate-800/80 gap-2">
                    <div className="flex items-center gap-1.5 bg-slate-800 text-indigo-400 border border-indigo-500/30 px-2.5 py-1 rounded-lg shrink-0">
                        <span className="text-xs flex items-center justify-center">
                            {getAddressIcon(addressType)}
                        </span>
                        <span className="text-[10px] font-extrabold uppercase tracking-wider">
                            {addressType}
                        </span>
                    </div>

                    {isDefault && (
                        <span className="bg-emerald-500 text-slate-950 px-2.5 py-0.5 rounded-md text-[10px] font-extrabold flex items-center gap-1 shadow-md shadow-emerald-500/20">
                            <FaCheckCircle className="text-[9px]" /> Default
                        </span>
                    )}
                </div>

                <div className="space-y-1.5 pt-1">
                    <h3 className="font-semibold text-xs sm:text-sm text-slate-200">
                        {fullName}
                    </h3>

                    <p className="text-xs text-slate-400 font-normal leading-relaxed">
                        {addr?.street}, {addr?.city}, {addr?.state} - <span className="text-slate-300 font-medium">{addr?.postalCode || addr?.pinCode || ''}</span>
                    </p>

                    <div className="flex items-center gap-2 text-xs text-slate-400 font-medium pt-0.5">
                        <FaPhoneAlt className="text-[10px] text-indigo-400" />
                        <span>{addr?.contactNumber || addr?.phone || "N/A"}</span>
                    </div>
                </div>
            </div>

            <div className="flex items-center justify-between mt-4 sm:mt-5 pt-3.5 border-t border-slate-800/80 text-xs">
                <div className="flex items-center gap-3">
                    <button
                        onClick={() => onEdit(addr)}
                        className="flex items-center gap-1.5 text-indigo-400 hover:text-indigo-300 font-semibold cursor-pointer transition-colors disabled:opacity-50"
                    >
                        <FaEdit className="text-xs" /> Edit
                    </button>

                    {showDeleteButton && (
                        <>
                            <span className="text-slate-700">|</span>
                            <button
                                onClick={onDeleteClick}
                                className="flex items-center gap-1.5 font-bold text-rose-400 hover:text-rose-300 cursor-pointer transition-colors"
                            >
                                <FaTrashAlt className="text-xs" /> Delete
                            </button>
                        </>
                    )}
                </div>

                {!isDefault && (
                    <button
                        onClick={() => onSetAsDefault && onSetAsDefault(addr)}
                        className="text-emerald-400 hover:text-emerald-300 font-semibold text-[11px] underline cursor-pointer transition-colors disabled:opacity-50"
                    >
                        Set as Default
                    </button>
                )}
            </div>
            
            <ConfirmModal 
                isOpen={showDeleteModal}
                onClose={() => {
                    if(!isDeleting) {
                        setShowDeleteModal(false)
                    }
                }}
                onConfirm={handleConfirmDelete}
                title="Delete Address?"
                message="Are you sure you want to delete this delivery address? This action cannot be undone."
                confirmText="Delete"
                loading={isDeleting}
            />
        </div>
    )
}

export default AddressCard