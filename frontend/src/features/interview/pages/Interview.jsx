import React, { useMemo, useState } from "react";
import { useParams } from "react-router-dom";
import "../style/interview.scss";

const sampleReport = {
  matchScore: 92,
  technicalQuestions: [
    {
      question: "Explain the Node.js event loop and how it handles asynchronous I/O operations.",
      intention: "Assess the candidate's understanding of Node.js internal architecture and non-blocking I/O.",
      modelAnswer:
        "The event loop manages the execution of asynchronous callbacks in phases like timers, pending callbacks, idle/prepare, poll, check, and close. The candidate should mention how callbacks are queued and how Node avoids blocking the main thread by delegating I/O to the thread pool.",
    },
    {
      question: "How would you optimize a MongoDB aggregation pipeline for high-volume data?",
      intention: "Evaluate experience optimizing database queries and aggregation performance.",
      modelAnswer:
        "Focus on indexed fields, $match early in the pipeline, limiting projected fields with $project, and avoiding unnecessary stages. Use covered indexes and consider sharding or bucketing when dataset size grows.",
    },
    {
      question: "Describe the Cache-Aside pattern and when you'd use Redis in a Node.js application.",
      intention: "Check whether the candidate can design caching strategies for read-heavy workloads.",
      modelAnswer:
        "Cache-Aside keeps source-of-truth data in the database, loading it into cache only on demand, and invalidating when writes occur. Redis is useful for session storage, rate limiting, and speeding up repeated queries.",
    },
    {
      question: "What are the challenges of migrating a monolithic application to a modular service-based architecture?",
      intention: "Understand the candidate's knowledge of microservices trade-offs and integration complexity.",
      modelAnswer:
        "The candidate should mention API coordination, data consistency, service boundaries, deployment complexity, and monitoring. They should also note the need for distributed tracing and deployment automation.",
    },
  ],
  behavioralQuestions: [
    {
      question: "Tell me about a time you faced a tight deadline and how you managed it.",
      intention: "Gauge time management, communication, and prioritization skills.",
      modelAnswer:
        "Explain how you broke the work into essential tasks, communicated risks early, and stayed focused on the highest-impact items while keeping stakeholders informed.",
    },
    {
      question: "Describe a situation where you received critical feedback and how you responded.",
      intention: "Assess openness to feedback and ability to improve.",
      modelAnswer:
        "Share an example where you actively listened, reflected on the feedback, and implemented changes to improve the outcome or process.",
    },
    {
      question: "How do you prioritize tasks when multiple features are competing for release?",
      intention: "Measure product sense and prioritization approach.",
      modelAnswer:
        "Discuss evaluating user value, technical risk, dependencies, and deadlines, then aligning with stakeholders to choose the most impactful work first.",
    },
    {
      question: "Give an example of a team challenge you helped solve.",
      intention: "Understand collaboration and problem-solving in a team setting.",
      modelAnswer:
        "Describe how you helped the team communicate clearly, remove blockers, or share knowledge so the group could move forward together.",
    },
  ],
  skillGaps: ["Message Queues (Kafka/RabbitMQ)", "Advanced Docker & CI/CD Pipelines", "Distributed Systems Design", "Production-level Redis management"],
  preparationPlan: [
    "Review Node.js internals and the event loop.",
    "Practice writing efficient aggregation pipelines.",
    "Build a small service with Redis caching.",
    "Prepare answers for cloud-native deployment patterns.",
    "Review behavioral STAR examples for teamwork and feedback.",
  ],
  user: "69ce063d2e819cece148cb94",
  title: "Full Stack Developer Intern Interview Report",
  createdAt: "2026-04-02T06:30:33.151+00:00",
};

