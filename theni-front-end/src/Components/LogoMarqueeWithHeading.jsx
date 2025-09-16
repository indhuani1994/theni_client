import React, { useEffect, useState } from "react";
import axios from "axios";

const LogoMarqueeWithHeading = () => {
  const [logos, setLogos] = useState([]);

  useEffect(() => {
    const fetchLogos = async () => {
      try {
        const response = await axios.get("http://localhost:4000/api/ads");
        const logoAds = response.data.filter(ad => ad.category === "logo" && ad.logo?.image);
        const logoUrls = logoAds.map(ad => `http://localhost:4000/${ad.logo.image}`);
        setLogos(logoUrls);
      } catch (error) {
        console.error("Error fetching logos:", error);
      }
    };

    fetchLogos();
  }, []);

  if (logos.length < 1) return null; // hide if no logos

  const containerStyle = {
    width: "100%",
    backgroundColor: "#f7f9fc",
    padding: "20px",
    borderRadius: "8px",
    border: "1px solid #ccc",
    boxSizing: "border-box",
  };

  const headingStyle = {
    textAlign: "center",
    fontWeight: "bold",
    fontSize: "1.8rem",
    color: "#023e8a",
    marginBottom: "15px",
  };

  const marqueeContainerStyle = {
    overflow: "hidden",
    width: "100%",
  };

  const marqueeContentStyle = {
    display: "inline-flex",
    width: "max-content",
    animation: `marqueeScroll ${logos.length * 5}s linear infinite`, // adjust speed here
  };

  const logoStyle = {
    height: "60px",
    marginRight: "40px",
    objectFit: "contain",
  };

  return (
    <>
      <style>{`
        @keyframes marqueeScroll {
          0% { transform: translateX(0); }
          100% { transform: translateX(-50%); } /* move half of duplicated logos */
        }
      `}</style>

      <div style={containerStyle}>
        <div style={headingStyle}>Our Premium Customers</div>
        <div style={marqueeContainerStyle}>
          <div style={marqueeContentStyle}>
            {/* Duplicate logos for smooth infinite scroll */}
            {[...logos, ...logos].map((url, idx) => (
              <img key={idx} src={url} alt={`Premium Customer Logo ${idx}`} style={logoStyle} />
            ))}
          </div>
        </div>
      </div>
    </>
  );
};

export default LogoMarqueeWithHeading;
