import React from "react";
import ReactDOM from "react-dom/client";
import { Provider } from "react-redux";
import { RouterProvider } from "react-router-dom";
import { Toaster } from "react-hot-toast";
import { store } from "./app/store";
import { router } from "./routes/router";
import "./styles.css";

const initialTheme = localStorage.getItem("buildtogether_theme") || "dark";
document.documentElement.classList.toggle("theme-light", initialTheme === "light");

ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <Provider store={store}>
      <RouterProvider router={router} />
      <Toaster
        position="top-right"
        toastOptions={{
          style: { background: "#101827", color: "#fff", border: "1px solid #263148" }
        }}
      />
    </Provider>
  </React.StrictMode>
);
