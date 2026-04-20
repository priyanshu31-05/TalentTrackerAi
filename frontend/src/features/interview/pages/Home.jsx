import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import "../style/home.scss";

const Home = () => {

  



  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    jobDescription: "",
    resume: null,
    selfDescription: "",
  });

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData({
      ...formData,
      [name]: value,
    });
  };

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    setFormData({
      ...formData,
      resume: file,
    });
  };

  const handleGenerateInterview = (e) => {
    e.preventDefault();

    // Validate form data
    if (!formData.jobDescription.trim()) {
      alert("Please enter a job description");
      return;
    }
    if (!formData.resume) {
      alert("Please upload your resume");
      return;
    }
    if (!formData.selfDescription.trim()) {
      alert("Please enter your self description");
      return;
    }

    // Generate a unique interview ID and navigate
    const interviewId = Date.now() + Math.random().toString(36).substr(2, 9);
    
    // Store form data in local storage or pass via state if needed
    localStorage.setItem(
      "interviewData",
      JSON.stringify({
        jobDescription: formData.jobDescription,
        selfDescription: formData.selfDescription,
        resumeName: formData.resume.name,
      })
    );

    navigate(`/interview/${interviewId}`);
  };

  return (
    <main className="home">
      <div className="interview-card">
        <div className="heading">
          <h1>AI Interview Generator</h1>
          <p>
            Enter the job description, upload your resume, and add a short self
            description to generate interview questions.
          </p>
        </div>

        <form className="interview-input-group" onSubmit={handleGenerateInterview}>
          <div className="left input-group">
            <label htmlFor="jobDescription">Job Description</label>
            <textarea
              name="jobDescription"
              id="jobDescription"
              placeholder="Enter the job description here..."
              value={formData.jobDescription}
              onChange={handleInputChange}
              required
            />
          </div>

          <div className="right">
            <div className="input-group">
              <label className="file-label" htmlFor="resume">
                <span>📄 {formData.resume ? formData.resume.name : "Upload Resume (PDF)"}</span>
              </label>
              <input
                hidden
                type="file"
                name="resume"
                id="resume"
                accept=".pdf"
                onChange={handleFileChange}
                required
              />
            </div>

            <div className="input-group">
              <label htmlFor="selfDescription">Self Description</label>
              <textarea
                name="selfDescription"
                id="selfDescription"
                placeholder="Tell something about yourself..."
                value={formData.selfDescription}
                onChange={handleInputChange}
                required
              />
            </div>

            <button type="submit" className="generate-btn">Generate Interview</button>
          </div>
        </form>
      </div>
    </main>
  );
};

export default Home;