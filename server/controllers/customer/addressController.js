const User = require("../../models/User")
const mongoose = require("mongoose")


//helper function to validate address payload
const validateAddressPayload = (data, isUpdate = false) => {
    const hasNumber = /\d/;
    const isNumeric = (str) => /^\d+$/.test(str);

    if (!isUpdate) {
        const { street, city, state, postalCode, contactNumber } = data;
        if (!street || !city || !state || !postalCode || !contactNumber) {
            return "All fields are required";
        }
    }

    // City Validation
    if (data.city !== undefined) {
        const cityStr = data.city.toString().trim();
        if (hasNumber.test(cityStr)) {
            return "City name cannot contain numbers";
        }
    }

    // State Validation
    if (data.state !== undefined) {
        const stateStr = data.state.toString().trim();
        if (hasNumber.test(stateStr)) {
            return "State name cannot contain numbers";
        }
    }

    // Postal Code Validation
    if (data.postalCode !== undefined) {
        const postalStr = data.postalCode.toString().trim();
        if (!isNumeric(postalStr)) {
            return "Postal Code must contain only numbers";
        }
        if (postalStr.length !== 6) {
            return "Postal Code must be exactly 6 digits long";
        }
        if (new Set(postalStr).size === 1) {
            return "Enter a valid postal code";
        }
    }

    // Contact Number Validation
    if (data.contactNumber !== undefined) {
        const contactStr = data.contactNumber.toString().trim();
        if (!isNumeric(contactStr)) {
            return "Contact Number must contain only numbers";
        }
        if (contactStr.length !== 10) {
            return "Contact number must be exactly 10 digits long";
        }
        if (new Set(contactStr).size === 1) {
            return "Enter a valid contact number";
        }
    }

    return null;
};



// ****************************************
// Add address controller
// ****************************************

exports.addAddress = async (req, res) => {
    try {
        const userId = req.user.id;

        const validationError = validateAddressPayload(req.body, false);
        if (validationError) {
            return res.status(400).json({ success: false, message: validationError });
        }

        const { street, city, state, postalCode, contactNumber, firstName, lastName, isDefault, addressType } = req.body;

        const user = await User.findById(userId);
        if (!user) {
            return res.status(404).json({ success: false, message: "User not found" });
        }

        const finalFirstName = firstName?.trim() || user.firstName || "";     
        const finalLastName = lastName?.trim() || user.lastName || "";

        const rawType = addressType ? String(addressType).trim() : "Home";
        const formattedType = rawType.charAt(0).toUpperCase() + rawType.slice(1).toLowerCase();

        
        // Function to sanitize and normalize strings for comparison
        const sanitize = (str) => str ? str.toString().trim().toLowerCase().replace(/\s+/g, "") : "";

        // Sanitize the new address fields for comparison
        const cleanNewStreet = sanitize(street);
        const cleanNewPostal = sanitize(postalCode);
        const cleanNewContact = sanitize(contactNumber);

        // Check for duplicate address: If the new address fields match any existing address, return an error.
        const isDuplicate = user.addresses.some(addr => {
            return sanitize(addr.street) === cleanNewStreet &&
                   sanitize(addr.postalCode) === cleanNewPostal &&
                   sanitize(addr.contactNumber) === cleanNewContact;
        });

        if (isDuplicate) {
            return res.status(400).json({ success: false, message: "This address is already registered in your profile" });
        }

        let makeDefault = isDefault || (user.addresses.length === 0);
        if (makeDefault) {
            await User.updateOne({ _id: userId }, { $set: { "addresses.$[].isDefault": false } });
        }

        const newAddress = {
            firstName: finalFirstName,
            lastName: finalLastName,
            street, city, state, postalCode, contactNumber,
            isDefault: makeDefault,
            addressType: formattedType
        };

        const updatedUser = await User.findByIdAndUpdate(userId, 
            { 
                $push: { 
                    addresses: newAddress 
                } 
            }, 
            { new: true }
        );
       
        return res.status(200).json({
            success: true,
            message: "Address added successfully",
            address: updatedUser.addresses
        });

    } catch (error) {
        console.error("Internal server error", error);
        return res.status(500).json({ success: false, message: "Error adding address", error: error.message });
    }
};


// ****************************************
// Get address controller
// ****************************************

exports.getAllAddress = async (req, res) => {
    try {
        const userId = req.user.id;

        const user = await User.findById(userId).select("addresses");
        if (!user) {
            return res.status(404).json({
                success: false,
                message: "User not found"
            });
        }

        return res.status(200).json({
            success: true,
            message: "Addresses retrieved successfully",
            address: user.addresses
        });

    }
    catch (error) {
        console.error("Internal server error", error);
        return res.status(500).json({
            success: false,
            message: "Error retrieving addresses",
            error: error.message
        });
    }
}



