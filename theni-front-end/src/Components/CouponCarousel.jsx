import React, { useState, useEffect, useRef } from 'react';

const CouponCarousel = ({ storeId }) => {
  const [coupons, setCoupons] = useState([]);
  const [loading, setLoading] = useState(true);
  const carouselRef = useRef(null);

  useEffect(() => {
    const fetchCoupons = async () => {
      try {
        const res = await fetch(`http://localhost:4000/api/coupons?storeId=${storeId}`);
        const data = await res.json();
        // Filter only active coupons
        const now = new Date();
        const activeCoupons = data.filter(
          c => new Date(c.expiredDate) > now
        );
        setCoupons(activeCoupons);
      } catch (err) {
        setCoupons([]);
      } finally {
        setLoading(false);
      }
    };
    fetchCoupons();
  }, [storeId]);

  // Auto-scroll carousel
  useEffect(() => {
    if (coupons.length <= 1) return;
    const scrollInterval = setInterval(() => {
      if (carouselRef.current) {
        const { scrollLeft, scrollWidth, clientWidth } = carouselRef.current;
        if (scrollLeft + clientWidth >= scrollWidth) {
          carouselRef.current.scrollTo({ left: 0, behavior: 'smooth' });
        } else {
          carouselRef.current.scrollBy({ left: 250, behavior: 'smooth' });
        }
      }
    }, 2200);
    return () => clearInterval(scrollInterval);
  }, [coupons.length]);

  if (loading) return <div>Loading coupons...</div>;
  if (coupons.length === 0) return <div className="no-content"><p>No active coupons available.</p></div>;

  return (
    <div className="content-card">
      <h3>Active Coupons</h3>
      <div
        className={`card-carousel${coupons.length > 1 ? '' : ' single-card'}`}
        ref={carouselRef}
        style={{ scrollBehavior: 'smooth' }}
      >
        {coupons.map((coupon, i) => (
          <div className="mini-card" key={coupon._id || i}>
            <img
              src={`http://localhost:4000${coupon.addsPoster}`}
              alt={coupon.offerTitle?.highlight || 'Coupon'}
              style={{ height: 100, objectFit: 'cover' }}
            />
            <h4>{coupon.offerTitle?.highlight || coupon.couponCode}</h4>
            {coupon.offerTitle?.normal && (
              <p>{coupon.offerTitle.normal}</p>
            )}
            {coupon.description && (
              <p>{coupon.description}</p>
            )}
            {/* <span className="price" style={{ color: '#EA4E15' }}>
              Code: {coupon.couponCode}
            </span> */}
            <span style={{
              fontSize: 12,
              color: '#888',
              display: 'block',
              marginTop: 5
            }}>
              Expiry: {new Date(coupon.expiredDate).toLocaleDateString()}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
};

export default CouponCarousel;
