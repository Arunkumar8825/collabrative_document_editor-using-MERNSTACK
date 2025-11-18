import { createContext, useContext, useState, useEffect, useMemo } from "react";
import { io } from "socket.io-client";

const SupplierContext = createContext();

export const SupplierProvider = ({ children }) => {
  const [shouldUpdate, setShouldUpdate] = useState(false);
  const [loading, setLoading] = useState(false);
  const [currentDoc, setCurrentDoc] = useState(null);
  const [quill, setQuill] = useState(null);
  const [darkMode, setDarkMode] = useState(false);

  const triggerUpdate = () => setShouldUpdate((prev) => !prev);

  // ✅ Use both polling + websocket (more stable)
  const socket = useMemo(() => {
    const url = import.meta.env.VITE_APP_SOCKET_URL || "http://localhost:8000";
    return io(url, {
      transports: ["polling", "websocket"], // 👈 allow both
      reconnection: true,
      reconnectionAttempts: 5,
    });
  }, []);

  useEffect(() => {
    if (socket) {
      console.log("✅ Connected to socket server:", socket.id);
    }
    return () => {
      socket.disconnect();
    };
  }, [socket]);

  return (
    <SupplierContext.Provider
      value={{
        darkMode,
        setDarkMode,
        shouldUpdate,
        triggerUpdate,
        loading,
        setLoading,
        quill,
        setQuill,
        currentDoc,
        setCurrentDoc,
        socket,
      }}
    >
      {children}
    </SupplierContext.Provider>
  );
};

export const useSupplier = () => useContext(SupplierContext);
