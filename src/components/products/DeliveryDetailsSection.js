import { useState, useEffect } from "react";
import { useSelector, useDispatch } from "react-redux";
import AddressSelectionModal from "../address/AddressSelectionModal"; 
import { getAddresses } from "../../services/operations/addressAPI";
import { getAddressIcon } from "../../utils/addressUtils"
import { useNavigate } from "react-router-dom";
import { ACCOUNT_TYPE } from "../../utils/constants";
import {  
    FaChevronDown, 
    FaChevronUp, 
    FaChevronRight 
} from "react-icons/fa";




const DeliveryDetailsSection = () => {
    const dispatch = useDispatch()
    const navigate = useNavigate()
    
    const { token, user } = useSelector((state) => state.auth)
    const { addresses, defaultAddress } = useSelector((state) => 
                                                state.address || { addresses: [] });

    const [isDeliveryOpen, setIsDeliveryOpen] = useState(true);
    const [isAddressListModalOpen, setIsAddressListModalOpen] = useState(false);
    const [selectedAddress, setSelectedAddress] = useState(null);

    const role = user?.accountType || user?.role
    const isAdmin = role === ACCOUNT_TYPE.ADMIN

    
    useEffect(() => {
        if (token && !isAdmin) {
            dispatch(getAddresses(token));
        }
    }, [dispatch, token, isAdmin]);

    
    // Restore the previously selected address, of fall back to the default address on load 
    useEffect(() => {
        if (!Array.isArray(addresses) || addresses.length === 0) {
            setSelectedAddress(null);
            return;
        }

        let savedAddress = null

        try {
            const saved = localStorage.getItem("selectedCheckoutAddress")

            if (saved && saved !== "undefined" && saved !== "null") {
                savedAddress = JSON.parse(saved)
            }
        } catch (error) {
            console.error("Error reading saved address:", error)
        }

        const savedAddressId = savedAddress?._id || savedAddress?.id

        const matchingAddress = savedAddressId
            ? addresses.find(
                (addr) =>
                    String(addr?._id || addr?.id) === String(savedAddressId)
            )
            : null

        const initialAddr = matchingAddress ||
                            defaultAddress ||
                            addresses.find((addr) => addr.isDefault) ||
                            addresses[0]

        setSelectedAddress(initialAddr)
    }, [addresses, defaultAddress, isAdmin])

    
    //Extract address type or default to Home
    const addressType = selectedAddress?.addressType || 
                        selectedAddress?.type || 
                        selectedAddress?.name || 
                        "Home";

    
    const formattedAddress = selectedAddress 
        ? `${selectedAddress.street}, ${selectedAddress.city}, ${selectedAddress.state || ''} - ${selectedAddress.postalCode || selectedAddress.pinCode || ''}, ${selectedAddress.contactNumber || ''}`
        : "Select or add a delivery address";

    
    const handleAddressClick = () => {
        if (!token) {
            navigate("/login")
            return;
        }
        setIsAddressListModalOpen(true)
    }    

    if(isAdmin) return null;


    
    return (
        <div className="my-4 border border-slate-200 rounded-xl overflow-hidden bg-white shadow-xs">
            <button
                type="button"
                onClick={() => setIsDeliveryOpen(!isDeliveryOpen)}
                className="w-full flex items-center justify-between px-3.5 py-3 bg-slate-100/85 hover:bg-slate-200/60 transition-all cursor-pointer select-none border-b border-slate-200"
            >
                <h3 className="text-xs sm:text-sm font-black text-slate-900 uppercase tracking-wider">
                    Delivery details
                </h3>
                {isDeliveryOpen ? <FaChevronUp className="text-slate-800 text-xs" /> : <FaChevronDown className="text-slate-800 text-xs" />}
            </button>

            {isDeliveryOpen && (
                <div className="p-3 space-y-2 bg-white">
                    <div 
                        onClick={handleAddressClick}
                        className="flex items-center justify-between p-2.5 sm:p-3 rounded-lg bg-slate-50 hover:bg-indigo-50/50 cursor-pointer transition-all border border-slate-200 hover:border-indigo-200 min-w-0"
                    >
                        <div className="flex items-center gap-2 min-w-0 pr-2 flex-nowrap flex-1">
                            <div className="h-7 w-7 rounded-full bg-indigo-600 text-white flex items-center justify-center shrink-0 shadow-xs">
                                {getAddressIcon(addressType)}
                            </div>
                            
                            <strong className="text-xs font-black text-indigo-950 uppercase shrink-0">
                                {addressType}:
                            </strong>

                            <p className="text-xs text-slate-600 font-medium truncate min-w-0 flex-1">
                                {formattedAddress}
                            </p>
                        </div>

                        <FaChevronRight className="text-indigo-600 text-xs shrink-0 ml-1 font-bold" />
                    </div>

                </div>
            )}

            {/* Address Selection Modal */}
            <AddressSelectionModal
                isOpen={isAddressListModalOpen}
                onClose={() => setIsAddressListModalOpen(false)}
                selectedAddress={selectedAddress}
                onSelectAddress={(addr) => {
                    if (addr) {
                        setSelectedAddress(addr)
                        localStorage.setItem("selectedCheckoutAddress", JSON.stringify(addr))
                    }            
                }}
            />
        </div>
    );
};

export default DeliveryDetailsSection