import { useEffect, useState } from "react";
import { useSelector } from "react-redux";
import { FaPlus, FaArrowLeft, FaMapMarkerAlt } from "react-icons/fa";
import AddressFormModal from "./AddressFormModal";
import AddressCard from "./AddressCard";
import AddressCardSkeleton from "./AddressCardSkeleton";
import { useAddressOperations } from "../../hooks/useAddressOperations";
import { ACCOUNT_TYPE } from "../../utils/constants";





const Addresses = () => {
    const { user } = useSelector((state) => state.auth || {} )
    const isAdmin = user?.accountType === ACCOUNT_TYPE.ADMIN

    const {
      token, 
      addresses,
      getAddresses,
      dispatch, 
      navigate,   
      handleAddAddress, 
      handleEditAddress, 
      handleDeleteAddress 
    } = useAddressOperations()

    
    const [isAddressFormModalOpen, setIsAddressFormModalOpen] = useState(false);
    const [editingAddressData, setEditingAddressData] = useState(null);
    const [hasFetched, setHasFetched] = useState(false);
    const [isSubmitting, setIsSubmitting] = useState(false)

    
    useEffect(() => {
        if (isAdmin) return;
        const fetchAddresses = async () => {
            if (token) {
                try {
                    await dispatch(getAddresses(token));
                } catch (err) {
                    console.error("Error fetching addresses:", err);
                } finally {
                    setHasFetched(true);
                }
            } else {
                setHasFetched(true);
            }
        };

        fetchAddresses();
    }, [dispatch, token, isAdmin]);

    if(isAdmin) return null;

  
    const handleFormSubmit = async (formData) => {
        try{
            setIsSubmitting(true)
            if (editingAddressData) {
                const payload = { ...formData, _id: editingAddressData._id || editingAddressData.id };
                await handleEditAddress(payload, () => setIsAddressFormModalOpen(false));
            } else {
                await handleAddAddress(formData, () => setIsAddressFormModalOpen(false));
            }
        }catch (error) {
            console.error("Form submit error", error)
        }finally {
            setIsSubmitting(false)
        }   
    }


    const handleSetAsDefault = async (addr) => {
        const addressId = addr?._id || addr?.id;
        if (!addressId) return;

        const payload = {
            ...addr,
            _id: addressId,
            isDefault: true
        };

        try{
            await handleEditAddress(payload, 
                async () => {
                if (token) {
                   await dispatch(getAddresses(token))
                }
            })
        } catch(error) {
            console.log("Error setting default address", error)
        }
    }

    const addressList = Array.isArray(addresses) 
        ? [...addresses].sort((a, b) => (b.isDefault === true) - (a.isDefault === true)) 
        : [];

    
    const isStillLoading = !hasFetched



    
    return (
        <div className="min-h-screen bg-slate-950 py-4 sm:py-10 px-3 sm:px-6 lg:px-8 text-slate-100 pb-24 sm:pb-24 md:pb-10">
            <div className="max-w-4xl mx-auto">
                
                <div className="flex items-center justify-between mb-6 sm:mb-8 pb-3 sm:pb-4 border-b border-slate-800 gap-2">
                    <div className="flex items-center gap-2 sm:gap-3">
                        <button 
                            onClick={() => navigate(-1)}
                            className="p-2 sm:p-2.5 rounded-xl bg-slate-900 border border-slate-800 hover:bg-slate-800 text-slate-300 transition-all cursor-pointer shadow-md shrink-0"
                        >
                            <FaArrowLeft className="text-xs sm:text-sm" />
                        </button>
                        <h1 className="text-base sm:text-2xl font-bold text-slate-100 tracking-wide truncate">
                            My Saved Addresses
                        </h1>
                    </div>

                    <button
                        onClick={() => {
                            setEditingAddressData(null);
                            setIsAddressFormModalOpen(true);
                        }}
                        className="flex items-center justify-center gap-1.5 bg-blue-600 hover:bg-blue-500 text-white px-3 sm:px-4 py-2 sm:py-2.5 rounded-xl font-semibold text-xs sm:text-sm shadow-lg shadow-blue-600/25 transition-all cursor-pointer active:scale-98 shrink-0"
                    >
                        <FaPlus className="text-xs" />
                        <span className="hidden sm:inline">Add New Address</span>
                    </button>
                </div>

                {isStillLoading ? (
                    <AddressCardSkeleton />
                ) : addressList.length > 0 ? (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-5">
                        {addressList.map((addr, idx) => (
                            <AddressCard 
                                key={addr?._id || addr?.id || idx}
                                addr={addr}
                                onEdit={(selectedAddr) => {
                                    setEditingAddressData(selectedAddr);
                                    setIsAddressFormModalOpen(true);
                                }}
                                onDelete={handleDeleteAddress}
                                showDeleteButton={addressList.length > 1}
                                onSetAsDefault={handleSetAsDefault}
                            />
                        ))}
                    </div>
                ) : (
                    <div className="text-center py-16 sm:py-20 bg-slate-900 rounded-2xl border border-slate-800 shadow-xl space-y-4 px-4">
                        <div className="w-12 h-12 bg-blue-600/10 text-blue-400 rounded-2xl border border-blue-500/20 flex items-center justify-center mx-auto shadow-inner">
                            <FaMapMarkerAlt className="text-xl" />
                        </div>
                        <div className="space-y-1">
                            <p className="text-slate-200 font-bold text-sm sm:text-base">No saved addresses found</p>
                            <p className="text-slate-400 font-medium text-xs">Add an address to get started with fast checkout.</p>
                        </div>
                        <button
                            onClick={() => {
                                setEditingAddressData(null);
                                setIsAddressFormModalOpen(true);
                            }}
                            className="inline-flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white font-semibold text-xs rounded-xl shadow-md transition-all cursor-pointer active:scale-95"
                        >
                            <FaPlus className="text-[10px]" /> Add Address
                        </button>
                    </div>
                )}

                <AddressFormModal
                    showSetDefault={true}
                    isOpen={isAddressFormModalOpen}
                    onClose={() => setIsAddressFormModalOpen(false)}
                    editingAddressData={editingAddressData}
                    onAddNewAddress={handleFormSubmit}
                    onEditAddress={handleFormSubmit}
                    loading={isSubmitting}
                />
                
            </div>
        </div>
    );
};

export default Addresses;