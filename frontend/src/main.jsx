import React from "react";
import ReactDOM from "react-dom/client";

import App from "./App";

import "./index.css";
import "leaflet/dist/leaflet.css";

// Step 1: Add the Toast Container Imports
import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

ReactDOM.createRoot(
  document.getElementById("root")
).render(
  <React.StrictMode>
    <App />
    {/* Step 1: Include the container next to <App /> */}
    <ToastContainer
      position="top-right"
      autoClose={2500}
      hideProgressBar={false}
      newestOnTop
      closeOnClick
      pauseOnHover
      draggable
      theme="dark"
    />
  </React.StrictMode>
);