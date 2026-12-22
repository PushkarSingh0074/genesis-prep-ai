import React from "react";
import ReactDOM from "react-dom/client";
import App from "./App.jsx";
import "./index.css";

import { BrowserRouter } from "react-router-dom";
import { AuthProvider } from "./context/AuthContext.jsx";

import { Toaster } from "react-hot-toast";
import { ConfirmHost } from "./components/ConfirmDialog.jsx";

ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <BrowserRouter>
      <AuthProvider>
        <App />
      </AuthProvider>

      <ConfirmHost />
      <Toaster
        position="bottom-right"
        containerStyle={{ bottom: 76 }}
        reverseOrder={false}
      />
    </BrowserRouter>
  </React.StrictMode>
);