// ****************************************
// Update address controller
// ****************************************

exports.updateAddress = async (req, res) => {
    try {
        const { id } = req.params;
        const userId = req.user.id;

        if (!id || !mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({ success: false, message: "Valid Address Id is required" });
        }

        // Validate the request body for update
        const validationError = validateAddressPayload(req.body, true);
        if (validationError) {
            return res.status(400).json({ success: false, message: validationError });
        }

        let updateData = { ...req.body };
        const user = await User.findById(userId);
        if (!user) {
            return res.status(404).json({ success: false, message: "User not found" });
        }

        const existingTargetAddress = user.addresses.id(id);
        if (!existingTargetAddress) {
            return res.status(404).json({ success: false, message: "Address not found" });
        }

        if (updateData.addressType) {
            const type = updateData.addressType.toString();
            updateData.addressType = type.charAt(0).toUpperCase() + type.slice(1).toLowerCase();
        }

        // Determine the final values for street, postalCode, and contactNumber
        const finalStreet = updateData.street !== undefined 
            ? updateData.street 
            : existingTargetAddress.street;
        
        const finalPostalCode = updateData.postalCode !== undefined 
            ? updateData.postalCode 
            : existingTargetAddress.postalCode;
        
        const finalContactNumber = updateData.contactNumber !== undefined 
            ? updateData.contactNumber 
            : existingTargetAddress.contactNumber;

        
            // Function to sanitize and normalize strings for comparison
        const sanitize = (str) => str ? str.toString().trim().toLowerCase().replace(/\s+/g, "") : "";
        const cleanNewStreet = sanitize(finalStreet);
        const cleanNewPostal = sanitize(finalPostalCode);
        const cleanNewContact = sanitize(finalContactNumber);

        
        // Check for duplicate address: If the new address fields match any existing address (excluding the one being updated), return an error.
        const isDuplicate = user.addresses.some(addr => {
            if (addr._id.toString() === id) return false;
            return sanitize(addr.street) === cleanNewStreet &&
                   sanitize(addr.postalCode) === cleanNewPostal &&
                   sanitize(addr.contactNumber) === cleanNewContact;
        });

        if (isDuplicate) {
            return res.status(400).json({ success: false, message: "This address is already registered in another profile entry" });
        }

        if (updateData.isDefault === true) {
            await User.updateOne({ _id: userId }, { $set: { "addresses.$[].isDefault": false } });
        }

        const setQuery = {};
        Object.keys(updateData).forEach(key => {
            setQuery[`addresses.$.${key}`] = updateData[key];
        });

        const updatedUser = await User.findOneAndUpdate(
            { _id: userId, "addresses._id": id },
            { $set: setQuery },
            { new: true, runValidators: true }
        );

        const updatedAddress = updatedUser.addresses.id(id);

        return res.status(200).json({
            success: true,
            message: "Address updated successfully",
            address: updatedAddress,
            addresses: updatedUser.addresses
        });

    } catch (error) {
        console.error("Internal server error", error);
        return res.status(500).json({ success: false, message: "Error updating address", error: error.message });
    }
};



// ****************************************
// Delete address controller
// ****************************************

exports.deleteAddress = async (req,res) => {
    try{
        const { id } = req.params
        const userId = req.user.id
        
        if(!id || !mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({
                success:false,
                message:"Valid Address Id is required"
            })
        }

        const user = await User.findById(userId) 
        if(!user) {
            return res.status(404).json({
                success:false,
                message:"User not found"
            })
        }

        const addressToDelete = user.addresses.id(id)
        if (!addressToDelete) {
            return res.status(404).json({
                success:false,
                message:"Address not found or already deleted"
            })
        }

        const wasDefault = addressToDelete.isDefault
        
        const updatedUser = await User.findOneAndUpdate(
            {
                _id:userId,
                "addresses._id": id
            },
            {
                $pull: {
                    "addresses": {  _id: id } 
                }
            },
            { new:true }
        )

        if (wasDefault && updatedUser.addresses.length > 0) {
            updatedUser.addresses[0].isDefault = true
            await updatedUser.save()
        }

        return res.status(200).json({
            success:true,
            message:"Address deleted successfully",
            address:updatedUser.addresses
        })
    }
    catch (error) {
        console.error("Internal server error", error)
            return res.status(500).json({
                success:false,
                message:"Error updating addresses",
                error:error.message
            })
    }
}

