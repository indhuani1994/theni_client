import React, { useState, useEffect } from "react";
import axios from "axios";
import "./JobBrowser.css";

const API_URL = "http://localhost:4000/api/jobs";

const JobBrowser = () => {
  const [jobs, setJobs] = useState([]);
  const [categories, setCategories] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [searchQuery, setSearchQuery] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [selectedJob, setSelectedJob] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [showEmailModal, setShowEmailModal] = useState(false);
  const [emailInput, setEmailInput] = useState("");
  const [emailMessage, setEmailMessage] = useState("");
  const [isEmailError, setIsEmailError] = useState(false);
  const [isCheckingEmail, setIsCheckingEmail] = useState(false);

  useEffect(() => {
    setIsLoading(true);
    axios
      .get(API_URL)
      .then((res) => {
        setJobs(res.data);

        const uniqueCategories = [
          "All",
          ...new Set(res.data.map((job) => job.storeName?.category || "Other")),
        ];
        setCategories(uniqueCategories);

        setIsLoading(false);
      })
      .catch((err) => {
        console.error("Error fetching jobs:", err);
        setIsLoading(false);
      });
  }, []);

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

  const handleApplyWithEmail = (job) => {
    setSelectedJob(job);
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
        setEmailMessage("Email verified! Redirecting to application...");
        setIsEmailError(false);
        
        // Wait a moment then proceed with application
        setTimeout(() => {
          window.open(selectedJob.applicationLink, "_blank");
          setShowEmailModal(false);
          setShowModal(false);
        }, 1500);
      } else {
        setEmailMessage("Email not found. Please register to apply for jobs.");
        setIsEmailError(true);
      }
    } catch (error) {
      setEmailMessage("Error verifying email. Please try again.");
      setIsEmailError(true);
    } finally {
      setIsCheckingEmail(false);
    }
  };

  // Open modal with job details
  const openJobDetails = (job) => {
    setSelectedJob(job);
    setShowModal(true);
  };

  // Close modal
  const closeModal = () => {
    setShowModal(false);
    setSelectedJob(null);
  };

  // Format location object for display
  const formatLocation = (location) => {
    if (!location) return "Not specified";
    
    if (typeof location === 'string') return location;
    
    if (typeof location === 'object') {
      const parts = [];
      if (location.district) parts.push(location.district);
      if (location.city) parts.push(location.city);
      if (location.pincode) parts.push(location.pincode);
      
      return parts.length > 0 ? parts.join(', ') : "Not specified";
    }
    
    return "Not specified";
  };

  // category filter
  const filteredJobs =
    selectedCategory === "All"
      ? jobs
      : jobs.filter((job) => job.storeName?.category === selectedCategory);

  // search filter
  const searchedJobs = filteredJobs.filter(
    (job) =>
      job.jobName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (job.description &&
        job.description.toLowerCase().includes(searchQuery.toLowerCase()))
  );

  return (
    <div className="job-browser">
      <header className="job-browser-header">
        <div className="header-content">
        
          <h1>Dream Job Portal</h1>
          <p>“Connecting talent with their dream jobs seamlessly.”</p>
          <div className="search-container">
            <i className="fas fa-search search-icon"></i>
            <input
              type="text"
              placeholder="Search jobs by title, skills, or description..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
        </div>
      </header>

      <div className="content-wrapper">
        <div className="category-section">
          <h2>Browse Job</h2>
          <div className="categories-scroll">
            <div className="categories">
              {categories.map((cat, idx) => (
                <button
                  key={idx}
                  onClick={() => setSelectedCategory(cat)}
                  className={`category-pill ${selectedCategory === cat ? "active" : ""}`}
                >
                  {cat}
                  {selectedCategory === cat && <span className="selected-indicator"></span>}
                </button>
              ))}
            </div>
          </div>
        </div>

        {isLoading ? (
          <div className="loading-spinner">
            <div className="spinner"></div>
            <p>Loading opportunities...</p>
          </div>
        ) : (
          <>
            <div className="results-header">
              <h3>
                {searchedJobs.length} {searchedJobs.length === 1 ? "Opportunity" : "Opportunities"} 
                {selectedCategory !== "All" ? ` in ${selectedCategory}` : ""}
                {searchQuery ? ` matching "${searchQuery}"` : ""}
              </h3>
            </div>

            <div className="jobs-grid">
              {searchedJobs.map((job) => (
                <div 
                  key={job._id} 
                  className="job-card"
                  onClick={() => openJobDetails(job)}
                  style={{cursor: 'pointer'}}
                >
                  <div className="card-header">
                    <div className="company-info">
                      <div className="company-avatar">
                        {job.storeName?.name?.charAt(0) || "C"}
                      </div>
                      <div className="company-details">
                        <h3>{job.jobName}</h3>
                        <span className="company-name">{job.storeName?.name || "Company"}</span>
                      </div>
                    </div>
                    <span className="job-category">
                      {job.storeName?.category || "General"}
                    </span>
                  </div>

                  <div className="job-details">
                    <div className="detail-item">
                      <i className="fas fa-graduation-cap"></i>
                      <label htmlFor="" style={{fontWeight:800}}>Qualification :</label>
                      <span style={{color:"green",fontWeight:800}}>{job.qualification || "Not specified"}</span>
                    </div>
                    <div className="detail-item">
                      <i className="fas fa-dollar-sign"></i>
                      <label htmlFor="" style={{fontWeight:800}}>Salary :</label>
                      <span style={{color:"green",fontWeight:800}}>{job.salary || "Negotiable"}</span>
                    </div>
                  </div>

                  <p className="job-description">
                    {job.description && job.description.length > 120 
                      ? `${job.description.substring(0, 120)}...` 
                      : job.description || "No description available"}
                  </p>

                  <div className="job-actions">
                    <button
                      className="apply-btn"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleApplyWithEmail(job);
                      }}
                    >
                      <i className="fas fa-paper-plane"></i>
                      Apply Now
                    </button>
                    <div className="action-buttons">
                      <button 
                        className="view-btn" 
                        title="View details"
                        onClick={() => openJobDetails(job)}
                      >
                        <i className="far fa-bookmark"></i> View More
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {searchedJobs.length === 0 && !isLoading && (
              <div className="no-results">
                <div className="no-results-icon">
                  <i className="fas fa-search"></i>
                </div>
                <h3>No opportunities found</h3>
                <p>
                  {searchQuery
                    ? `We couldn't find any jobs matching "${searchQuery}" in the ${
                        selectedCategory !== "All"
                          ? selectedCategory + " category"
                          : "all categories"
                      }`
                    : `There are no jobs available in the ${
                        selectedCategory !== "All"
                          ? selectedCategory + " category"
                          : "database"
                      } at the moment.`}
                </p>
                <button
                  onClick={() => {
                    setSearchQuery("");
                    setSelectedCategory("All");
                  }}
                  className="clear-filters"
                >
                  Clear All Filters
                </button>
              </div>
            )}
          </>
        )}
      </div>

      {/* Job Details Modal */}
      {showModal && selectedJob && (
        <div className="modal-overlay" onClick={closeModal}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <button className="modal-close" onClick={closeModal}>
              <i className="fas fa-times"></i>
            </button>
            
            <div className="modal-header">
              <div className="modal-company-info">
                <div className="modal-company-avatar">
                  {selectedJob.storeName?.name?.charAt(0) || "C"}
                </div>
                <div>
                  <h2>{selectedJob.jobName}</h2>
                  <p className="modal-company-name">{selectedJob.storeName?.name || "Company"}</p>
                </div>
              </div>
              <span className="modal-job-category">
                {selectedJob.storeName?.category || "General"}
              </span>
            </div>

            <div className="modal-details-grid">
              <div className="modal-detail-item">
                <i className="fas fa-dollar-sign"></i>
                <div>
                  <h4>Salary</h4>
                  <p>{selectedJob.salary || "Negotiable"}</p>
                </div>
              </div>
              <div className="modal-detail-item">
                <i className="fas fa-graduation-cap"></i>
                <div>
                  <h4>Qualification</h4>
                  <p>{selectedJob.qualification || "Not specified"}</p>
                </div>
              </div>
              <div className="modal-detail-item">
                <i className="fas fa-map-marker-alt"></i>
                <div>
                  <h4>Location</h4>
                  <p>{formatLocation(selectedJob.location)}</p>
                </div>
              </div>
              <div className="modal-detail-item">
                <i className="fas fa-briefcase"></i>
                <div>
                  <h4>Job Type</h4>
                  <p>{selectedJob.mode || "Not specified"}</p>
                </div>
              </div>
            </div>

            <div className="modal-description">
              <h4>Job Description</h4>
              <p>{selectedJob.description || "No description available"}</p>
            </div>

            <div className="modal-requirements">
              <h4>Skills</h4>
              <p>{selectedJob.skills || "No specific skills listed"}</p>
            </div>

            <div className="modal-actions">
              <button
                className="modal-apply-btn"
                onClick={() => handleApplyWithEmail(selectedJob)}
              >
                <i className="fas fa-paper-plane"></i>
                Apply Now
              </button>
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
              <p>To apply for this job, please verify your email address.</p>
              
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
  );
};

export default JobBrowser;