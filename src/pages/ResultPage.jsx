import { useParams, useNavigate, Link } from 'react-router-dom';
import { useTest } from '../context/TestContext';
import {
  Trophy,
  XCircle,
  Clock,
  Target,
  CheckCircle,
  ArrowLeft,
  Eye,
  RotateCcw,
} from 'lucide-react';
import './ResultPage.css';

export default function ResultPage() {
  const { resultId } = useParams();
  const navigate = useNavigate();
  const { getResultById, getTestById, endTest } = useTest();

  const result = getResultById(resultId);

  if (!result) {
    return (
      <div className="not-found">
        <h2>Result not found</h2>
        <Link to="/" className="btn btn-primary">
          Go Home
        </Link>
      </div>
    );
  }

  const test = getTestById(result.testId);
  const isPassed = result.passed;

  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}m ${secs}s`;
  };

  const handleRetake = () => {
    endTest();
    navigate(`/test/${result.testId}`);
  };

  return (
    <div className="result-page">
      <header className={`result-header ${isPassed ? 'passed' : 'failed'}`}>
        <div className="result-icon">
          {isPassed ? <Trophy size={64} /> : <XCircle size={64} />}
        </div>
        <h1>{isPassed ? 'Congratulations!' : 'Keep Practicing!'}</h1>
        <p className="result-message">
          {isPassed
            ? 'You passed the practice test!'
            : `You need ${test?.passingScore}% to pass. Keep studying!`}
        </p>
      </header>

      <div className="result-content">
        <div className="score-card">
          <div className="score-circle">
            <svg viewBox="0 0 100 100">
              <circle
                className="score-bg"
                cx="50"
                cy="50"
                r="45"
                fill="none"
                stroke="#e2e8f0"
                strokeWidth="10"
              />
              <circle
                className={`score-progress ${isPassed ? 'passed' : 'failed'}`}
                cx="50"
                cy="50"
                r="45"
                fill="none"
                stroke={isPassed ? '#10b981' : '#ef4444'}
                strokeWidth="10"
                strokeLinecap="round"
                strokeDasharray={`${(result.score / 100) * 283} 283`}
                transform="rotate(-90 50 50)"
              />
            </svg>
            <div className="score-text">
              <span className="score-value">{result.score}%</span>
              <span className="score-label">Score</span>
            </div>
          </div>
        </div>

        <div className="stats-section">
          <div className="stat-item">
            <CheckCircle size={24} className="stat-icon correct" />
            <div className="stat-details">
              <span className="stat-value">{result.correctCount}</span>
              <span className="stat-label">Correct</span>
            </div>
          </div>
          <div className="stat-item">
            <XCircle size={24} className="stat-icon incorrect" />
            <div className="stat-details">
              <span className="stat-value">
                {result.totalQuestions - result.correctCount}
              </span>
              <span className="stat-label">Incorrect</span>
            </div>
          </div>
          <div className="stat-item">
            <Target size={24} className="stat-icon" />
            <div className="stat-details">
              <span className="stat-value">{result.totalQuestions}</span>
              <span className="stat-label">Total</span>
            </div>
          </div>
          <div className="stat-item">
            <Clock size={24} className="stat-icon" />
            <div className="stat-details">
              <span className="stat-value">{formatTime(result.timeTaken)}</span>
              <span className="stat-label">Time Taken</span>
            </div>
          </div>
        </div>

        <div className="result-details">
          <h3>Test Details</h3>
          <div className="detail-row">
            <span>Test</span>
            <span>{result.testName}</span>
          </div>
          <div className="detail-row">
            <span>Date</span>
            <span>{new Date(result.date).toLocaleDateString()}</span>
          </div>
          <div className="detail-row">
            <span>Passing Score</span>
            <span>{test?.passingScore}%</span>
          </div>
          <div className="detail-row">
            <span>Your Score</span>
            <span className={isPassed ? 'text-success' : 'text-danger'}>
              {result.score}%
            </span>
          </div>
        </div>

        <div className="result-actions">
          <Link to="/" className="btn btn-secondary">
            <ArrowLeft size={18} />
            Back to Home
          </Link>
          <Link to={`/review/${result.id}`} className="btn btn-primary">
            <Eye size={18} />
            Review Answers
          </Link>
          <button className="btn btn-outline" onClick={handleRetake}>
            <RotateCcw size={18} />
            Retake Test
          </button>
        </div>
      </div>
    </div>
  );
}

