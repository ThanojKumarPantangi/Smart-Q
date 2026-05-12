import { useEffect, useState } from "react";
import { BrowserRouter } from "react-router-dom";
import { SpeedInsights } from "@vercel/speed-insights/react";
import AuthInitializer from "./components/auth/AuthInitializer.jsx";
import { SocketProvider } from "./context/SocketProvider.jsx";

import App from "./App.jsx";
import Toast from "./components/ui/Toast.jsx";
import { registerToastHandler } from "./utils/toastBus.js";

export default function Root() {
  const [toast, setToast] = useState(null);

  useEffect(() => {
    registerToastHandler(setToast);
  }, []);

  return (
    <BrowserRouter> 
        <SocketProvider>  
          <AuthInitializer />
          <App />
          <SpeedInsights/>

          {toast && (
            <Toast
              type={toast.type}
              message={toast.message}
              onClose={() => setToast(null)}
            />
          )}
        </SocketProvider>
    </BrowserRouter>
  );
}
