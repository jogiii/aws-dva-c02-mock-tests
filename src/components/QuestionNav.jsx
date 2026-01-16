import './QuestionNav.css';

export default function QuestionNav({
  questions,
  currentIndex,
  answers,
  onSelectQuestion,
}) {
  return (
    <div className="question-nav">
      <div className="nav-header">
        <h3>Questions</h3>
        <div className="nav-legend">
          <span className="legend-item">
            <span className="legend-dot answered"></span>
            Answered
          </span>
          <span className="legend-item">
            <span className="legend-dot current"></span>
            Current
          </span>
        </div>
      </div>
      <div className="nav-grid">
        {questions.map((question, index) => {
          const isAnswered = answers[question.id]?.length > 0;
          const isCurrent = index === currentIndex;

          let className = 'nav-item';
          if (isCurrent) className += ' current';
          if (isAnswered) className += ' answered';

          return (
            <button
              key={question.id}
              className={className}
              onClick={() => onSelectQuestion(index)}
              title={`Question ${index + 1}${isAnswered ? ' (Answered)' : ''}`}
            >
              {index + 1}
            </button>
          );
        })}
      </div>
    </div>
  );
}

