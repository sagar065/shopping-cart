import {
    FaHome, 
    FaBriefcase, 
    FaMapMarkerAlt,
} from "react-icons/fa"


export const getAddressIcon = (addressType) => {
    const normalizedType = addressType?.toString().toLowerCase()
    if (normalizedType === 'Work') return <FaBriefcase className="text-xs" />
    if (normalizedType === 'Other') return <FaMapMarkerAlt className="text-xs" />
    return <FaHome className="text-xs" />
}


