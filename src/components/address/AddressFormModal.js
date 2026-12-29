import { useState, useEffect } from "react";
import { 
    FaTimes, 
    FaMapMarkerAlt, 
    FaUser, 
    FaPhone, 
    FaHome, 
    FaCity, 
    FaFlag, 
    FaMapPin,
    FaSpinner,
    FaChevronDown,
    FaBriefcase,
    FaBuilding
} from "react-icons/fa";



const AddressFormModal = ({
    loading = false,
    isOpen,
    onClose,
    editingAddressData,
    onAddNewAddress,
    onEditAddress,
    showSetDefault = false 
}) => {
    const [formData, setFormData] = useState({
        firstName: "",
        lastName: "",
        contactNumber: "",
        street: "",
        city: "",
        state: "",
        postalCode: "",
        addressType: "Home",
        isDefault: false
    });

    const [errors, setErrors] = useState({});

    useEffect(() => {
        if (editingAddressData) {
            setFormData({
                firstName: editingAddressData.firstName || "",
                lastName: editingAddressData.lastName || "",
                contactNumber: editingAddressData.contactNumber || editingAddressData.phone || "",
                street: editingAddressData.street || "",
                city: editingAddressData.city || "",
                state: editingAddressData.state || "",
                postalCode: editingAddressData.postalCode || editingAddressData.pinCode || "",
                addressType: editingAddressData.addressType || editingAddressData.type || "Home",
                isDefault: editingAddressData.isDefault || false
            });
        } else {
            setFormData({
                firstName: "",
                lastName: "",
                contactNumber: "",
                street: "",
                city: "",
                state: "",
                postalCode: "",
                addressType: "Home",
                isDefault: false
            });
        }

        setErrors({});
    }, [editingAddressData, isOpen])

    if (!isOpen) return null;

    const isNumeric = (str) => /^\d+$/.test(str)
    const hasNumber = /\d/;

    const validateField = (name, value) => {
        let errorMsg = "";

        if (name === "contactNumber") {
            const val = value.trim();
            if (!val) {
                errorMsg = "Contact Number is required"
            } else if (!isNumeric(val)) {
                errorMsg = "Must contain only numbers"
            } else if (val.length !== 10) {
                errorMsg = "Must be exactly 10 digits"
            }
        }

        if (name === "postalCode") {
            const val = value.trim()
            if (!val) {
                errorMsg = "Pincode is required"
            } else if (!isNumeric(val)) {
                errorMsg = "Must contain only numbers"
            } else if (val.length !== 6) {
                errorMsg = "Must be exactly 6 digits"
            }
        }

        if (name === "street" && !value.trim()) {
            errorMsg = "Street address is required"
        }

        if (name === "city") {
            const val = value.trim();
            if (!val) errorMsg = "City is required"
            else if (hasNumber.test(val)) errorMsg = "City cannot contain numbers"
        }

        if (name === "state") {
            const val = value.trim()
            if (!val) errorMsg = "State is required"
            else if (hasNumber.test(val)) errorMsg = "State cannot contain numbers"
        }

        return errorMsg
    };

    const handleChange = (e) => {
        const { name, value, type, checked } = e.target
        const inputValue = type === "checkbox" ? checked : value

        if ((name === "contactNumber" || name === "postalCode") && type !== "checkbox") {
            if (inputValue !== "" && !/^\d+$/.test(inputValue)) return
        }

        setFormData((prevData) => ({ ...prevData, [name]: inputValue }))

        if (type !== "checkbox") {
            const fieldError = validateField(name, inputValue);
            setErrors((prev) => ({ ...prev, [name]: fieldError }))
        }
    };

    const handleSubmit = (e) => {
        e.preventDefault()
        if (loading) return;

        const newErrors = {
            contactNumber: validateField("contactNumber", formData.contactNumber),
            street: validateField("street", formData.street),
            city: validateField("city", formData.city),
            state: validateField("state", formData.state),
            postalCode: validateField("postalCode", formData.postalCode),
        };

        setErrors(newErrors);

        if (Object.values(newErrors).some((err) => err !== "")) return;

        if (editingAddressData) {
            const addressPayload = { ...formData, _id: editingAddressData._id || editingAddressData.id };
            if (onEditAddress) onEditAddress(addressPayload);
        } else {
            if (onAddNewAddress) onAddNewAddress(formData);
        }
    };

    const inputStyle = (hasError) => 
        `w-full px-3.5 py-2.5 text-xs sm:text-sm bg-slate-900 border ${
            hasError ? 'border-rose-500 focus:ring-rose-500/20' : 'border-slate-800 focus:border-blue-500 focus:ring-blue-500/20'
        } rounded-xl focus:outline-none focus:ring-2 transition-all text-slate-200 font-normal placeholder-slate-500`;

    
    
    
    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 backdrop-blur-sm p-3 sm:p-4 overflow-y-auto animate-in fade-in duration-200">
            
            <div className="bg-slate-900 border border-slate-800 rounded-2xl shadow-2xl shadow-black/60 w-full max-w-md max-h-[90vh] flex flex-col overflow-hidden transform transition-all my-auto text-slate-100">
                
                <div className="flex items-center justify-between px-5 py-4 bg-slate-950/60 border-b border-slate-800 shrink-0">
                    <div className="flex items-center gap-3">
                        <div className="p-2.5 bg-blue-600/10 text-blue-400 rounded-xl border border-blue-500/20">
                            <FaMapMarkerAlt className="text-sm" />
                        </div>
                        <div>
                            <h3 className="text-sm sm:text-base font-semibold text-slate-100 tracking-tight">
                                {editingAddressData ? "Edit Address" : "Add New Address"}
                            </h3>
                            <p className="text-[11px] text-slate-400 font-normal">Enter your delivery location details</p>
                        </div>
                    </div>
                    <button
                        type="button"
                        onClick={onClose}
                        disabled={loading}
                        className="p-2 text-slate-400 hover:text-slate-100 hover:bg-slate-800 rounded-xl transition-all cursor-pointer disabled:opacity-50"
                    >
                        <FaTimes className="text-sm" />
                    </button>
                </div>

                {/* Custom scrollbar for form body */}
                <form onSubmit={handleSubmit} className="p-5 sm:p-6 space-y-4 overflow-y-auto flex-1 custom-scrollbar">
                    
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                        <div>
                            <label className="flex items-center gap-1.5 text-[11px] font-normal text-slate-400 mb-1.5 tracking-wide">
                                <FaUser className="text-blue-400/80 text-[10px]" />
                                <span>First Name <span className="text-slate-500 lowercase">(Optional)</span></span>
                            </label>
                            <input
                                type="text"
                                name="firstName"
                                value={formData.firstName}
                                onChange={handleChange}
                                placeholder="First name"
                                className={inputStyle(false)}
                            />
                        </div>
                        <div>
                            <label className="flex items-center gap-1.5 text-[11px] font-normal text-slate-400 mb-1.5 tracking-wide">
                                <FaUser className="text-blue-400/80 text-[10px]" />
                                <span>Last Name <span className="text-slate-500 lowercase">(Optional)</span></span>
                            </label>
                            <input
                                type="text"
                                name="lastName"
                                value={formData.lastName}
                                onChange={handleChange}
                                placeholder="Last name"
                                className={inputStyle(false)}
                            />
                        </div>
                    </div>

                    <div>
                        <label className="flex items-center gap-1.5 text-[11px] font-normal text-slate-400 mb-1.5 tracking-wide">
                            <FaPhone className="text-blue-400/80 text-[10px]" />
                            <span>Contact Number <span className="text-rose-500">*</span></span>
                        </label>
                        <input
                            type="tel"
                            inputMode="numeric"
                            name="contactNumber"
                            value={formData.contactNumber}
                            onChange={handleChange}
                            maxLength="10"
                            placeholder="10-digit mobile number"
                            className={inputStyle(errors.contactNumber)}
                        />
                        {errors.contactNumber && (
                            <p className="text-[11px] font-medium text-rose-400 mt-1 pl-1">{errors.contactNumber}</p>
                        )}
                    </div>

                    <div>
                        <label className="flex items-center gap-1.5 text-[11px] font-normal text-slate-400 mb-1.5 tracking-wide">
                            <FaHome className="text-blue-400/80 text-[10px]" />
                            <span>Street / Area / Colony <span className="text-rose-500">*</span></span>
                        </label>
                        <input
                            type="text"
                            name="street"
                            value={formData.street}
                            onChange={handleChange}
                            placeholder="House No, Building, Street, Area"
                            className={inputStyle(errors.street)}
                        />
                        {errors.street && (
                            <p className="text-[11px] font-medium text-rose-400 mt-1 pl-1">{errors.street}</p>
                        )}
                    </div>

                    <div className="grid grid-cols-2 gap-3.5">
                        <div>
                            <label className="flex items-center gap-1.5 text-[11px] font-normal text-slate-400 mb-1.5 tracking-wide">
                                <FaCity className="text-blue-400/80 text-[10px]" />
                                <span>City <span className="text-rose-500">*</span></span>
                            </label>
                            <input
                                type="text"
                                name="city"
                                value={formData.city}
                                onChange={handleChange}
                                placeholder="City"
                                className={inputStyle(errors.city)}
                            />
                            {errors.city && (
                                <p className="text-[11px] font-medium text-rose-400 mt-1 pl-1">{errors.city}</p>
                            )}
                        </div>
                        <div>
                            <label className="flex items-center gap-1.5 text-[11px] font-normal text-slate-400 mb-1.5 tracking-wide">
                                <FaFlag className="text-blue-400/80 text-[10px]" />
                                <span>State <span className="text-rose-500">*</span></span>
                            </label>
                            <input
                                type="text"
                                name="state"
                                value={formData.state}
                                onChange={handleChange}
                                placeholder="State"
                                className={inputStyle(errors.state)}
                            />
                            {errors.state && (
                                <p className="text-[11px] font-medium text-rose-400 mt-1 pl-1">{errors.state}</p>
                            )}
                        </div>
                    </div>

                    <div className="grid grid-cols-2 gap-3.5 items-start">
                        <div>
                            <label className="flex items-center gap-1.5 text-[11px] font-normal text-slate-400 mb-1.5 tracking-wide">
                                <FaMapPin className="text-blue-400/80 text-[10px]" />
                                <span>Pincode <span className="text-rose-500">*</span></span>
                            </label>
                            <input
                                type="text"
                                inputMode="numeric"
                                name="postalCode"
                                value={formData.postalCode}
                                onChange={handleChange}
                                maxLength="6"
                                placeholder="6-digit Pincode"
                                className={inputStyle(errors.postalCode)}
                            />
                            {errors.postalCode && (
                                <p className="text-[11px] font-medium text-rose-400 mt-1 pl-1">{errors.postalCode}</p>
                            )}
                        </div>
                        <div>
                            <label className="flex items-center gap-1.5 text-[11px] font-normal text-slate-400 mb-1.5 tracking-wide">
                                <FaHome className="text-blue-400/80 text-[10px]" />
                                <span>Address Type</span>
                            </label>
                            <div className="relative">
                                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-blue-400/80">
                                    {formData.addressType === "Home" && <FaHome className="text-xs" />}
                                    {formData.addressType === "Work" && <FaBriefcase className="text-xs" />}
                                    {formData.addressType === "Other" && <FaBuilding className="text-xs" />}
                                </div>
                                <select
                                    name="addressType"
                                    value={formData.addressType}
                                    onChange={handleChange}
                                    className="w-full pl-9 pr-8 py-2.5 text-xs sm:text-sm bg-slate-900 border border-slate-800 rounded-xl focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 transition-all text-slate-200 font-normal cursor-pointer appearance-none"
                                >
                                    <option value="Home" className="bg-slate-900 text-slate-200">Home</option>
                                    <option value="Work" className="bg-slate-900 text-slate-200">Work</option>
                                    <option value="Other" className="bg-slate-900 text-slate-200">Other</option>
                                </select>
                                <div className="absolute inset-y-0 right-0 pr-3.5 flex items-center pointer-events-none text-slate-400">
                                    <FaChevronDown className="text-[10px]" />
                                </div>
                            </div>
                        </div>
                    </div>


                    {showSetDefault && (
                        <div className="flex items-center gap-3 pt-2">
                            <input
                                type="checkbox"
                                name="isDefault"
                                id="isDefault"
                                checked={formData.isDefault}
                                onChange={handleChange}
                                className="w-4 h-4 text-blue-600 border-slate-700 rounded focus:ring-blue-500 accent-blue-600 cursor-pointer shrink-0 bg-slate-950"
                            />
                            <label htmlFor="isDefault" className="text-xs font-normal text-slate-300 cursor-pointer select-none leading-snug">
                                Make this my default delivery address
                            </label>
                        </div>
                    )}

                    <div className="pt-4 flex items-center gap-3 border-t border-slate-800">
                        <button
                            type="button"
                            onClick={onClose}
                            disabled={loading}
                            className="w-1/2 py-2.5 text-xs sm:text-sm font-semibold text-slate-300 bg-slate-800 hover:bg-slate-700 active:scale-98 rounded-xl transition-all cursor-pointer border border-slate-700 disabled:opacity-50"
                        >
                            Cancel
                        </button>
                        <button
                            type="submit"
                            disabled={loading}
                            className="w-1/2 py-2.5 text-xs sm:text-sm font-semibold text-white bg-blue-600 hover:bg-blue-500 active:scale-98 rounded-xl shadow-lg shadow-blue-600/25 transition-all cursor-pointer flex items-center justify-center gap-2 disabled:opacity-70 disabled:cursor-not-allowed"
                        >
                            {loading ? (
                                <>
                                    <FaSpinner className="animate-spin text-sm" />
                                    <span>Processing...</span>
                                </>
                            ) : (
                                editingAddressData ? "Update Address" : "Save Address"
                            )}
                        </button>
                    </div>

                </form>
            </div>
        </div>
    );
};

export default AddressFormModal;