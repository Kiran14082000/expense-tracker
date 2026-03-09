import { BrowserRouter, Routes, Route } from "react-router-dom";
import { AppProvider } from "./context/AppContext";
import Landing from "./pages/Landing";
import Profile from "./pages/Profile";
import Club from "./pages/Club";
import BillScanner from "./pages/BillScanner";
import Summary from "./pages/Summary";

export default function App() {
  return (
    <AppProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Landing />} />
          <Route path="/profile" element={<Profile />} />
          <Route path="/club" element={<Club />} />
          <Route path="/scan" element={<BillScanner />} />
          <Route path="/summary" element={<Summary />} />
        </Routes>
      </BrowserRouter>
    </AppProvider>
  );
}