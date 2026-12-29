import { Navigate } from "react-router-dom";
import { useSelector } from "react-redux";
import { ACCOUNT_TYPE } from "../../utils/constants";



const AdminBlockRoute = ({ children }) => {
  const { user } = useSelector((state) => state.auth || {})

  if (user?.accountType === ACCOUNT_TYPE.ADMIN) {
    return <Navigate to="/admin" replace />
  }

  return children;
}

export default AdminBlockRoute;