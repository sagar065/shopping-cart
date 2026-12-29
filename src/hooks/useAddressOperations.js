import { useDispatch, useSelector } from "react-redux";
import { toast } from "react-hot-toast";
import { useNavigate } from "react-router-dom";
import { 
    addAddress, 
    updateAddress, 
    deleteAddress, 
    getAddresses 
} from "../services/operations/addressAPI";




export const useAddressOperations = () => {
    const dispatch = useDispatch();
    const navigate = useNavigate()
    
    const { token } = useSelector((state) => state.auth || {});
    const { addresses, loading } = useSelector((state) => 
                                    state.address || { addresses: [], 
                                    loading: false 
                                });

    
    //Validation & Duplicate Check Logic
    const validateAndCheckDuplicate = (payload, excludeAddressId = null) => {
        const isNumeric = (str) => /^\d+$/.test(str);
        const hasNumber = /\d/;

        const cityStr = payload.city ? payload.city.toString().trim() : "";
        const stateStr = payload.state ? payload.state.toString().trim() : "";
        const postalStr = payload.postalCode ? payload.postalCode.toString().trim() : "";
        const contactStr = payload.contactNumber ? payload.contactNumber.toString().trim() : "";

        if (cityStr && hasNumber.test(cityStr)) {
            return "City name cannot contain numbers!";
        }

        if (stateStr && hasNumber.test(stateStr)) {
            return "State name cannot contain numbers!";
        }

        if (!postalStr || !isNumeric(postalStr)) {
            return "Postal Code must contain only numbers!";
        }

        if (postalStr.length !== 6) {
            return "Postal Code must be exactly 6 digits long!";
        }

        if (new Set(postalStr).size === 1) {
            return "Enter a valid postal code!";
        }

        if (!contactStr || !isNumeric(contactStr)) {
            return "Contact Number must contain only numbers!";
        }

        if (contactStr.length !== 10) {
            return "Contact number must be exactly 10 digits long!";
        }

        if (new Set(contactStr).size === 1) {
            return "Enter a valid contact number!";
        }

        const sanitize = (str) => str ? str.toString().trim().toLowerCase().replace(/\s+/g, "") : "";
        
        const newStreet = sanitize(payload.street);
        const newPostalCode = sanitize(postalStr);
        const newContact = sanitize(contactStr);

        const isDuplicate = addresses.some(addr => {
            const currentAddrId = addr._id || addr.id;
            if (excludeAddressId && currentAddrId === excludeAddressId) return false;

            const existingStreet = sanitize(addr.street);
            const existingPostal = sanitize(addr.postalCode);
            const existingContact = sanitize(addr.contactNumber);

            return (
                existingStreet === newStreet &&
                existingPostal === newPostalCode &&
                existingContact === newContact
            );
        });

        if (isDuplicate) {
            return excludeAddressId 
                ? "This address is already registered in another profile entry!" 
                : "This address is already registered in your profile!";
        }

        return null;
    };

    
    // Add Address handler
    const handleAddAddress = async (formData, onSuccess) => {
        const validationError = validateAndCheckDuplicate(formData);
        if (validationError) {
            toast.error(validationError);
            return null;
        }

        try {
            await dispatch(addAddress(formData, token));
            const res = await dispatch(getAddresses(token));
            
            const freshAddresses = res?.data?.address || [];
            const newlyAdded = freshAddresses.length > 0 ? freshAddresses[freshAddresses.length - 1] : formData;

            if (onSuccess) onSuccess();
            return newlyAdded;
        } catch (error) {
            console.log("Error adding address:", error);
            toast.error("Failed to add address");
            return null;
        }
    };

    
    //Edit Address handler
    const handleEditAddress = async (payload, onSuccess) => {
        const addressId = payload?._id || payload?.id;
        const validationError = validateAndCheckDuplicate(payload, addressId);
        if (validationError) {
            toast.error(validationError);
            return null;
        }

        try {
            await dispatch(updateAddress(payload, token));
            await dispatch(getAddresses(token));
            
            if (onSuccess) onSuccess();
            return payload;
        } catch (error) {
            console.log("Error updating address:", error);
            toast.error("Failed to update address");
            return null;
        }
    };

    
    //Delete Address handler
    const handleDeleteAddress = async (addressId) => {
        if (!addressId) return;
        try {
            await dispatch(deleteAddress(addressId, token))
            await dispatch(getAddresses(token))
        } catch (error) {
            console.error("Failed to delete address:", error)
            toast.error("Failed to delete address")
        }
    }

    return {
        loading,
        token,
        addresses,
        dispatch,
        navigate,
        getAddresses,
        handleAddAddress,
        handleEditAddress,
        handleDeleteAddress
    }
};