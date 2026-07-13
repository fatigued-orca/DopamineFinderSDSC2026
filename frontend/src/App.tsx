import { BrowserRouter, Route, Routes } from "react-router";
import ProfilePage from "./pages/Profile/UserProfile";


export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/track/:shipmentId" element={<ProfilePage />} />
      </Routes>
    </BrowserRouter>
  );
}
