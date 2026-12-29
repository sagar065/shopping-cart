import  { useState, useEffect, useRef } from 'react';
import { updateProfile, updateDisplayPicture } from '../../services/operations/profileAPI';
import { toast } from "react-hot-toast"
import { useDispatch, useSelector } from 'react-redux';
import { 
    FaCamera, 
    FaPen, 
    FaCheckCircle, 
    FaUser, 
    FaEnvelope, 
    FaCalendarAlt, 
    FaInfoCircle, 
    FaSpinner,
    FaTimes,
    FaMars,
    FaVenus,
    FaGenderless
} from 'react-icons/fa';






const PersonalInfo = () => {

    const dispatch = useDispatch()
    const { user, token, loading } = useSelector((state) => state.auth)
  
    //editing state
    const [isEditing, setIsEditing] = useState(false);

    // profile picture state
    const [imageFile, setImageFile] = useState(null);
    const [previewSource, setPreviewSource] = useState(null);
    const fileInputRef = useRef(null);


    const [formData, setFormData] = useState({
        firstName: '',
        lastName: '',
        gender: '',
        dateOfBirth: '',
        about: '',
    });

    
    //loading user data
    useEffect(() => {
        if (user) {
            setFormData({
                firstName: user?.firstName || '',
                lastName: user?.lastName || '',
                gender: user?.additionalDetails?.gender || '',
                dateOfBirth: user?.additionalDetails?.dateOfBirth 
                    ? new Date(user.additionalDetails.dateOfBirth).toISOString().split('T')[0] 
                    : '',
                about: user?.additionalDetails?.about || '',
            });
            if (!imageFile) {
                setPreviewSource(user?.image || null);
            }
        }
    }, [user]);

    
    //photo selection handler
    const handleFileChange = (e) => {
        const file = e.target.files[0];
        if (file) {
            setImageFile(file);
            previewFile(file);
        }
    };

    
    //generate preview for selected image
    const previewFile = (file) => {
        const reader = new FileReader();
        reader.readAsDataURL(file);
        reader.onloadend = () => {
            setPreviewSource(reader.result);
        };
    };

    
    // photo upload handler
    const handleFileUpload = async () => {
        if (!imageFile || loading) return;
        try {
            const formDataImg = new FormData();
            formDataImg.append('displayPicture', imageFile);
            
            await dispatch(updateDisplayPicture(formDataImg, token));
            setImageFile(null);
        } catch (error) {
            console.log("ERROR UPLOADING PICTURE...", error)
            toast.error("Failed to upload picture")
        }
    };

    
    const handleOnChange = (e) => {
        setFormData((prevData) => ({
            ...prevData,
            [e.target.name]: e.target.value,
        }));
    };

   
    const handleOnSubmit = async (e) => {
        e.preventDefault()
        if (!token) return; 
        
        const result = await dispatch(updateProfile(formData, token))
        if(result) {
            setIsEditing(false)
        }     
    }


    const genderOptions = [
        { label: 'Male', icon: <FaMars className="text-blue-400" /> },
        { label: 'Female', icon: <FaVenus className="text-pink-400" /> },
        { label: 'Other', icon: <FaGenderless className="text-purple-400" /> },
    ];

    

    const inputStyle = 
        "w-full h-11 bg-slate-900 border border-slate-800 rounded-xl px-4 text-sm text-slate-100 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 placeholder-slate-500 transition duration-200 tracking-wide disabled:bg-slate-900/50 disabled:text-slate-400 disabled:cursor-not-allowed";

    
    
    
    
    return (
        <div className="space-y-6">
            
            {/* ================= TOP CARD: PROFILE PICTURE SECTION ================= */}
            <div className="bg-slate-900 rounded-2xl p-6 text-white shadow-xl border border-slate-800 relative overflow-hidden">
                <div className="absolute -top-10 -right-10 w-40 h-40 bg-indigo-600/20 rounded-full blur-3xl pointer-events-none"></div>
                
                <div className="flex flex-col sm:flex-row items-center gap-6 relative z-10">
                    
                    <div className="relative group">
                        <img
                            src={
                                previewSource || 
                                user?.image || 
                                `https://api.dicebear.com/7.x/initials/svg?seed=${user?.firstName || 'User'}`
                            }
                            alt="Profile Avatar"
                            className="w-24 h-24 sm:w-28 sm:h-28 rounded-full object-cover border-2 border-indigo-500/40 shadow-xl transition-all duration-300 group-hover:border-indigo-400"
                        />

                        <input
                            type="file"
                            ref={fileInputRef}
                            onChange={handleFileChange}
                            accept="image/png, image/jpeg, image/jpg, image/webp"
                            className="hidden"
                        />
                        
                        <button
                            type="button"
                            onClick={() => fileInputRef.current.click()}
                            disabled={loading}
                            className="absolute bottom-1 right-1 bg-indigo-600 hover:bg-indigo-500 text-white p-2.5 rounded-full shadow-lg transition-all hover:scale-110 border-2 border-slate-900 cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
                            title="Change Profile Picture"
                        >
                            <FaCamera className="text-xs" />
                        </button>
                    </div>

                    <div className="text-center sm:text-left space-y-2 flex-1">
                        <div className="flex flex-col sm:flex-row sm:items-center gap-2">
                            <h2 className="text-xl font-bold tracking-wide text-slate-100">
                                {user?.firstName ? `${user?.firstName} ${user?.lastName || ''}` : "Your Name"}
                            </h2>
                            <span className="inline-flex items-center gap-1 text-[10px] bg-emerald-500/10 text-emerald-400 font-semibold px-2.5 py-0.5 rounded-full border border-emerald-500/20 w-fit mx-auto sm:mx-0">
                                <FaCheckCircle className="text-[9px]" /> Verified Profile
                            </span>
                        </div>

                        <p className="text-xs text-slate-400 max-w-md line-clamp-1 font-medium">
                            {formData.about || user?.additionalDetails?.about || "Add a bio to let people know more about you."}
                        </p>

                        {imageFile && (
                            <div className="pt-2 flex items-center justify-center sm:justify-start gap-3">
                                <button
                                    type="button"
                                    onClick={handleFileUpload}
                                    disabled={loading}
                                    className={`px-5 py-2 text-xs font-bold rounded-xl transition-all shadow-lg flex items-center gap-2 ${
                                        loading 
                                            ? 'bg-indigo-900/80 text-indigo-300 cursor-not-allowed border border-indigo-700/50' 
                                            : 'bg-indigo-600 hover:bg-indigo-500 text-white cursor-pointer active:scale-95'
                                    }`}
                                >
                                    {loading ? (
                                        <>
                                            <FaSpinner className="animate-spin text-xs" />
                                            <span>Uploading...</span>
                                        </>
                                    ) : (
                                        <span>Save New Photo</span>
                                    )}
                                </button>
                                
                                <button
                                    type="button"
                                    onClick={() => {
                                        setImageFile(null);
                                        setPreviewSource(user?.image || null);
                                    }}
                                    disabled={loading}
                                    className="text-xs text-slate-400 hover:text-slate-200 underline cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed flex items-center gap-1"
                                >
                                    <FaTimes className="text-[10px]" /> Cancel
                                </button>
                            </div>
                        )}
                    </div>
                </div>
            </div>


            {/* ================= BOTTOM CARD: FORM SECTION ================= */}
            <div className="bg-slate-900 rounded-2xl border border-slate-800 p-6 sm:p-8 shadow-xl space-y-6">
                
                <div className="flex items-center justify-between border-b border-slate-800 pb-4">
                    <div>
                        <h3 className="text-base sm:text-lg font-bold text-slate-100">
                            Personal Details
                        </h3>
                        <p className="text-xs text-slate-400 font-medium mt-0.5">
                            Manage your name, gender, birthday and bio
                        </p>
                    </div>

                    <button
                        type="button"
                        onClick={() => setIsEditing(!isEditing)}
                        className={`flex items-center gap-2 text-xs font-bold px-4 py-2 rounded-xl transition-all cursor-pointer ${
                            isEditing 
                                ? 'bg-slate-800 text-slate-300 hover:bg-slate-700 border border-slate-700' 
                                : 'bg-indigo-600/10 text-indigo-400 hover:bg-indigo-600/20 border border-indigo-500/30 shadow-2xs'
                        }`}
                    >
                        <FaPen className="text-[10px]" />
                        <span>{isEditing ? 'Cancel Editing' : 'Edit Profile'}</span>
                    </button>
                </div>

                <form onSubmit={handleOnSubmit} className="space-y-4">
                    
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div>
                            <label className="flex items-center gap-1.5 text-[11px] font-semibold text-slate-300 tracking-wider mb-1.5">
                                <FaUser className="text-indigo-400 text-[10px]" />
                                <span>First Name</span>
                            </label>
                            <input
                                type="text"
                                name="firstName"
                                value={formData.firstName}
                                onChange={handleOnChange}
                                disabled={!isEditing}
                                placeholder="Enter first name"
                                className={inputStyle}
                            />
                        </div>

                        <div>
                            <label className="flex items-center gap-1.5 text-[11px] font-semibold text-slate-300 tracking-wider mb-1.5">
                                <FaUser className="text-indigo-400 text-[10px]" />
                                <span>Last Name</span>
                            </label>
                            <input
                                type="text"
                                name="lastName"
                                value={formData.lastName}
                                onChange={handleOnChange}
                                disabled={!isEditing}
                                placeholder="Enter last name"
                                className={inputStyle}
                            />
                        </div>
                    </div>

                    <div>
                        <label className="block text-[11px] font-semibold text-slate-300 tracking-wider mb-1.5">
                            Gender
                        </label>
                        <div className="flex items-center gap-3 max-w-sm">
                            {genderOptions.map((item) => {
                                const isSelected = formData.gender === item.label;
                                return (
                                    <button
                                        key={item.label}
                                        type="button"
                                        disabled={!isEditing}
                                        onClick={() => setFormData({ ...formData, gender: item.label })}
                                        className={`flex-1 flex items-center justify-center gap-2 text-xs font-bold py-2.5 px-3 rounded-xl border transition-all ${
                                            isSelected 
                                                ? 'bg-indigo-600/20 border-indigo-500 text-indigo-300 shadow-md shadow-indigo-500/10' 
                                                : 'bg-slate-900 border-slate-800 text-slate-400 hover:bg-slate-800'
                                        } ${!isEditing ? 'cursor-not-allowed opacity-75' : 'cursor-pointer hover:border-slate-700'}`}
                                    >
                                        <span className="text-sm">{item.icon}</span>
                                        <span>{item.label}</span>
                                    </button>
                                );
                            })}
                        </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 border-t border-slate-800">
                        <div>
                            <label className="flex items-center gap-1.5 text-[11px] font-semibold text-slate-300 tracking-wider mb-1.5">
                                <FaEnvelope className="text-indigo-400 text-[10px]" />
                                <span>Email Address</span>
                                <span className="text-[10px] text-slate-500 font-normal">(Non-editable)</span>
                            </label>
                            <input
                                type="email"
                                value={user?.email || ''}
                                disabled
                                className={inputStyle}
                            />
                        </div>

                        <div>
                            <label className="flex items-center gap-1.5 text-[11px] font-semibold text-slate-300 tracking-wider mb-1.5">
                                <FaCalendarAlt className="text-indigo-400 text-[10px]" />
                                <span>Date of Birth</span>
                            </label>
                            
                            <div className="relative flex items-center">
                                <input
                                    type="date"
                                    name="dateOfBirth"
                                    value={formData.dateOfBirth}
                                    onChange={handleOnChange}
                                    disabled={!isEditing}
                                    className={inputStyle}
                                    style={{ colorScheme: 'dark' }}
                                />
                            </div>
                        </div>
                    </div>

                    <div>
                        <label className="flex items-center gap-1.5 text-[11px] font-semibold text-slate-300 tracking-wider mb-1.5">
                            <FaInfoCircle className="text-indigo-400 text-[10px]" />
                            <span>About / Bio</span>
                        </label>
                        <textarea
                            name="about"
                            rows={3}
                            value={formData.about}
                            onChange={handleOnChange}
                            disabled={!isEditing}
                            placeholder="Write a brief bio about yourself..."
                            className="w-full bg-slate-900 border border-slate-800 rounded-xl p-3.5 text-sm text-slate-100 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 placeholder-slate-500 transition duration-200 resize-none disabled:bg-slate-900/50 disabled:text-slate-400 disabled:cursor-not-allowed"
                        />
                    </div>

                    {isEditing && (
                        <div className="pt-2 flex justify-end">
                            <button
                                type="submit"
                                className="px-7 py-3 bg-blue-600 hover:bg-blue-500 text-white font-semibold rounded-xl transition duration-200 text-sm shadow-md cursor-pointer active:scale-95"
                            >
                                Save Changes
                            </button>
                        </div>
                    )}

                </form>
            </div>
        </div>
    );
};

export default PersonalInfo;