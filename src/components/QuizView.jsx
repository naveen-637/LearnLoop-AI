import { useState } from "react";
import { CheckCircle2, XCircle, RotateCcw } from "lucide-react";

export default function QuizView({ questions }) {
  const [answers, setAnswers] = useState({});
  const [submitted, setSubmitted] = useState(false);

  if (!Array.isArray(questions) || questions.length === 0) {
    return <p className="empty-sub">No quiz questions were generated.</p>;
  }

  const answeredCount = Object.keys(answers).length;
  const score = questions.reduce((acc, q, idx) => {
    return acc + (answers[idx] === q.correctIndex ? 1 : 0);
  }, 0);

  const handleSelect = (qIndex, optIndex) => {
    if (submitted) return;
    setAnswers((prev) => ({ ...prev, [qIndex]: optIndex }));
  };

  const handleRetake = () => {
    setAnswers({});
    setSubmitted(false);
  };

  return (
    <div className="quiz-wrapper">
      {submitted && (
        <div className="quiz-score-banner">
          <div>
            <strong>
              Your Score: {score} / {questions.length} (
              {Math.round((score / questions.length) * 100)}%)
            </strong>
            <small>Review the explanations below to strengthen your understanding.</small>
          </div>
          <button type="button" className="secondary-btn" onClick={handleRetake}>
            <RotateCcw size={14} /> Retake Quiz
          </button>
        </div>
      )}

      <div className="quiz-list">
        {questions.map((q, qIdx) => {
          const selectedOpt = answers[qIdx];
          return (
            <div key={qIdx} className="quiz-card">
              <p className="quiz-question">
                <span>Q{qIdx + 1}.</span> {q.question}
              </p>

              <div className="quiz-options">
                {q.options.map((opt, optIdx) => {
                  const isSelected = selectedOpt === optIdx;
                  const isCorrect = q.correctIndex === optIdx;

                  let stateClass = "";
                  if (submitted) {
                    if (isCorrect) stateClass = "correct";
                    else if (isSelected && !isCorrect) stateClass = "wrong";
                  } else if (isSelected) {
                    stateClass = "selected";
                  }

                  return (
                    <button
                      key={optIdx}
                      type="button"
                      className={`quiz-option ${stateClass}`}
                      onClick={() => handleSelect(qIdx, optIdx)}
                      disabled={submitted}
                    >
                      <span className="opt-letter">
                        {String.fromCharCode(65 + optIdx)}
                      </span>
                      <span className="opt-text">{opt}</span>
                      {submitted && isCorrect && (
                        <CheckCircle2 size={16} className="opt-status-icon" />
                      )}
                      {submitted && isSelected && !isCorrect && (
                        <XCircle size={16} className="opt-status-icon" />
                      )}
                    </button>
                  );
                })}
              </div>

              {submitted && q.explanation && (
                <div className="quiz-explanation">
                  <strong>Explanation:</strong> {q.explanation}
                </div>
              )}
            </div>
          );
        })}
      </div>

      {!submitted && (
        <div className="quiz-actions">
          <span>
            {answeredCount} of {questions.length} answered
          </span>
          <button
            type="button"
            className="generate-btn"
            disabled={answeredCount < questions.length}
            onClick={() => setSubmitted(true)}
          >
            Submit Quiz
          </button>
        </div>
      )}
    </div>
  );
}
