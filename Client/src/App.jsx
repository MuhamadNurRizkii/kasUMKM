import AppRoutes from "./routes/AppRoutes";
import { AuthProvider } from "./contexts/AuthContext";
import { Toaster } from "react-hot-toast";

function App() {
  return (
    <AuthProvider>
      <Toaster
        position="top-right"
        toastOptions={{
          duration: 3000,
          style: {
            fontFamily: "'Plus Jakarta Sans', sans-serif",
            fontSize: "14px",
            borderRadius: "12px",
            padding: "12px 16px",
          },
          success: {
            style: {
              background: "#E5F1E8",
              color: "#285C45",
              border: "1px solid rgba(40, 92, 69, 0.2)",
            },
            iconTheme: {
              primary: "#285C45",
              secondary: "#E5F1E8",
            },
          },
          error: {
            style: {
              background: "#FEE2E2",
              color: "#991B1B",
              border: "1px solid rgba(239, 68, 68, 0.2)",
            },
            iconTheme: {
              primary: "#DC2626",
              secondary: "#FEE2E2",
            },
          },
        }}
      />
      <AppRoutes />
    </AuthProvider>
  );
}

export default App;
