import { BrowserRouter, Route, Routes } from "react-router";
import { TrackShipmentPage } from "./pages/TrackShipmentPage";

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/track/:shipmentId" element={<TrackShipmentPage />} />
      </Routes>
    </BrowserRouter>
  );
}
