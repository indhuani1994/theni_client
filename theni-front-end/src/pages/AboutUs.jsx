import React from 'react';

const AboutPage = () => {
  return (
    <div style={styles.container}>
      {/* Hero Section */}
      <section style={styles.hero}>
        <h1 style={styles.heroTitle}>About Theni Offers</h1>
        <p style={styles.heroSubtitle}>Connecting local businesses and customers in Theni District</p>
      </section>

      {/* Who We Are Section */}
      <section style={styles.section}>
        <div style={styles.sectionHeader}>
          <h2 style={styles.sectionTitle}>Who We Are</h2>
          <div style={styles.underline}></div>
        </div>
        <div style={styles.content}>
          <p style={styles.paragraph}>
            Welcome to Theni Offers – your trusted local deals and savings hub.
            We are a digital platform created exclusively for the people and businesses of
            Theni District. Our goal is simple: to connect local shops, service providers, and
            businesses with customers who are looking for the best offers, discounts, and
            deals around them.
          </p>
          <p style={styles.paragraph}>
            At Theni Offers, we believe shopping local should be rewarding. That's why we
            bring together exclusive coupons, time-limited deals, and special promotions – all
            in one place – making it easier for you to discover new stores, save money, and
            shop smarter.
          </p>
          <p style={styles.paragraph}>
            Our mission is to empower local businesses by giving them more visibility and at
            the same time help customers enjoy the best savings without missing out on great
            offers.
          </p>
        </div>
      </section>

      {/* Why Partner With Us Section */}
      <section style={styles.section}>
        <div style={styles.sectionHeader}>
          <h2 style={styles.sectionTitle}>Why Partner With Us</h2>
          <div style={styles.underline}></div>
        </div>
        <div style={styles.content}>
          <p style={styles.paragraph}>
            At Theni Offers, we are committed to helping local businesses grow by connecting
            them with the right customers at the right time.
            By partnering with us, your business gets more than just a listing – you get a
            powerful digital presence that puts your brand in front of thousands of local
            shoppers actively looking for offers and services.
          </p>
          
          <div style={styles.featureGrid}>
            <div style={styles.featureItem}>
              <span style={styles.checkmark}>✅</span>
              <div>
                <h3 style={styles.featureTitle}>Visibility & Reach</h3>
                <p>Attract more walk-ins and online customers by showcasing your shop to a wider audience in Theni District.</p>
              </div>
            </div>
            
            <div style={styles.featureItem}>
              <span style={styles.checkmark}>✅</span>
              <div>
                <h3 style={styles.featureTitle}>Complete Business Profile</h3>
                <p>Share your story, contact details, and brand identity all in one place.</p>
              </div>
            </div>
            
            <div style={styles.featureItem}>
              <span style={styles.checkmark}>✅</span>
              <div>
                <h3 style={styles.featureTitle}>Products & Services Showcase</h3>
                <p>Highlight your key offerings and let customers explore before they visit.</p>
              </div>
            </div>
            
            <div style={styles.featureItem}>
              <span style={styles.checkmark}>✅</span>
              <div>
                <h3 style={styles.featureTitle}>Coupons & Exclusive Offers</h3>
                <p>Create time-limited deals that encourage customers to choose your store.</p>
              </div>
            </div>
            
            <div style={styles.featureItem}>
              <span style={styles.checkmark}>✅</span>
              <div>
                <h3 style={styles.featureTitle}>Customer Reviews</h3>
                <p>Build trust and credibility with real customer feedback.</p>
              </div>
            </div>
            
            <div style={styles.featureItem}>
              <span style={styles.checkmark}>✅</span>
              <div>
                <h3 style={styles.featureTitle}>Location Map</h3>
                <p>Make it easy for customers to find and reach your shop.</p>
              </div>
            </div>
            
            <div style={styles.featureItem}>
              <span style={styles.checkmark}>✅</span>
              <div>
                <h3 style={styles.featureTitle}>Photo Gallery</h3>
                <p>Display your store, products, and services visually to attract buyers.</p>
              </div>
            </div>
          </div>
          
          <p style={styles.paragraph}>
            With Theni Offers, you don't just promote your business — you grow sales, build
            brand awareness, and stay ahead of the competition.
          </p>
          
          <div style={styles.ctaBox}>
            <p style={styles.ctaText}>👉 List your business today and be part of Theni's fastest-growing offers hub!</p>
          </div>
        </div>
      </section>

      {/* Why Follow Us Section */}
      <section style={styles.section}>
        <div style={styles.sectionHeader}>
          <h2 style={styles.sectionTitle}>Why Follow Us</h2>
          <div style={styles.underline}></div>
        </div>
        <div style={styles.content}>
          <p style={styles.paragraph}>
            At Theni Offers, we make shopping in Theni smarter, easier, and more rewarding.
            Instead of searching shop by shop, you'll find all the latest deals, discounts, and
            coupons in one place. Whether it's fashion, groceries, electronics, dining, or
            services, our platform helps you save more every day.
          </p>
          
          <div style={styles.benefitsList}>
            <div style={styles.benefitItem}>
              <span style={styles.checkmark}>✅</span>
              <span style={styles.benefitText}>Exclusive Local Offers – Access special deals from shops across Theni District.</span>
            </div>
            <div style={styles.benefitItem}>
              <span style={styles.checkmark}>✅</span>
              <span style={styles.benefitText}>Easy Savings – Redeem time-limited coupons before they expire.</span>
            </div>
            <div style={styles.benefitItem}>
              <span style={styles.checkmark}>✅</span>
              <span style={styles.benefitText}>Shop Smarter – Browse products, services, and galleries before visiting a store.</span>
            </div>
            <div style={styles.benefitItem}>
              <span style={styles.checkmark}>✅</span>
              <span style={styles.benefitText}>Trusted Choices – Read customer reviews and ratings to make better decisions.</span>
            </div>
            <div style={styles.benefitItem}>
              <span style={styles.checkmark}>✅</span>
              <span style={styles.benefitText}>Location Made Simple – Find shops easily with integrated maps.</span>
            </div>
          </div>
          
          <div style={styles.ctaBox}>
            <p style={styles.ctaText}>👉 Follow us and start saving today!</p>
          </div>
        </div>
      </section>

      {/* Extra Value for Locals Section */}
      <section style={styles.section}>
        <div style={styles.sectionHeader}>
          <h2 style={styles.sectionTitle}>Extra Value for Locals</h2>
          <div style={styles.underline}></div>
        </div>
        <div style={styles.content}>
          <p style={styles.paragraph}>
            Theni Offers is not just about shopping and savings – we're also here to support
            the local community with job opportunities.
            We provide a dedicated space where businesses can post vacancies and
            individuals can explore career options without having to look outside the district.
          </p>
          
          <div style={styles.valueGrid}>
            <div style={styles.valueCard}>
              <h3 style={styles.valueTitle}>For Businesses</h3>
              <p>Post your job openings and reach the right local talent quickly.</p>
            </div>
            
            <div style={styles.valueCard}>
              <h3 style={styles.valueTitle}>For Job Seekers</h3>
              <p>Discover part-time and full-time opportunities across shops, services, and companies in Theni.</p>
            </div>
            
            <div style={styles.valueCard}>
              <h3 style={styles.valueTitle}>For the Community</h3>
              <p>Build stronger connections between local employers and employees.</p>
            </div>
          </div>
          
          <p style={styles.paragraph}>
            By combining offers + jobs on one platform, Theni Offers becomes a go-to
            destination for anyone who wants to shop, save, and grow in Theni District.
          </p>
        </div>
      </section>

      {/* Our Vision & Values Section */}
      <section style={styles.section}>
        <div style={styles.sectionHeader}>
          <h2 style={styles.sectionTitle}>Our Vision & Values</h2>
          <div style={styles.underline}></div>
        </div>
        <div style={styles.content}>
          <p style={styles.paragraph}>
            At Theni Offers, our vision is to create a connected local marketplace where
            businesses thrive, customers save, and the community grows together.
          </p>
          
          <p style={styles.paragraph}>We believe in:</p>
          
          <div style={styles.valuesList}>
            <div style={styles.valueItem}>
              <span style={styles.star}>🌟</span>
              <div>
                <h3 style={styles.valueItemTitle}>Empowering Local Businesses</h3>
                <p>Giving every store, big or small, a digital presence to reach more customers.</p>
              </div>
            </div>
            
            <div style={styles.valueItem}>
              <span style={styles.star}>🌟</span>
              <div>
                <h3 style={styles.valueItemTitle}>Smart Shopping for Everyone</h3>
                <p>Helping people discover the best offers, deals, and coupons in Theni with ease.</p>
              </div>
            </div>
            
            <div style={styles.valueItem}>
              <span style={styles.star}>🌟</span>
              <div>
                <h3 style={styles.valueItemTitle}>Community Growth</h3>
                <p>Supporting local employment by bridging the gap between businesses and job seekers.</p>
              </div>
            </div>
            
            <div style={styles.valueItem}>
              <span style={styles.star}>🌟</span>
              <div>
                <h3 style={styles.valueItemTitle}>Trust & Transparency</h3>
                <p>Building a reliable platform where both vendors and customers feel confident.</p>
              </div>
            </div>
          </div>
          
          <p style={styles.paragraph}>
            By staying true to these values, we aim to make Theni Offers the #1 trusted hub
            for savings, shopping, and opportunities in Theni District.
          </p>
        </div>
      </section>
    </div>
  );
};

