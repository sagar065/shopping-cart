import { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { logout } from "../../services/operations/authAPI";
import { useNavigate } from "react-router-dom";





const AuthCheck = () => {
const dispatch = useDispatch()
const navigate = useNavigate()
const { token } = useSelector((state) => state.auth)

useEffect(() => {
    const checkToken = () => {
        const storedToken = localStorage.getItem("token")

        if (token && !storedToken) {
            dispatch(logout(navigate, "/login", false))
        }
    };

    checkToken()

    const interval = setInterval(checkToken, 1000)

    return () => clearInterval(interval)

}, [token, dispatch])

return null

}

export default AuthCheck