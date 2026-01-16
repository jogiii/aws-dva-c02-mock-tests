import { useState, useMemo } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useTest } from '../context/TestContext';
import {
  ArrowLeft,
  CheckCircle,
  XCircle,
  Filter,
  ChevronDown,
  ChevronUp,
} from 'lucide-react';
import './ReviewPage.css';

export default function ReviewPage() {
  const { resultId } = useParams();
  const { getResultById, getTestById } = useTest();
  const [filter, setFilter] = useState('all'); // all, correct, incorrect
  const [expandedQuestions, setExpandedQuestions] = useState(new Set());

  const result = getResultById(resultId);
  const test = result ? getTestById(result.testId) : null;

  const questions = useMemo(() => {
    if (!test || !result) return [];

    return test.questions.map((question) => {
      const questionResult = result.questionResults.find(
        (qr) => qr.questionId === question.id
      );
      return {
        ...question,
        userAnswer: questionResult?.userAnswer || [],
        isCorrect: questionResult?.isCorrect || false,
      };
    });
  }, [test, result]);

  const filteredQuestions = useMemo(() => {
    switch (filter) {
      case 'correct':
        return questions.filter((q) => q.isCorrect);
      case 'incorrect':
        return questions.filter((q) => !q.isCorrect);
      default:
        return questions;
    }
  }, [questions, filter]);

  if (!result || !test) {
    return (
      <div className="not-found">
        <h2>Result not found</h2>
        <Link to="/" className="btn btn-primary">
          Go Home
        </Link>
      </div>
    );
  }

  const toggleExpand = (questionId) => {
    setExpandedQuestions((prev) => {
      const newSet = new Set(prev);
      if (newSet.has(questionId)) {
        newSet.delete(questionId);
      } else {
        newSet.add(questionId);
      }
      return newSet;
    });
  };

  const expandAll = () => {
    setExpandedQuestions(new Set(filteredQuestions.map((q) => q.id)));
  };

  const collapseAll = () => {
    setExpandedQuestions(new Set());
  };

  return (
    <div className="review-page">
      <header className="review-header">
        <Link to="/" className="back-link">
          <ArrowLeft size={20} />
          Back to Home
        </Link>
        <div className="header-content">
          <h1>Review: {result.testName}</h1>
          <p className="review-meta">
            Score: <span className={result.passed ? 'text-success' : 'text-danger'}>
              {result.score}%
            </span>{' '}
            • {result.correctCount} / {result.totalQuestions} correct •{' '}
            {new Date(result.date).toLocaleDateString()}
          </p>
        </div>
      </header>

      <div className="review-controls">
        <div className="filter-group">
          <Filter size={18} />
          <select
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
            className="filter-select"
          >
            <option value="all">All Questions ({questions.length})</option>
            <option value="correct">
              Correct ({questions.filter((q) => q.isCorrect).length})
            </option>
            <option value="incorrect">
              Incorrect ({questions.filter((q) => !q.isCorrect).length})
            </option>
          </select>
        </div>
        <div className="expand-controls">
          <button onClick={expandAll} className="btn btn-small">
            Expand All
          </button>
          <button onClick={collapseAll} className="btn btn-small">
            Collapse All
          </button>
        </div>
      </div>

      <div className="questions-list">
        {filteredQuestions.map((question, index) => {
          const isExpanded = expandedQuestions.has(question.id);
          const originalIndex = questions.findIndex((q) => q.id === question.id);

          return (
            <div
              key={question.id}
              className={`review-question ${question.isCorrect ? 'correct' : 'incorrect'}`}
            >
              <div
                className="question-header"
                onClick={() => toggleExpand(question.id)}
              >
                <div className="question-status">
                  {question.isCorrect ? (
                    <CheckCircle size={20} className="icon-correct" />
                  ) : (
                    <XCircle size={20} className="icon-incorrect" />
                  )}
                  <span className="question-number">
                    Question {originalIndex + 1}
                  </span>
                </div>
                <button className="expand-btn">
                  {isExpanded ? <ChevronUp size={20} /> : <ChevronDown size={20} />}
                </button>
              </div>

              {isExpanded && (
                <div className="question-content">
                  <p className="question-text">{question.question}</p>

                  {question.image && (
                    <div className="question-image">
                      <img src={question.image} alt="Question illustration" />
                    </div>
                  )}

                  {question.isMultiSelect && (
                    <p className="multi-select-hint">
                      (Select {question.correctAnswers.length} answers)
                    </p>
                  )}

                  <div className="options-list">
                    {question.options.map((option, optIndex) => {
                      const isUserSelected = question.userAnswer.includes(optIndex);
                      const isCorrectOption = question.correctAnswers.includes(optIndex);

                      let optionClass = 'option';
                      if (isCorrectOption) optionClass += ' correct-option';
                      if (isUserSelected && !isCorrectOption)
                        optionClass += ' wrong-option';
                      if (isUserSelected && isCorrectOption)
                        optionClass += ' correct-selected';

                      return (
                        <div key={optIndex} className={optionClass}>
                          <span className="option-marker">
                            {String.fromCharCode(65 + optIndex)}
                          </span>
                          <span className="option-text">{option}</span>
                          <span className="option-indicator">
                            {isCorrectOption && <CheckCircle size={16} />}
                            {isUserSelected && !isCorrectOption && (
                              <XCircle size={16} />
                            )}
                          </span>
                        </div>
                      );
                    })}
                  </div>

                  <div className="answer-summary">
                    <div className="summary-item">
                      <span className="summary-label">Your Answer:</span>
                      <span
                        className={`summary-value ${question.isCorrect ? '' : 'wrong'}`}
                      >
                        {question.userAnswer.length > 0
                          ? question.userAnswer
                              .map((i) => String.fromCharCode(65 + i))
                              .join(', ')
                          : 'Not answered'}
                      </span>
                    </div>
                    <div className="summary-item">
                      <span className="summary-label">Correct Answer:</span>
                      <span className="summary-value correct">
                        {question.correctAnswers
                          .map((i) => String.fromCharCode(65 + i))
                          .join(', ')}
                      </span>
                    </div>
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>

      <div className="review-footer">
        <Link to="/" className="btn btn-secondary">
          <ArrowLeft size={18} />
          Back to Home
        </Link>
        <Link to={`/result/${resultId}`} className="btn btn-primary">
          View Results Summary
        </Link>
      </div>
    </div>
  );
}

