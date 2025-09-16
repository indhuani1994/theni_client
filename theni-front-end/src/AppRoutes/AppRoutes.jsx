import { BrowserRouter, Routes, Route, useLocation } from "react-router-dom";
import { useEffect } from "react";
import App from "../App.jsx";
import StoreDetail from "../pages/StoreDetail/StoreDetail.jsx";
import Store from "../pages/Store.jsx";
import Offer from "../pages/Offer.jsx";
import About from "../pages/AboutUs.jsx";
import Contact from "../pages/ContactUs.jsx";
import Navbar from "../Components/Navbar.jsx";
import Footer from "../Components/Footer.jsx";
import UserRegistration from "../pages/UserRegistration.jsx";
import Jobs from "../pages/Jobs.jsx";

function Layout() {
  const location = useLocation();

  // 👇 Auto scroll to top on every route change
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [location.pathname]);

  return (
    <>
      <Navbar />
      <Routes>
        <Route path="/" element={<App />} />
        <Route path="/storedetails/:id" element={<StoreDetail />} />
        <Route path="/store" element={<Store />} />
        <Route path="/offer" element={<Offer />} />
        <Route path="/aboutus" element={<About />} />
        <Route path="/contactus" element={<Contact />} />
        <Route path="/jobs" element={<Jobs />} />
        <Route path="/register" element={<UserRegistration />} />
      </Routes>

      {/* Hide footer on /register */}
      {location.pathname !== "/register" && <Footer />}
    </>
  );
}

export default function AppRoutes() {
  return (
    <BrowserRouter>
      <Layout />
    </BrowserRouter>
  );
}
