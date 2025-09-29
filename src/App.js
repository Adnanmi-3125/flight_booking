import logo from "./logo.svg";
import "./App.css";
import { BrowserRouter, Routes, Route } from "react-router-dom";
// we will be importing all the pages here
import Search from "./pages/Search.tsx";
import Seats from "./pages/Seats.tsx";
import Itinerary from "./pages/Itinerary.tsx";

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Search />} />
        <Route path="/seats/:id" element={<Seats />} />
        <Route path="/itinerary/:id" element={<Itinerary />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
