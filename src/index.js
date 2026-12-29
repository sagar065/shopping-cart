import React from "react";
import ReactDOM from "react-dom/client";
import App from "./App";
import "./index.css";
import { Provider } from 'react-redux'
import { store } from "./redux/store";
import { BrowserRouter } from "react-router-dom";
import { Toaster } from 'react-hot-toast'
import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css"
import { GoogleOAuthProvider } from "@react-oauth/google";
import AuthCheck from "./components/common/AuthCheck";


const root = ReactDOM.createRoot(document.getElementById("root"));

root.render(
  <BrowserRouter>
    <Provider store={store}>
      <GoogleOAuthProvider clientId={process.env.REACT_APP_GOOGLE_CLIENT_ID}>
        <AuthCheck/>
        <App />
        <Toaster />
        <ToastContainer/>       
      </GoogleOAuthProvider>
    </Provider>
  </BrowserRouter>
);
  
  
