import { CheckSquare, Square } from 'lucide-react';
import './QuestionCard.css';

export default function QuestionCard({
  question,
  selectedAnswers,
  onSelectAnswer,
  questionNumber,
  showResult = false,
}) {
  const handleOptionClick = (optionIndex) => {
    if (showResult) return;

    if (question.isMultiSelect) {
      const newSelection = selectedAnswers.includes(optionIndex)
        ? selectedAnswers.filter((i) => i !== optionIndex)
        : [...selectedAnswers, optionIndex];
      onSelectAnswer(newSelection);
    } else {
      onSelectAnswer([optionIndex]);
    }
  };

  return (
    <div className="question-card">
      <div className="question-badge">
        Question {questionNumber}
        {question.isMultiSelect && (
          <span className="multi-select-badge">
            Select {question.correctAnswers.length}
          </span>
        )}
      </div>

      <p className="question-text">{question.question}</p>

      {question.image && (
        <div className="question-image">
          <img src={question.image} alt="Question illustration" />
        </div>
      )}

      <div className="options">
        {question.options.map((option, index) => {
          const isSelected = selectedAnswers.includes(index);
          const isCorrect = showResult && question.correctAnswers.includes(index);
          const isWrong = showResult && isSelected && !isCorrect;

          let optionClass = 'option';
          if (isSelected) optionClass += ' selected';
          if (isCorrect) optionClass += ' correct';
          if (isWrong) optionClass += ' wrong';

          return (
            <button
              key={index}
              className={optionClass}
              onClick={() => handleOptionClick(index)}
              disabled={showResult}
            >
              <span className="option-checkbox">
                {question.isMultiSelect ? (
                  isSelected ? (
                    <CheckSquare size={20} />
                  ) : (
                    <Square size={20} />
                  )
                ) : (
                  <span
                    className={`radio ${isSelected ? 'radio-selected' : ''}`}
                  />
                )}
              </span>
              <span className="option-label">
                {String.fromCharCode(65 + index)}.
              </span>
              <span className="option-text">{option}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}

