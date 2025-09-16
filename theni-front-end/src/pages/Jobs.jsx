import React from 'react'
import JobBrowser from '../Components/JobBrowser'
import banner from "../assets/jobbanner.png"

const Jobs = () => {
  return (
    <div>
      {/* internal css */}
      <style>{`
        .job-banner {
          width: 100%;
          height: 450px;       /* default desktop height */
          object-fit: cover;   /* crop nicely instead of stretch */
        }

        /* For tablets and smaller screens */
        @media (max-width: 768px) {
          .job-banner {
            height: 180px;
          }
        }

        /* For mobile phones */
        @media (max-width: 480px) {
          .job-banner {
            height: 120px;
          }
        }
      `}</style>

      <img src={banner} alt="job banner" className="job-banner" />
      <JobBrowser />
    </div>
  )
}

export default Jobs
