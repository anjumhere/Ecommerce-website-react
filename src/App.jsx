import React, { useState, lazy, Suspense } from "react";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import axios from "axios";

const Home = lazy(() => import("./pages/Home"));
const Products = lazy(() => import("./pages/Products"));
const Contact = lazy(() => import("./pages/Contact"));
const About = lazy(() => import("./pages/About"));
const Cart = lazy(() => import("./pages/Cart"));
const SignIn = lazy(() => import("./pages/SignIn"));

import Navbar from "./components/Navbar";
import Footer from "./components/Footer";

// `needsTheme: false` for pages (like SignIn) that don't take a theme prop.
const ROUTES = [
  { path: "/", element: Home },
  { path: "/products", element: Products },
  { path: "/about", element: About },
  { path: "/contact", element: Contact },
  { path: "/cart", element: Cart },
  { path: "/signin", element: SignIn, needsTheme: false },
];

const App = () => {
  const [openDropDown, setOpenDropDown] = useState(false);
  const [userLocation, setUserLocation] = useState(null);
  const [theme, setTheme] = useState("light");

  const toggleTheme = () =>
    setTheme((prev) => (prev === "light" ? "dark" : "light"));

  const getLocation = () => {
    if (!navigator.geolocation) {
      console.error("Geolocation is not supported by this browser.");
      return;
    }

    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        const { latitude, longitude } = pos.coords;
        const url = `https://nominatim.openstreetmap.org/reverse?lat=${latitude}&lon=${longitude}&format=json`;
        try {
          const response = await axios.get(url);
          setUserLocation(response.data.address);
          setOpenDropDown(false);
        } catch (error) {
          console.error("Failed to fetch location:", error);
        }
      },
      (error) => {
        console.error("Failed to get position:", error);
      },
    );
  };

  return (
    <div className={theme === "dark" ? "dark" : ""}>
      <BrowserRouter>
        <Navbar
          userLocation={userLocation}
          getLocation={getLocation}
          openDropDown={openDropDown}
          setOpenDropDown={setOpenDropDown}
          theme={theme}
          toggleTheme={toggleTheme}
        />

        <Suspense fallback={<div className="p-10 text-center">Loading...</div>}>
          <Routes>
            {ROUTES.map(({ path, element: Element, needsTheme = true }) => (
              <Route
                key={path}
                path={path}
                element={needsTheme ? <Element theme={theme} /> : <Element />}
              />
            ))}
          </Routes>
        </Suspense>

        <Footer theme={theme} />
      </BrowserRouter>
    </div>
  );
};

export default App;