const Interview = () => {
  const { id } = useParams();
  const [activeSection, setActiveSection] = useState("technical");
  const [expandedIndex, setExpandedIndex] = useState(0);

  const report = useMemo(() => {
    const savedReport = window.localStorage.getItem("interviewReport");
    if (!savedReport) return sampleReport;

    try {
      const parsed = JSON.parse(savedReport);
      return { ...sampleReport, ...parsed };
    } catch {
      return sampleReport;
    }
  }, [id]);

  const questions = activeSection === "technical" ? report.technicalQuestions : report.behavioralQuestions;

  const toggleItem = (index) => {
    setExpandedIndex((prev) => (prev === index ? -1 : index));
  };

  return (
    <main className="report-page">
      <div className="report-card">
        <div className="report-header">
          <div className="report-intro">
            <span className="report-label">Interview Report</span>
            <h1>{report.title}</h1>
            <div className="report-meta">
              <span>Match score <strong>{report.matchScore}%</strong></span>
              <span>{new Date(report.createdAt).toLocaleDateString()}</span>
            </div>
            <p>
              A modern technical interview summary with question intent, model answers, and a preparation roadmap.
            </p>
          </div>
          <div className="report-score">
            <span>Score</span>
            <strong>{report.matchScore}%</strong>
          </div>
        </div>

        <div className="report-grid">
          <aside className="report-sidebar">
            <button
              type="button"
              className={activeSection === "technical" ? "active" : "nav-item"}
              onClick={() => {
                setActiveSection("technical");
                setExpandedIndex(0);
              }}
            >
              Technical Questions
            </button>
            <button
              type="button"
              className={activeSection === "behavioral" ? "active" : "nav-item"}
              onClick={() => {
                setActiveSection("behavioral");
                setExpandedIndex(0);
              }}
            >
              Behavioral Questions
            </button>
            <button
              type="button"
              className={activeSection === "preparation" ? "active" : "nav-item"}
              onClick={() => setActiveSection("preparation")}
            >
              Road Map
            </button>
          </aside>

          <section className="report-content">
            <div className="section-title">
              <h2>{activeSection === "preparation" ? "Road Map" : activeSection === "technical" ? "Technical Questions" : "Behavioral Questions"}</h2>
              {activeSection !== "preparation" && (
                <span className="section-count">{questions.length} questions</span>
              )}
            </div>

            {activeSection !== "preparation" ? (
              <div className="question-list">
                {questions.map((item, index) => {
                  const isOpen = expandedIndex === index;
                  return (
                    <div key={index} className={`question-card ${isOpen ? "open" : ""}`}>
                      <button type="button" className="question-header" onClick={() => toggleItem(index)}>
                        <div>
                          <span className="question-badge">Q{index + 1}</span>
                          <span className="question-label">{item.question}</span>
                        </div>
                        <span className="question-toggle">{isOpen ? "−" : "+"}</span>
                      </button>
                      {isOpen && (
                        <div className="question-body">
                          <div className="question-block intent">
                            <span>Intention</span>
                            <p>{item.intention}</p>
                          </div>
                          <div className="question-block answer">
                            <span>Model answer</span>
                            <p>{item.modelAnswer}</p>
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="roadmap-block">
                <h3>Preparation plan</h3>
                <ol>
                  {report.preparationPlan.map((item, index) => (
                    <li key={index}>{item}</li>
                  ))}
                </ol>
              </div>
            )}
          </section>

          <aside className="report-aside">
            <div className="aside-block score-panel">
              <h3>Match Score</h3>
              <div className="circle-score">
                <strong>{report.matchScore}%</strong>
              </div>
              <p>Strong match for this role</p>
            </div>

            <div className="aside-block">
              <h3>Skill gaps</h3>
              <div className="skill-list">
                {report.skillGaps.map((skill, index) => (
                  <span key={index} className="skill-chip">{skill}</span>
                ))}
              </div>
            </div>

            <div className="aside-block summary-block">
              <h3>Report details</h3>
              <div className="summary-row">
                <span>Questions</span>
                <strong>{report.technicalQuestions.length + report.behavioralQuestions.length}</strong>
              </div>
              <div className="summary-row">
                <span>Skill gaps</span>
                <strong>{report.skillGaps.length}</strong>
              </div>
              <div className="summary-row">
                <span>Plan items</span>
                <strong>{report.preparationPlan.length}</strong>
              </div>
            </div>
          </aside>
        </div>
      </div>
    </main>
  );
};

export default Interview;
