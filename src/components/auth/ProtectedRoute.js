import { useSelector } from "react-redux"
import { Navigate } from "react-router-dom"
import { toast } from "react-toastify"
import { useEffect } from "react"



function ProtectedRoute({ children, allowedRole }) {
  const { token, user } = useSelector((state) => state.auth)

  useEffect(() => {
    if (token && user && allowedRole && !allowedRole.includes(user?.accountType)) {
      toast.error("You do not have permission to access this page!")
    }
  }, [token, user, allowedRole ])

  if (!token || token === "null") {
    return <Navigate to="/login" replace/>
    
  }

  if (allowedRole && !allowedRole.includes(user?.accountType)) {
    return <Navigate to="/" replace/>
  }

  return children
}

export default ProtectedRoute