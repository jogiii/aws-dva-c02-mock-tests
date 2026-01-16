import { useState, useEffect, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useTest } from '../context/TestContext';
import { useTimer } from '../hooks/useTimer';
import QuestionCard from '../components/QuestionCard';
import QuestionNav from '../components/QuestionNav';
import ConfirmModal from '../components/ConfirmModal';
import {
  Clock,
  ChevronLeft,
  ChevronRight,
  Send,
  AlertTriangle,
  Pause,
  Play,
} from 'lucide-react';
import './TestPage.css';

export default function TestPage() {
  const { testId } = useParams();
  const navigate = useNavigate();
  const {
    currentTest,
    currentQuestionIndex,
    answers,
    startTest,
    selectAnswer,
    goToQuestion,
    nextQuestion,
    prevQuestion,
    submitTest,
    isTestInProgress,
  } = useTest();

  const [showSubmitModal, setShowSubmitModal] = useState(false);
  const [showTimeUpModal, setShowTimeUpModal] = useState(false);
  const [timerStarted, setTimerStarted] = useState(false);

  const handleTimeUp = useCallback(() => {
    setShowTimeUpModal(true);
  }, []);

  const timer = useTimer(currentTest?.duration || 2 * 60 * 60, handleTimeUp);

  useEffect(() => {
    if (!isTestInProgress) {
      startTest(parseInt(testId));
    }
  }, [testId, startTest, isTestInProgress]);

  useEffect(() => {
    if (currentTest && !timerStarted) {
      timer.start();
      setTimerStarted(true);
    }
  }, [currentTest, timerStarted]);

  // Warn user when leaving the page
  useEffect(() => {
    const handleBeforeUnload = (e) => {
      if (isTestInProgress) {
        e.preventDefault();
        e.returnValue = '';
      }
    };

    window.addEventListener('beforeunload', handleBeforeUnload);
    return () => window.removeEventListener('beforeunload', handleBeforeUnload);
  }, [isTestInProgress]);

  if (!currentTest) {
    return (
      <div className="loading">
        <div className="spinner"></div>
        <p>Loading test...</p>
      </div>
    );
  }

  const currentQuestion = currentTest.questions[currentQuestionIndex];
  const answeredCount = Object.keys(answers).length;
  const unansweredCount = currentTest.questions.length - answeredCount;

  const handleSubmit = () => {
    timer.pause();
    const result = submitTest();
    if (result) {
      navigate(`/result/${result.id}`);
    }
  };

  const handleTimeUpSubmit = () => {
    setShowTimeUpModal(false);
    handleSubmit();
  };

  return (
    <div className="test-page">
      <header className="test-header">
        <div className="test-info">
          <h1>{currentTest.name}</h1>
          <span className="question-counter">
            Question {currentQuestionIndex + 1} of {currentTest.questions.length}
          </span>
        </div>
        <div className="test-controls">
          <div className="timer-container">
            <div className={`timer ${timer.seconds < 300 ? 'warning' : ''}`}>
              <Clock size={20} />
              <span>{timer.formatTime()}</span>
            </div>
            <button
              className="btn btn-timer-toggle"
              onClick={() => timer.isRunning ? timer.pause() : timer.start()}
              title={timer.isRunning ? 'Pause Timer' : 'Resume Timer'}
            >
              {timer.isRunning ? <Pause size={18} color="white" /> : <Play size={18} color="white" />}
            </button>
          </div>
          <button
            className="btn btn-submit"
            onClick={() => setShowSubmitModal(true)}
          >
            <Send size={18} />
            Submit Test
          </button>
        </div>
      </header>

      <div className="test-content">
        <aside className="question-sidebar">
          <QuestionNav
            questions={currentTest.questions}
            currentIndex={currentQuestionIndex}
            answers={answers}
            onSelectQuestion={goToQuestion}
          />
          <div className="progress-info">
            <div className="progress-bar">
              <div
                className="progress-fill"
                style={{
                  width: `${(answeredCount / currentTest.questions.length) * 100}%`,
                }}
              ></div>
            </div>
            <span>
              {answeredCount} / {currentTest.questions.length} answered
            </span>
          </div>
        </aside>

        <main className="question-main">
          <QuestionCard
            question={currentQuestion}
            selectedAnswers={answers[currentQuestion.id] || []}
            onSelectAnswer={(answerIndices) =>
              selectAnswer(currentQuestion.id, answerIndices)
            }
            questionNumber={currentQuestionIndex + 1}
          />

          <div className="navigation-buttons">
            <button
              className="btn btn-nav"
              onClick={prevQuestion}
              disabled={currentQuestionIndex === 0}
            >
              <ChevronLeft size={20} />
              Previous
            </button>
            <button
              className="btn btn-nav"
              onClick={nextQuestion}
              disabled={currentQuestionIndex === currentTest.questions.length - 1}
            >
              Next
              <ChevronRight size={20} />
            </button>
          </div>
        </main>
      </div>

      {showSubmitModal && (
        <ConfirmModal
          title="Submit Test?"
          message={
            unansweredCount > 0
              ? `You have ${unansweredCount} unanswered question${unansweredCount > 1 ? 's' : ''}. Are you sure you want to submit?`
              : 'Are you sure you want to submit your test?'
          }
          icon={<AlertTriangle size={48} color="#f59e0b" />}
          confirmText="Submit"
          cancelText="Continue Test"
          onConfirm={handleSubmit}
          onCancel={() => setShowSubmitModal(false)}
        />
      )}

      {showTimeUpModal && (
        <ConfirmModal
          title="Time's Up!"
          message="Your time has expired. Your test will be submitted automatically."
          icon={<Clock size={48} color="#dc2626" />}
          confirmText="View Results"
          onConfirm={handleTimeUpSubmit}
        />
      )}
    </div>
  );
}

