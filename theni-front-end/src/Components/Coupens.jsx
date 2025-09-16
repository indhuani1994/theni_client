import React, { useState, useEffect } from "react";
import axios from "axios";
import dayjs from "dayjs";
import relativeTime from "dayjs/plugin/relativeTime";
import duration from "dayjs/plugin/duration";
import utc from "dayjs/plugin/utc";
import timezone from "dayjs/plugin/timezone";
import cancel from "../assets/cancel.png";
import location from "../assets/location.png";
import store from "../assets/store.png";
import cate from "../assets/cate.png";
import html2canvas from "html2canvas";
import jsPDF from "jspdf";

dayjs.extend(relativeTime);
dayjs.extend(duration);
dayjs.extend(utc);
dayjs.extend(timezone);

const API_URL = "http://localhost:4000/api/coupons";

const CouponFilter = () => {
  const [coupons, setCoupons] = useState([]);
  const [filteredCoupons, setFilteredCoupons] = useState([]);
  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("");
  const [locationFilter, setLocationFilter] = useState("");
  const [storeFilter, setStoreFilter] = useState(""); // Replace planFilter with storeFilter
  const [isLoading, setIsLoading] = useState(true);
  const [selectedCoupon, setSelectedCoupon] = useState(null);
  const [currentTime, setCurrentTime] = useState(dayjs());
  const [showEmailModal, setShowEmailModal] = useState(false);
  const [emailInput, setEmailInput] = useState("");
  const [emailMessage, setEmailMessage] = useState("");
  const [isEmailError, setIsEmailError] = useState(false);
  const [isCheckingEmail, setIsCheckingEmail] = useState(false);

  // Update time every second for countdown
  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(dayjs());
    }, 1000);

    return () => clearInterval(timer);
  }, []);

  // Fetch from API
  useEffect(() => {
    setIsLoading(true);
    axios
      .get(API_URL)
      .then((res) => {
        setCoupons(res.data);
        setFilteredCoupons(res.data);
        setIsLoading(false);
      })
      .catch((err) => {
        console.error("Error fetching coupons:", err);
        setIsLoading(false);
      });
  }, []);



  // Filtering logic
  // Filtering logic
  const filterCoupons = () => {
    const now = dayjs();
    const filtered = coupons.filter((coupon) => {
      const expired = dayjs(coupon.expiredDate).isBefore(now, "day");

      const matchesSearch = search
        ? coupon.offerTitle?.highlight?.toLowerCase().includes(search.toLowerCase()) ||
        coupon.offerTitle?.normal?.toLowerCase().includes(search.toLowerCase()) ||
        (coupon.storeName?.storeName || coupon.storeInfo?.storeName || "")
          .toLowerCase()
          .includes(search.toLowerCase())
        : true;

      const matchesCategory = categoryFilter
        ? (coupon.category || coupon.storeName?.category || coupon.storeInfo?.category) === categoryFilter
        : true;

      const matchesLocation = locationFilter
        ? (coupon.location?.city?.toLowerCase().includes(locationFilter.toLowerCase()) ||
          coupon.storeName?.location?.city?.toLowerCase().includes(locationFilter.toLowerCase()) ||
          coupon.storeInfo?.location?.city?.toLowerCase().includes(locationFilter.toLowerCase()))
        : true;

      // ADD THIS CODE HERE:
      const matchesStore = storeFilter
        ? (coupon.storeName?.storeName || coupon.storeInfo?.storeName || "")
          .toLowerCase()
          .includes(storeFilter.toLowerCase())
        : true;

      return !expired && matchesSearch && matchesCategory && matchesLocation && matchesStore;
    });
    setFilteredCoupons(filtered);
  };

  useEffect(() => {
    filterCoupons();
  }, [search, categoryFilter, locationFilter, storeFilter, coupons, currentTime]); // Changed from planFilter to storeFilter

  const handleClearFilters = () => {
    setSearch("");
    setCategoryFilter("");
    setLocationFilter("");
    setStoreFilter("");
  };

  const calculateExpiry = (date) => {
    const expiry = dayjs(date);
    const diffDays = expiry.diff(currentTime, "day");
    const diffHours = expiry.diff(currentTime, "hour");

    if (diffDays < 0) return "Expired";
    if (diffDays === 0) {
      const hoursLeft = diffHours % 24;
      const minutesLeft = expiry.diff(currentTime, "minute") % 60;
      const secondsLeft = expiry.diff(currentTime, "second") % 60;
      return `${hoursLeft}:${minutesLeft.toString().padStart(2, '0')}:${secondsLeft.toString().padStart(2, '0')}`;
    }
    if (diffDays <= 2) {
      const hoursLeft = diffHours % 24;
      const minutesLeft = expiry.diff(currentTime, "minute") % 60;
      const secondsLeft = expiry.diff(currentTime, "second") % 60;
      return `${diffDays}d ${hoursLeft}h ${minutesLeft}m ${secondsLeft}s`;
    }
    return `${diffDays} days left`;
  };

  const getExpiryColor = (date) => {
    const expiry = dayjs(date);
    const diff = expiry.diff(currentTime, "day");
    if (diff <= 0) return "#e53e3e"; // Red for expired/urgent
    if (diff <= 2) return "#e53e3e"; // Red for urgent
    if (diff <= 7) return "#dd6b20"; // Orange for soon
    return "#38a169"; // Green for plenty of time
  };

  // Dropdown options
  const categories = [...new Set(
    coupons.map((c) =>
      c.category || c.storeName?.category || c.storeInfo?.category
    ).filter(Boolean)
  )];

  const locations = [...new Set(
    coupons.map((c) =>
      c.location?.city || c.storeName?.location?.city || c.storeInfo?.location?.city
    ).filter(Boolean)
  )];

  const stores = [...new Set(
    coupons.map((c) =>
      c.storeName?.storeName || c.storeInfo?.storeName
    ).filter(Boolean)
  )].sort(); // Sort alphabetically

  // const plans = [...new Set(
  //   coupons.map((c) =>
  //     c.plan || c.storeName?.plan || c.storeInfo?.plan
  //   ).filter(Boolean)
  // )];

  const preloadImages = (coupon) => {
    const imageUrls = [];

    // Main poster image
    if (coupon.addsPoster) {
      imageUrls.push(`http://localhost:4000${coupon.addsPoster.replace(/\\/g, "/")}`);
    }

    // Additional image
    if (coupon.image) {
      imageUrls.push(`http://localhost:4000${coupon.image.replace(/\\/g, "/")}`);
    }

    // Watermark image
    if (coupon.watermarkImage) {
      imageUrls.push(`http://localhost:4000${coupon.watermarkImage.replace(/\\/g, "/")}`);
    }

    // Preload all images
    return Promise.all(
      imageUrls.map(url => {
        return new Promise((resolve, reject) => {
          const img = new Image();
          img.onload = resolve;
          img.onerror = reject;
          img.src = url;
        });
      })
    );
  };


  // Function to download coupon as PDF
  // Function to download coupon as PDF
  const downloadAsPDF = async (coupon) => {
    try {
      await preloadImages(coupon);
      const input = document.getElementById(`coupon-${coupon._id}`);

      // Temporarily show and position the element for capture
      const originalDisplay = input.style.display;
      const originalPosition = input.style.position;
      const originalLeft = input.style.left;

      input.style.display = 'block';
      input.style.position = 'absolute';
      input.style.left = '-9999px';
      input.style.top = '0';
      input.style.width = '210mm'; // Match PDF width
      input.style.background = 'white';
      input.style.zIndex = '10000';

      // Wait for the next tick to ensure DOM updates
      await new Promise(resolve => setTimeout(resolve, 100));

      const canvas = await html2canvas(input, {
        scale: 2,
        useCORS: true,
        logging: true,
        backgroundColor: '#ffffff',
        allowTaint: false,
        imageTimeout: 15000,
        onclone: (clonedDoc) => {
          // Ensure the image is visible and properly sized
          const image = clonedDoc.querySelector('.pdf-coupon-image');
          if (image) {
            image.style.display = 'block';
            image.style.maxWidth = '100%';
            image.style.maxHeight = '100%';
            image.style.objectFit = 'contain';
          }
        }
      });

      // Restore original styles
      input.style.display = originalDisplay;
      input.style.position = originalPosition;
      input.style.left = originalLeft;
      input.style.top = '';
      input.style.width = '';
      input.style.background = '';
      input.style.zIndex = '';

      const imgData = canvas.toDataURL('image/png');

      if (!imgData || imgData === 'data:,') {
        throw new Error('Failed to capture image data');
      }

      const pdf = new jsPDF('p', 'mm', 'a4');
      const imgWidth = 190;
      const imgHeight = (canvas.height * imgWidth) / canvas.width;

      pdf.addImage(imgData, 'PNG', 10, 10, imgWidth, imgHeight);
      pdf.save(`${coupon.offerTitle?.highlight || 'coupon'}.pdf`);

    } catch (error) {
      console.error('PDF generation failed:', error);
      // Fallback to simple image download
      downloadImageDirectly(coupon);
    }
  };

  const downloadImageDirectly = (coupon) => {
    const imageUrl = `http://localhost:4000${coupon.image?.replace(/\\/g, "/")}`;

    // Create a temporary link for download
    const link = document.createElement('a');
    link.href = imageUrl;
    link.download = `${coupon.offerTitle?.highlight || 'coupon'}.jpg`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const createTextOnlyPDF = (coupon) => {
    const pdf = new jsPDF();

    pdf.setFontSize(20);
    pdf.text('Exclusive Coupon', 105, 15, { align: 'center' });

    pdf.setFontSize(16);
    pdf.text(coupon.offerTitle?.highlight || 'Coupon', 105, 25, { align: 'center' });

    pdf.setFontSize(12);
    pdf.text(`Store: ${coupon.storeName?.storeName || coupon.storeInfo?.storeName}`, 20, 40);
    pdf.text(`Code: ${coupon.couponCode}`, 20, 50);
    pdf.text(`Expires: ${calculateExpiry(coupon.expiredDate)}`, 20, 60);
    pdf.text(`Location: ${coupon.location?.city || 'N/A'}, ${coupon.location?.district || 'N/A'}`, 20, 70);

    // Add terms and conditions with word wrap
    const splitTerms = pdf.splitTextToSize(`Terms: ${coupon.termsAndCondition}`, 170);
    pdf.text(splitTerms, 20, 80);

    pdf.save(`${coupon.offerTitle?.highlight || 'coupon'}-text-version.pdf`);
  };

  // Function to share on WhatsApp
  const shareOnWhatsApp = (coupon) => {
    const text = `🎉 ${coupon.offerTitle?.highlight}\n${coupon.offerTitle?.normal ? coupon.offerTitle.normal + '\n' : ''}Store: ${coupon.storeName?.storeName || coupon.storeInfo?.storeName}\nLocation: ${coupon.location?.city || coupon.storeName?.location?.city || coupon.storeInfo?.location?.city}, ${coupon.location?.district || coupon.storeName?.location?.district || coupon.storeInfo?.location?.district}\nExpiry: ${calculateExpiry(coupon.expiredDate)}\nCoupon Code: ${coupon.couponCode}`;
    const url = `https://wa.me/?text=${encodeURIComponent(text)}`;
    window.open(url, "_blank");
  };

  // Email verification functions
  const checkEmailExists = async (email) => {
    try {
      const response = await fetch(`http://localhost:4000/api/users/check-email?email=${encodeURIComponent(email)}`);
      const data = await response.json();
      return data.exists;
    } catch (error) {
      console.error("Error checking email:", error);
      return false;
    }
  };

  const handleDownloadWithEmail = (coupon) => {
    setSelectedCoupon(coupon);
    setShowEmailModal(true);
    setEmailInput("");
    setEmailMessage("");
    setIsEmailError(false);
  };

  const handleEmailSubmit = async () => {
    if (!emailInput) {
      setEmailMessage("Please enter your email address");
      setIsEmailError(true);
      return;
    }

    setIsCheckingEmail(true);
    setEmailMessage("");

    try {
      const emailExists = await checkEmailExists(emailInput);

      if (emailExists) {
        setEmailMessage("Email verified! Downloading your coupon...");
        setIsEmailError(false);

        // Wait a moment then proceed with download
        setTimeout(() => {
          downloadAsPDF(selectedCoupon);
          setShowEmailModal(false);
        }, 1500);
      } else {
        setEmailMessage("Email not found. Please register to download coupons.");
        setIsEmailError(true);
      }
    } catch (error) {
      setEmailMessage("Error verifying email. Please try again.");
      setIsEmailError(true);
    } finally {
      setIsCheckingEmail(false);
    }
  };


  return (
    <div className="coupon-app">
      <div className="coupon-container">
        <div className="app-header">
          <h1 className="page-title">Exclusive Coupons</h1>
          <p className="page-subtitle">Discover amazing deals and save on your favorite brands</p>
        </div>

        {/* Filters Section */}
        <div className="filters-card">
          <div className="filters-header">
            <h2>Filter Coupons</h2>
            <button onClick={handleClearFilters} className="clear-filters-btn">
              <i className="fas fa-times"></i> Clear All
            </button>
          </div>

          <div className="filters-grid">
            <div className="filter-group">
              <label htmlFor="search">Search Offers</label>
              <div className="search-input-container">
                <i className="fas fa-search"></i>
                <input
                  id="search"
                  type="text"
                  placeholder="Find offers..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="filter-input"
                />
              </div>
            </div>

            <div className="filter-group">
              <label htmlFor="category">Category</label>
              <div className="select-container">
                <i className="fas fa-tag"></i>
                <select
                  id="category"
                  value={categoryFilter}
                  onChange={(e) => setCategoryFilter(e.target.value)}
                  className="filter-select"
                >
                  <option value="">All Categories</option>
                  {categories.map((c) => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                </select>
              </div>
            </div>

            <div className="filter-group">
              <label htmlFor="location">Location</label>
              <div className="select-container">
                <i className="fas fa-map-marker-alt"></i>
                <select
                  id="location"
                  value={locationFilter}
                  onChange={(e) => setLocationFilter(e.target.value)}
                  className="filter-select"
                >
                  <option value="">All Locations</option>
                  {locations.map((l) => (
                    <option key={l} value={l}>{l}</option>
                  ))}
                </select>
              </div>
            </div>

            <div className="filter-group">
              <label htmlFor="store">Store Name</label>
              <div className="select-container">
                <i className="fas fa-store"></i>
                <select
                  id="store"
                  value={storeFilter}
                  onChange={(e) => setStoreFilter(e.target.value)}
                  className="filter-select"
                >
                  <option value="">All Stores</option>
                  {stores.map((s) => (
                    <option key={s} value={s}>{s}</option>
                  ))}
                </select>
              </div>
            </div>
          </div>
        </div>

        {/* Results Count */}
        <div className="results-info">
          <p>Showing <span>{filteredCoupons.length}</span> of <span>{coupons.length}</span> available coupons</p>
        </div>

        {/* Loading State */}
        {isLoading && (
          <div className="loading-state">
            <div className="spinner"></div>
            <p>Loading coupons...</p>
          </div>
        )}


        {/* Coupons Grid */}
        {!isLoading && (
          <div className="coupon-grid">
            {filteredCoupons.length > 0 ? (
              filteredCoupons.map((coupon) => {
                const isExpired = dayjs(coupon.expiredDate).isBefore(currentTime, "day");
                const isUrgent = dayjs(coupon.expiredDate).diff(currentTime, "day") <= 2;

                return (
                  <div key={coupon._id} className="flipkart-coupon-card">
                    {/* Card Image Section */}
                    <div className="flipkart-image-container">
                      <img
                        src={`http://localhost:4000${coupon.addsPoster?.replace(/\\/g, "/")}`}
                        alt={coupon.offerTitle?.highlight}
                        className="modal-coupon-image"
                        onError={(e) => {
                          e.target.src = "https://images.unsplash.com/photo-1556742049-0cfed4f6a45d?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=80";
                          e.target.onerror = null; // Prevent infinite loop
                        }}
                        onLoad={(e) => {
                          // Image loaded successfully
                          console.log('Image loaded');
                        }}
                      />
                      <div className="flipkart-badges">
                        <span className={`flipkart-plan-badge plan-${(coupon.plan || coupon.storeInfo?.plan || 'basic').toLowerCase()}`}>
                          {coupon.plan || coupon.storeInfo?.plan || 'Basic'}
                        </span>
                      </div>
                    </div>

                    {/* Card Content Section */}
                    <div className="flipkart-content">
                      <h3 className="flipkart-title">
                        {coupon.offerTitle?.highlight}
                      </h3>

                      {coupon.offerTitle?.normal && (
                        <p className="flipkart-subtitle">{coupon.offerTitle?.normal}</p>
                      )}

                      <div className="flipkart-store-info">
                        <span className="flipkart-store-name">
                          {coupon.storeName?.storeName || coupon.storeInfo?.storeName || "Unknown Store"}
                        </span>
                      </div>

                      <div className="flipkart-details">
                        <div className="flipkart-detail">
                          <img src={location} alt="Location" className="flipkart-detail-icon" />
                          <span>
                            {coupon.location?.city || coupon.storeName?.location?.city || coupon.storeInfo?.location?.city || "N/A"},{" "}
                            {coupon.location?.district || coupon.storeName?.location?.district || coupon.storeInfo?.location?.district || "N/A"}
                          </span>
                        </div>

                        <div className="time-row">
                          {/* Category */}
                          <div className="flipkart-detail">
                            <img src={cate} alt="Category" className="flipkart-detail-icon" />
                            <span>
                              {coupon.category || coupon.storeName?.category || coupon.storeInfo?.category || "Uncategorized"}
                            </span>
                          </div>

                          {/* Expiry Timer */}
                          <div className="flipkart-expiry-container-inline">
                            <span
                              className="flipkart-expiry-badge"
                              style={{ color: getExpiryColor(coupon.expiredDate) }}
                            >
                              {calculateExpiry(coupon.expiredDate)}
                            </span>
                          </div>
                        </div>
                      </div>

                      <button
                        className={`flipkart-claim-btn ${isExpired ? 'expired' : ''}`}
                        onClick={() => !isExpired && setSelectedCoupon(coupon)}
                        disabled={isExpired}
                      >
                        {isExpired ? 'Expired' : 'Claim Now'}
                      </button>
                    </div>
                  </div>
                );
              })
            ) : (
              <div className="no-results">
                <div className="no-results-icon">
                  <i className="fas fa-search"></i>
                </div>
                <h3>No coupons found</h3>
                <p>Try adjusting your filters to find more deals</p>
                <button onClick={handleClearFilters} className="cta-button">
                  Clear All Filters
                </button>
              </div>
            )}
          </div>
        )}

        {/* Coupon Modal */}


        {selectedCoupon && (
          <div className="coupon-modal-overlay" onClick={() => setSelectedCoupon(null)}>
            <div className="coupon-modal-content" onClick={(e) => e.stopPropagation()}>
              {/* Hidden div for PDF generation */}
              <div
                id={`coupon-${selectedCoupon._id}`}
                className="coupon-pdf-template"
                style={{ display: "none" }}
              >
                <div className="pdf-content-container">
                  <div className="pdf-image-container">
                    <img
                      src={`http://localhost:4000${selectedCoupon.image?.replace(/\\/g, "/")}`}
                      alt={selectedCoupon.offerTitle?.highlight}
                      className="pdf-coupon-image"
                    />
                  </div>
                </div>
              </div>


              {/* Modal Content */}
              <div className="modal-header">
                <button className="modal-close-btn" onClick={() => setSelectedCoupon(null)}>
                  <img src={cancel} alt="Close" />
                </button>
                <div className="modal-badge">
                  <span className={`plan-badge plan-${(selectedCoupon.plan || selectedCoupon.storeName?.plan || selectedCoupon.storeInfo?.plan || 'basic').toLowerCase()}`}>
                    {selectedCoupon.plan || selectedCoupon.storeName?.plan || selectedCoupon.storeInfo?.plan || 'Basic'}
                  </span>
                </div>
              </div>

              <div className="modal-body">
                <div className="modal-image-container">
                  <img
                    src={`http://localhost:4000${selectedCoupon.addsPoster?.replace(/\\/g, "/")}`}
                    alt={selectedCoupon.offerTitle?.highlight}
                    className="modal-coupon-image"
                    onError={(e) =>
                    (e.target.src =
                      "https://images.unsplash.com/photo-1556742049-0cfed4f6a45d?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=80")
                    }
                  />
                  <div className="image-overlay">
                    <div className="coupon-code">
                      Code: {selectedCoupon.couponCode}
                    </div>
                  </div>
                </div>

                <div className="modal-details">
                  <div className="offer-title">
                    <h2>{selectedCoupon.offerTitle?.highlight}</h2>
                    {selectedCoupon.offerTitle?.normal && (
                      <p className="offer-subtitle">{selectedCoupon.offerTitle?.normal}</p>
                    )}
                  </div>

                  <div className="detail-grid">
                    <div className="detail-item">
                      <div className="detail-icon">
                        <img src={store} alt="Store" />
                      </div>
                      <div className="detail-content">
                        <span className="detail-label">Store</span>
                        <span className="detail-value">{selectedCoupon.storeName?.storeName || selectedCoupon.storeInfo?.storeName}</span>
                      </div>
                    </div>

                    <div className="detail-item">
                      <div className="detail-icon">
                        <img src={location} alt="Location" />
                      </div>
                      <div className="detail-content">
                        <span className="detail-label">Location</span>
                        <span className="detail-value">
                          {selectedCoupon.location?.city || selectedCoupon.storeName?.location?.city || selectedCoupon.storeInfo?.location?.city},
                          {selectedCoupon.location?.district || selectedCoupon.storeName?.location?.district || selectedCoupon.storeInfo?.location?.district}
                        </span>
                      </div>
                    </div>

                    <div className="detail-item">
                      <div className="detail-icon">
                        <img src={cate} alt="Category" />
                      </div>
                      <div className="detail-content">
                        <span className="detail-label">Category</span>
                        <span className="detail-value">{selectedCoupon.category || selectedCoupon.storeName?.category || selectedCoupon.storeInfo?.category}</span>
                      </div>
                    </div>

                    <div className="detail-item">
                      <div className="detail-icon">
                        <i className="fas fa-clock"></i>
                      </div>
                      <div className="detail-content">
                        <span className="detail-label">Expires</span>
                        <span
                          className="detail-value expiry-time"
                          style={{ color: getExpiryColor(selectedCoupon.expiredDate) }}
                        >
                          {calculateExpiry(selectedCoupon.expiredDate)}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="terms-section">
                    <h4>Terms & Conditions</h4>
                    <p>{selectedCoupon.termsAndCondition}</p>
                  </div>

                  <div className="modal-actions">
                    <button
                      className="whatsapp-share-btn"
                      onClick={() => shareOnWhatsApp(selectedCoupon)}
                    >
                      <i className="fab fa-whatsapp"></i>
                      Share on WhatsApp
                    </button>

                    <button
                      className="download-pdf-btn"
                      onClick={() => handleDownloadWithEmail(selectedCoupon)}
                    >
                      <i className="fas fa-download"></i>
                      Download PDF
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Email Verification Modal */}
        {showEmailModal && (
          <div className="email-modal-overlay">
            <div className="email-modal-content">
              <div className="email-modal-header">
                <h3>Verify Your Email</h3>

                <button className="email-modal-close" onClick={() => setShowEmailModal(false)}>
                  ×
                </button>
              </div>

              <div className="email-modal-body">
                <p>To download this coupon, please verify your email address.</p>

                <div className="email-input-group">
                  <input
                    type="email"
                    value={emailInput}
                    onChange={(e) => setEmailInput(e.target.value)}
                    placeholder="Enter your email address"
                    className="email-input"
                  />

                  {emailMessage && (
                    <div className={`email-message ${isEmailError ? 'error' : 'success'}`}>
                      {emailMessage}
                    </div>
                  )}
                </div>

                <div className="email-modal-actions">
                  <button
                    className="email-cancel-btn"
                    onClick={() => setShowEmailModal(false)}
                  >
                    Cancel
                  </button>
                  <button
                    className="email-submit-btn"
                    onClick={handleEmailSubmit}
                    disabled={isCheckingEmail}
                  >
                    {isCheckingEmail ? 'Verifying...' : 'Verify Email'}
                  </button>
                </div>

                {isEmailError && (
                  <div className="email-register-prompt">
                    <p>Don't have an account?</p>
                    <button
                      className="email-register-btn"
                      onClick={() => {
                        window.location.href = '/register';
                      }}
                    >
                      Register Now
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
      </div>

      <style jsx>{`
        .coupon-app {
          min-height: 100vh;
          background: linear-gradient(135deg, #f5f7fa 0%, #e4e8f0 100%);
          padding: 20px;
          font-family: 'Inter', 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
        }
        
        .coupon-container {
          max-width: 1200px;
          margin: 0 auto;
        }
        
        .app-header {
          text-align: center;
          margin-bottom: 30px;
        }
        
        .page-title {
          font-size: 2.5rem;
          font-weight: 700;
          color: #2d3748;
          margin-bottom: 10px;
          background: linear-gradient(135deg, #00488E 0%, #F7A800 100%);
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          background-clip: text;
        }
        
        .page-subtitle {
          font-size: 1.1rem;
          color: #718096;
          max-width: 600px;
          margin: 0 auto;
        }
        
        /* Filters Card */
        .filters-card {
        
          padding: 24px;
          margin-bottom: 30px;
        }
        
        .filters-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 20px;
        }
        
        .filters-header h2 {
          font-size: 1.5rem;
          color: #2d3748;
          margin: 0;
        }
        
        .clear-filters-btn {
          background: #f8f9fa;
          border: 1px solid #e2e8f0;
          color: #718096;
          padding: 8px 16px;
          border-radius: 8px;
          font-weight: 500;
          cursor: pointer;
          transition: all 0.2s ease;
        }
        
        .clear-filters-btn:hover {
          background: #edf2f7;
          color: #4a5568;
        }
        
        .filters-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
          gap: 20px;
        }
        
        .filter-group {
          display: flex;
          flex-direction: column;
        }
        
        .filter-group label {
          font-weight: 600;
          color: #4a5568;
          margin-bottom: 8px;
          font-size: 0.9rem;
        }
        
        .search-input-container, .select-container {
          position: relative;
        }
        
        .search-input-container i, .select-container i {
          position: absolute;
          left: 12px;
          top: 50%;
          transform: translateY(-50%);
          color: #a0aec0;
          z-index: 1;
        }
        
        .filter-input, .filter-select {
          width: 100%;
          padding: 12px 16px 12px 40px;
          border: 1px solid #e2e8f0;
          border-radius: 10px;
          font-size: 14px;
          transition: all 0.2s ease;
          background: white;
          color: #2d3748;
          appearance: none;
        }
        
        .filter-select {
          background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='16' height='16' viewBox='0 0 24 24' fill='none' stroke='%23666' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='M6 9l6 6 6-6'/%3E%3C/svg%3E");
          background-repeat: no-repeat;
          background-position: right 16px center;
          background-size: 16px;
        }
        
        .filter-input:focus, .filter-select:focus {
          border-color: #00488E;
          box-shadow: 0 0 0 3px rgba(0, 72, 142, 0.2);
          outline: none;
        }
        
        /* Results Info */
        .results-info {
          margin-bottom: 20px;
          font-size: 0.9rem;
          color: #718096;
        }
        
        .results-info span {
          font-weight: 600;
          color: #00488E;
        }
        
        /* Loading State */
        .loading-state {
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          padding: 60px 20px;
        }
        
        .spinner {
          width: 50px;
          height: 50px;
          border: 4px solid #e2e8f0;
          border-top: 4px solid #00488E;
          border-radius: 50%;
          animation: spin 1s linear infinite;
          margin-bottom: 20px;
        }
        
        @keyframes spin {
          0% { transform: rotate(0deg); }
          100% { transform: rotate(360deg); }
        }
        
        /* Coupon Grid */
        .coupon-grid {
          display: grid;
          grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
          gap: 20px;
        }
        
        /* Flipkart-style Coupon Card */
        .flipkart-coupon-card {
          background: white;
          border-radius: 8px;
          overflow: hidden;
          box-shadow: 0 1px 3px rgba(0, 0, 0, 0.12), 0 1px 2px rgba(0, 0, 0, 0.24);
          transition: all 0.3s cubic-bezier(0.25, 0.8, 0.25, 1);
          display: flex;
          flex-direction: column;
          position: relative;
          height: 100%;
          width:300px
        }
        
        .flipkart-coupon-card:hover {
          box-shadow: 0 4px 8px rgba(0, 0, 0, 0.16), 0 4px 8px rgba(0, 0, 0, 0.23);
          transform: translateY(-4px);
        }
        
        .flipkart-image-container {
          position: relative;
          height: 200px;
          overflow: hidden;
          background: #f8f8f8;
        }
        
        .flipkart-coupon-image {
          width: 100%;
          height: 100%;
          object-fit: cover;
        
          transition: transform 0.3s ease;
        }
        
        .flipkart-coupon-card:hover .flipkart-coupon-image {
          transform: scale(1.05);
        }
        
        .flipkart-badges {
          position: absolute;
          top: 10px;
          left: 10px;
          display: flex;
          flex-direction: column;
          gap: 5px;
        }
        
        .flipkart-plan-badge {
          padding: 4px 8px;
          border-radius: 4px;
          font-size: 10px;
          font-weight: 600;
          text-transform: uppercase;
          color: white;
        }
        
        .flipkart-plan-badge.plan-gold {
          background: linear-gradient(135deg, #FFD700 0%, #FFC107 100%);
          color: #1a1a1a;
        }

        .flipkart-plan-badge.plan-platinum {
          background: linear-gradient(135deg, #E5E4E2 0%, #C0C0C0 100%);
          color: #1a1a1a;
        }

        .flipkart-plan-badge.plan-diamond {
          background: linear-gradient(135deg, #B9F2FF 0%, #93C5FD 100%);
          color: #1a1a1a;
        }

        .flipkart-plan-badge.plan-basic {
          background: linear-gradient(135deg, #6B7280 0%, #4B5563 100%);
          color: white;
        }
        
        .flipkart-expiry-container {
          position: absolute;
          top: 10px;
          right: 10px;
          background: rgba(255, 255, 255, 0.9);
          padding: 4px 8px;
          border-radius: 4px;
          font-weight: 600;
          box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
        }
        
        .flipkart-expiry-badge {
          font-size: 12px;
          font-weight: bold;
        }
        
        .flipkart-content {
          padding: 16px;
          flex: 1;
          display: flex;
          flex-direction: column;
        }
        
        .flipkart-title {
          font-size: 16px;
          font-weight: 500;
          color: #212121;
          margin: 0 0 8px;
          line-height: 1.4;
          display: -webkit-box;
          -webkit-line-clamp: 2;
          -webkit-box-orient: vertical;
          overflow: hidden;
        }
        
        .flipkart-subtitle {
          font-size: 14px;
          color: #757575;
          margin: 0 0 12px;
          line-height: 1.4;
          display: -webkit-box;
          -webkit-line-clamp: 2;
          -webkit-box-orient: vertical;
          overflow: hidden;
        }
        
        .flipkart-store-info {
          margin-bottom: 12px;
        }
        
        .flipkart-store-name {
          font-size: 14px;
          font-weight: 600;
          color: #2874f0;
        }
        
        .flipkart-details {
          margin-bottom: 16px;
          display: flex;
          flex-direction: column;
          gap: 8px;
        }
        
        .flipkart-detail {
          display: flex;
          align-items: center;
          gap: 8px;
          font-size: 13px;
          color: #616161;
        }
        
        .flipkart-detail-icon {
          width: 16px;
          height: 16px;
          opacity: 0.7;
        }
        
        .flipkart-claim-btn {
          margin-top: auto;
          padding: 10px 16px;
          background: #fb641b;
          color: white;
          border: none;
          border-radius: 4px;
          font-weight: 500;
          font-size: 14px;
          cursor: pointer;
          transition: background 0.2s ease;
          text-align: center;
          width: 100%;
        }
        
        .flipkart-claim-btn:hover:not(:disabled) {
          background: #e55a16;
        }
        
        .flipkart-claim-btn.expired {
          background: #9ca3af;
          cursor: not-allowed;
        }
        
        /* No Results */
        .no-results {
          grid-column: 1 / -1;
          text-align: center;
          padding: 60px 20px;
          background: white;
          border-radius: 16px;
          box-shadow: 0 4px 20px rgba(0, 0, 0, 0.08);
        }
        
        .no-results-icon {
          font-size: 4rem;
          color: #e2e8f0;
          margin-bottom: 20px;
        }
        
        .no-results h3 {
          font-size: 1.5rem;
          color: #2d3748;
          margin-bottom: 10px;
        }
        
        .no-results p {
          color: #718096;
          margin-bottom: 20px;
        }

        .time-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-top: 8px;
}

.flipkart-expiry-container-inline {
  // background: rgba(255, 255, 255, 0.9);
  padding: 4px 8px;
  border-radius: 4px;
  font-weight: 900;

  // box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);

}

        
        .cta-button {
          padding: 12px 24px;
          background: #00488E;
          color: white;
          border: none;
          border-radius: 10px;
          font-weight: 600;
          cursor: pointer;
          transition: all 0.2s ease;
        }
        
        .cta-button:hover {
          background: #003366;
          transform: translateY(-2px);
          box-shadow: 0 4px 12px rgba(0, 72, 142, 0.3);
        }

        /* Responsive Design */
        @media (max-width: 768px) {
          .coupon-app {
            padding: 16px;
          }
          
          .page-title {
            font-size: 2rem;
          }
          
          .filters-grid {
            grid-template-columns: 1fr;
          }
          
          .coupon-grid {
            grid-template-columns: 1fr;
            gap: 16px;
          }
        }


         /* Coupon Modal Styles */
        .coupon-modal-overlay {
          position: fixed;
          top: 0;
          left: 0;
          right: 0;
          bottom: 0;
          background: rgba(0, 0, 0, 0.8);
          backdrop-filter: blur(5px);
          display: flex;
          justify-content: center;
          align-items: center;
          z-index: 1000;
          padding: 20px;
          animation: modalFadeIn 0.3s ease-out;
        }

        .coupon-modal-content {
          background: white;
          border-radius: 16px;
          max-width: 500px;
          width: 100%;
          max-height: 90vh;
          overflow-y: auto;
          position: relative;
          box-shadow: 0 20px 60px rgba(0, 0, 0, 0.3);
          animation: modalSlideIn 0.4s cubic-bezier(0.4, 0, 0.2, 1);
        }

        .modal-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          padding: 16px 20px;
          border-bottom: 1px solid #e2e8f0;
          position: sticky;
          top: 0;
          background: white;
          z-index: 10;
          border-radius: 16px 16px 0 0;
        }

        .modal-close-btn {
          background: none;
          border: none;
          cursor: pointer;
          padding: 8px;
          border-radius: 50%;
          transition: background 0.2s ease;
        }

        .modal-close-btn:hover {
          background: #f1f5f9;
        }

        .modal-close-btn img {
          width: 20px;
          height: 20px;
        }

        .plan-badge {
          padding: 6px 12px;
          border-radius: 20px;
          font-size: 12px;
          font-weight: 600;
          text-transform: uppercase;
          color: white;
        }

        .plan-badge.plan-gold {
          background: linear-gradient(135deg, #FFD700 0%, #FFC107 100%);
          color: #1a1a1a;
        }

        .plan-badge.plan-platinum {
          background: linear-gradient(135deg, #E5E4E2 0%, #C0C0C0 100%);
          color: #1a1a1a;
        }

        .plan-badge.plan-diamond {
          background: linear-gradient(135deg, #B9F2FF 0%, #93C5FD 100%);
          color: #1a1a1a;
        }

        .plan-badge.plan-basic {
          background: linear-gradient(135deg, #6B7280 0%, #4B5563 100%);
          color: white;
        }

        .modal-body {
          padding: 0;
        }

        .modal-image-container {
          position: relative;
          height: 250px;
          overflow: hidden;
        }

        .modal-coupon-image {
          width: 100%;
          height: 100%;
          object-fit: cover;
        }

        .image-overlay {
          position: absolute;
          bottom: 0;
          left: 0;
          right: 0;
          background: linear-gradient(transparent, rgba(0, 0, 0, 0.7));
          padding: 16px;
          color: white;
        }

        .coupon-code {
          font-size: 18px;
          font-weight: 700;
          text-align: center;
          text-shadow: 0 2px 4px rgba(0, 0, 0, 0.5);
        }

        .modal-details {
          padding: 20px;
        }

        .offer-title {
          text-align: center;
          margin-bottom: 20px;
        }

        .offer-title h2 {
          font-size: 24px;
          font-weight: 700;
          color: #1f2937;
          margin-bottom: 8px;
        }

        .offer-subtitle {
          font-size: 16px;
          color: #6b7280;
          margin: 0;
        }

        .detail-grid {
          display: flex;
          flex-direction: column;
          gap: 16px;
          margin-bottom: 24px;
        }

        .detail-item {
          display: flex;
          align-items: center;
          gap: 12px;
        }

        .detail-icon {
          width: 40px;
          height: 40px;
          background: #f3f4f6;
          border-radius: 8px;
          display: flex;
          align-items: center;
          justify-content: center;
        }

        .detail-icon img {
          width: 20px;
          height: 20px;
        }

        .detail-content {
          display: flex;
          flex-direction: column;
        }

        .detail-label {
          font-size: 12px;
          color: #6b7280;
          font-weight: 500;
        }

        .detail-value {
          font-size: 14px;
          font-weight: 600;
          color: #1f2937;
        }

        .expiry-time {
          font-weight: 700;
        }

        .terms-section {
          background: #f9fafb;
          padding: 16px;
          border-radius: 8px;
          margin-bottom: 24px;
        }

        .terms-section h4 {
          font-size: 14px;
          font-weight: 600;
          color: #374151;
          margin-bottom: 8px;
        }

        .terms-section p {
          font-size: 14px;
          color: #6b7280;
          margin: 0;
          line-height: 1.5;
        }

        .modal-actions {
          display: flex;
          gap: 12px;
        }

        .whatsapp-share-btn, .download-pdf-btn {
          flex: 1;
          padding: 12px 16px;
          border: none;
          border-radius: 8px;
          font-weight: 600;
          font-size: 14px;
          cursor: pointer;
          transition: all 0.2s ease;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 8px;
        }

        .whatsapp-share-btn {
          background: #25D366;
          color: white;
        }

        .whatsapp-share-btn:hover {
          background: #128C7E;
        }

        .download-pdf-btn {
          background: #3b82f6;
          color: white;
        }

        .download-pdf-btn:hover {
          background: #2563eb;
        }

        /* PDF Template Styles (hidden) */
       .coupon-pdf-template {
  width: 210mm;
  min-height: 297mm;
  position: relative;
  font-family: Arial, sans-serif;
  background-color: white;
  display: flex;
  justify-content: center;
  align-items: center;
}

   .pdf-content-container {
  width: 100%;
  height: 100%;
  display: flex;
  justify-content: center;
  align-items: center;
}

       .pdf-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 25px;
    border-bottom: 2px solid #e63946;
    padding-bottom: 15px;
  }

  .pdf-image-container {
  width: 100%;
  height: 100%;
  text-align: center;
  display: flex;
  justify-content: center;
  align-items: center;
}

.pdf-coupon-image {
  max-width: 100%;
  max-height: 100%;
  object-fit: contain;
}

.pdf-header,
.pdf-details,
.pdf-title,
.pdf-subtitle,
.pdf-info,
.pdf-expiry {
  display: none !important;
}

     
      
 
  
        /* Animations */
        @keyframes modalFadeIn {
          from { opacity: 0; }
          to { opacity: 1; }
        }

        @keyframes modalSlideIn {
          from {
            opacity: 0;
            transform: scale(0.9) translateY(50px);
          }
          to {
            opacity: 1;
            transform: scale(1) translateY(0);
          }
        }
  /* Email Verification Modal Styles */
        .email-modal-overlay {
          position: fixed;
          top: 0;
          left: 0;
          right: 0;
          bottom: 0;
          background: rgba(0, 0, 0, 0.7);
          display: flex;
          justify-content: center;
          align-items: center;
          z-index: 1000;
          padding: 20px;
        }

        .email-modal-content {
          background: white;
          border-radius: 12px;
          width: 100%;
          max-width: 450px;
          box-shadow: 0 10px 25px rgba(0, 0, 0, 0.2);
          overflow: hidden;
        }

        .email-modal-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          padding: 20px;
          border-bottom: 1px solid #eaeaea;
        }

        .email-modal-header h3 {
          margin: 0;
          font-size: 20px;
          font-weight: 600;
          color: #333;
        }

        .email-modal-close {
          background: none;
          border: none;
          font-size: 24px;
          cursor: pointer;
          color: #999;
          padding: 0;
          width: 30px;
          height: 30px;
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
        }

        .email-modal-close:hover {
          background: #f5f5f5;
        }

        .email-modal-body {
          padding: 20px;
        }

        .email-modal-body p {
          margin: 0 0 20px 0;
          color: #666;
          font-size: 16px;
          line-height: 1.5;
        }

        .email-input-group {
          margin-bottom: 20px;
        }

        .email-input {
          width: 100%;
          padding: 12px 15px;
          border: 1px solid #ddd;
          border-radius: 8px;
          font-size: 16px;
          box-sizing: border-box;
          margin-bottom: 10px;
        }

        .email-message {
          padding: 10px;
          border-radius: 6px;
          font-size: 14px;
        }

        .email-message.error {
          background-color: #fee;
          color: #c33;
          border: 1px solid #fcc;
        }

        .email-message.success {
          background-color: #efe;
          color: #363;
          border: 1px solid #cfc;
        }

        .email-modal-actions {
          display: flex;
          gap: 10px;
          justify-content: flex-end;
        }

        .email-cancel-btn {
          padding: 10px 20px;
          background-color: #f5f5f5;
          color: #333;
          border: none;
          border-radius: 6px;
          cursor: pointer;
          font-size: 14px;
          font-weight: 500;
        }

        .email-submit-btn {
          padding: 10px 20px;
          background-color: #3498db;
          color: white;
          border: none;
          border-radius: 6px;
          cursor: pointer;
          font-size: 14px;
          font-weight: 500;
        }

        .email-submit-btn:disabled {
          opacity: 0.7;
          cursor: not-allowed;
        }

        .email-register-prompt {
          margin-top: 20px;
          padding: 15px;
          background-color: #f9f9f9;
          border-radius: 8px;
          text-align: center;
        }

        .email-register-prompt p {
          margin-bottom: 10px;
          color: #666;
        }

        .email-register-btn {
          padding: 10px 20px;
          background-color: #2ecc71;
          color: white;
          border: none;
          border-radius: 6px;
          cursor: pointer;
          font-size: 14px;
          font-weight: 500;
        }

        /* Responsive Design */
        @media (max-width: 768px) {
          .coupon-modal-content {
            margin: 10px;
            max-width: calc(100vw - 20px);
          }

          .modal-actions {
            flex-direction: column;
          }

          .modal-image-container {
            height: 200px;
          }

          .offer-title h2 {
            font-size: 20px;
          }
  .email-modal-content {
            margin: 10px;
          }
          
          .email-modal-actions {
            flex-direction: column;
          }
        }
      `}</style>

    </div>
  );
};

export default CouponFilter;