// Internal CSS styles
const styles = {
  container: {
    maxWidth: '1200px',
    margin: '0 auto',
    padding: '20px',
    fontFamily: "'Segoe UI', Tahoma, Geneva, Verdana, sans-serif",
    color: '#333',
    lineHeight: 1.6,
  },
  hero: {
    textAlign: 'center',
    padding: '60px 20px',
    backgroundColor: '#f8f9fa',
    borderRadius: '8px',
    marginBottom: '40px',
  },
  heroTitle: {
    fontSize: '2.5rem',
    color: '#2c3e50',
    marginBottom: '10px',
    fontWeight: '700',
  },
  heroSubtitle: {
    fontSize: '1.2rem',
    color: '#7f8c8d',
    fontWeight: '400',
  },
  section: {
    marginBottom: '60px',
  },
  sectionHeader: {
    textAlign: 'center',
    marginBottom: '40px',
  },
  sectionTitle: {
    fontSize: '2rem',
    color: '#2c3e50',
    marginBottom: '10px',
    fontWeight: '600',
  },
  underline: {
    height: '4px',
    width: '80px',
    backgroundColor: '#3498db',
    margin: '0 auto',
    borderRadius: '2px',
  },
  content: {
    maxWidth: '900px',
    margin: '0 auto',
  },
  paragraph: {
    fontSize: '1.1rem',
    marginBottom: '20px',
    color: '#555',
  },
  featureGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
    gap: '20px',
    margin: '30px 0',
  },
  featureItem: {
    display: 'flex',
    alignItems: 'flex-start',
    padding: '15px',
    backgroundColor: '#f8f9fa',
    borderRadius: '8px',
    boxShadow: '0 2px 4px rgba(0,0,0,0.05)',
  },
  checkmark: {
    marginRight: '15px',
    fontSize: '1.2rem',
  },
  featureTitle: {
    fontSize: '1.2rem',
    margin: '0 0 8px 0',
    color: '#2c3e50',
  },
  ctaBox: {
    backgroundColor: '#e3f2fd',
    padding: '20px',
    borderRadius: '8px',
    textAlign: 'center',
    margin: '30px 0',
    borderLeft: '4px solid #2196f3',
  },
  ctaText: {
    margin: '0',
    fontSize: '1.2rem',
    fontWeight: '600',
    color: '#1565c0',
  },
  benefitsList: {
    margin: '30px 0',
  },
  benefitItem: {
    display: 'flex',
    alignItems: 'center',
    marginBottom: '15px',
  },
  benefitText: {
    marginLeft: '10px',
    fontSize: '1.1rem',
  },
  valueGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))',
    gap: '20px',
    margin: '30px 0',
  },
  valueCard: {
    padding: '20px',
    backgroundColor: '#f8f9fa',
    borderRadius: '8px',
    textAlign: 'center',
    boxShadow: '0 2px 4px rgba(0,0,0,0.05)',
  },
  valueTitle: {
    fontSize: '1.3rem',
    color: '#2c3e50',
    marginBottom: '15px',
  },
  valuesList: {
    margin: '30px 0',
  },
  valueItem: {
    display: 'flex',
    alignItems: 'flex-start',
    marginBottom: '25px',
  },
  star: {
    marginRight: '15px',
    fontSize: '1.5rem',
  },
  valueItemTitle: {
    fontSize: '1.3rem',
    margin: '0 0 8px 0',
    color: '#2c3e50',
  },
};

export default AboutPage;