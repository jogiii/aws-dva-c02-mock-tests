import { Link } from 'react-router-dom';
import { useTest } from '../context/TestContext';
import {
  BookOpen,
  Clock,
  Target,
  Award,
  TrendingUp,
  CheckCircle,
  XCircle,
} from 'lucide-react';
import './Home.css';

export default function Home() {
  const { mockTests, totalQuestions, testResults } = useTest();

  // Calculate overall stats
  const totalAttempts = testResults.length;
  const passedAttempts = testResults.filter((r) => r.passed).length;
  const averageScore =
    totalAttempts > 0
      ? Math.round(
          testResults.reduce((sum, r) => sum + r.score, 0) / totalAttempts
        )
      : 0;

  // Get best score per test
  const bestScores = mockTests.reduce((acc, test) => {
    const testAttempts = testResults.filter((r) => r.testId === test.id);
    if (testAttempts.length > 0) {
      acc[test.id] = Math.max(...testAttempts.map((r) => r.score));
    }
    return acc;
  }, {});

  return (
    <div className="home">
      <header className="home-header">
        <h1>AWS Developer Associate (DVA-C02)</h1>
        <p className="subtitle">Practice Test Simulator</p>
        <div className="stats-bar">
          <div className="stat">
            <BookOpen size={20} />
            <span>{totalQuestions} Questions</span>
          </div>
          <div className="stat">
            <Target size={20} />
            <span>6 Mock Tests</span>
          </div>
          <div className="stat">
            <Clock size={20} />
            <span>65 min each</span>
          </div>
        </div>
      </header>

      {totalAttempts > 0 && (
        <section className="overall-stats">
          <h2>Your Progress</h2>
          <div className="stats-grid">
            <div className="stat-card">
              <div className="stat-icon">
                <TrendingUp size={24} />
              </div>
              <div className="stat-content">
                <span className="stat-value">{totalAttempts}</span>
                <span className="stat-label">Total Attempts</span>
              </div>
            </div>
            <div className="stat-card">
              <div className="stat-icon passed">
                <CheckCircle size={24} />
              </div>
              <div className="stat-content">
                <span className="stat-value">{passedAttempts}</span>
                <span className="stat-label">Tests Passed</span>
              </div>
            </div>
            <div className="stat-card">
              <div className="stat-icon">
                <Award size={24} />
              </div>
              <div className="stat-content">
                <span className="stat-value">{averageScore}%</span>
                <span className="stat-label">Average Score</span>
              </div>
            </div>
          </div>
        </section>
      )}

      <section className="mock-tests">
        <h2>Available Mock Tests</h2>
        <div className="test-grid">
          {mockTests.map((test) => {
            const attempts = testResults.filter((r) => r.testId === test.id);
            const bestScore = bestScores[test.id];
            const lastAttempt = attempts[attempts.length - 1];

            return (
              <div key={test.id} className="test-card">
                <div className="test-header">
                  <h3>{test.name}</h3>
                  {bestScore !== undefined && (
                    <span
                      className={`best-score ${bestScore >= test.passingScore ? 'passed' : 'failed'}`}
                    >
                      Best: {bestScore}%
                    </span>
                  )}
                </div>
                <p className="test-description">{test.description}</p>
                <div className="test-meta">
                  <span>
                    <Clock size={16} />
                    {Math.floor(test.duration / 60)} minutes
                  </span>
                  <span>
                    <Target size={16} />
                    {test.passingScore}% to pass
                  </span>
                </div>
                {lastAttempt && (
                  <div className="last-attempt">
                    <span>Last attempt:</span>
                    <span
                      className={
                        lastAttempt.passed ? 'score-passed' : 'score-failed'
                      }
                    >
                      {lastAttempt.passed ? (
                        <CheckCircle size={14} />
                      ) : (
                        <XCircle size={14} />
                      )}
                      {lastAttempt.score}%
                    </span>
                  </div>
                )}
                <div className="test-actions">
                  <Link to={`/test/${test.id}`} className="btn btn-primary">
                    Start Test
                  </Link>
                  {attempts.length > 0 && (
                    <Link
                      to={`/review/${attempts[attempts.length - 1].id}`}
                      className="btn btn-secondary"
                    >
                      Review Last
                    </Link>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </section>

      <section className="instructions">
        <h2>Exam Information</h2>
        <div className="info-cards">
          <div className="info-card">
            <h4>Exam Format</h4>
            <ul>
              <li>65 questions per test</li>
              <li>Mix of single and multiple choice</li>
              <li>65 minutes time limit</li>
              <li>72% passing score</li>
            </ul>
          </div>
          <div className="info-card">
            <h4>Tips for Success</h4>
            <ul>
              <li>Read each question carefully</li>
              <li>Look for keywords like "MOST", "LEAST", "BEST"</li>
              <li>Manage your time - ~1 min per question</li>
              <li>Review flagged questions before submitting</li>
            </ul>
          </div>
        </div>
      </section>

      {testResults.length > 0 && (
        <div className="quick-links">
          <Link to="/analysis" className="btn btn-outline">
            <TrendingUp size={18} />
            View Detailed Analysis
          </Link>
        </div>
      )}
    </div>
  );
}

