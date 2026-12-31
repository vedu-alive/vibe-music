import "./App.css";
import { useEffect } from "react";
import { Route, Routes } from "react-router-dom";
import { AuthenticateWithRedirectCallback } from "@clerk/clerk-react";
import { Toaster } from "react-hot-toast";
import Home from "./pages/home/home";
import AuthCallback from "./pages/auth-callback/AuthCallback";
import MainLayout from "./components/Layout/MainLayout";
import Chat from "./pages/chat/Chat";
import Albums from "./pages/albums/Album";
import Admin from "./pages/admin/Admin";
import Browse from "./pages/browse/Browse";
import Error404 from "./pages/Error404/Error404";
import VideoCallDialog from "./components/Layout/components/VideoCallDialog";
import MessageNotifications from "./components/MessageNotifications";
import { useChatStore } from "./store/useChatStore";
import { useCallStore } from "./store/useCallStore";

function App() {
  const socket = useChatStore((s) => s.socket);
  const bindSocket = useCallStore((s) => s.bindSocket);

  //* listen for calls on every page, not just inside the main layout
  useEffect(() => bindSocket(socket), [socket, bindSocket]);

  return (
    <>
      <Routes>
        <Route
          path="/sso-callback"
          element={<AuthenticateWithRedirectCallback signUpForceRedirectUrl={"/auth-callback"} />}
        />
        <Route path="/auth-callback" element={<AuthCallback />} />
        <Route path="/admin" element={<Admin />} />
        <Route path="/" element={<MainLayout />}>
          <Route path="/" element={<Home />} />
          <Route path="/browse" element={<Browse />} />
          <Route path="/chat" element={<Chat />} />
          <Route path="/albums/:albumId" element={<Albums />} />
          <Route path="*" element={<Error404 />} />
        </Route>
      </Routes>
      <VideoCallDialog />
      <MessageNotifications />
      <Toaster />
    </>
  );
}

export default App;
