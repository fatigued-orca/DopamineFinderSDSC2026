import { Route, Routes } from "react-router";
import ProfilePage from "./pages/Profile/UserProfile";
import './App.css'

export default function App() {
  return (
    <Routes>
      <Route path="/profile/:userId" element={<ProfilePage />} />
    </Routes>
  );
}
