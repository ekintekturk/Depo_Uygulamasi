import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { Toaster } from "react-hot-toast";
import "bootstrap/dist/css/bootstrap.min.css";
import "bootstrap-icons/font/bootstrap-icons.css"; // Profesyonel ikon seti (emoji yerine)
import "./index.css"; // Tasarim dokunuslarimiz
import "./api-setup.js"; // Merkezi bekci: otomatik token + oturum suresi kontrolu
import App from "./App.jsx";
import { DilProvider } from "./ceviri.jsx"; // TR/EN dil destegi

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <DilProvider>
      <App />
    </DilProvider>
    <Toaster
      position="top-right"
      toastOptions={{
        duration: 3500,
        style: { fontFamily: "inherit", fontSize: "0.9rem" },
      }}
    />
  </StrictMode>,
);
