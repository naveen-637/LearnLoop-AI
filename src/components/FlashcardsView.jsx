import { useState } from "react";
import { RotateCw, ChevronLeft, ChevronRight, LayoutGrid, Square } from "lucide-react";

export default function FlashcardsView({ cards }) {
  const [flipped, setFlipped] = useState({});
  const [viewMode, setViewMode] = useState("study"); // "study" | "grid"
  const [currentIndex, setCurrentIndex] = useState(0);

  if (!Array.isArray(cards) || cards.length === 0) {
    return <p className="empty-sub">No flashcards were generated.</p>;
  }

  const toggleCard = (index) => {
    setFlipped((prev) => ({ ...prev, [index]: !prev[index] }));
  };

  const resetAll = () => {
    setFlipped({});
    setCurrentIndex(0);
  };

  const goPrev = () => {
    setCurrentIndex((i) => Math.max(0, i - 1));
  };

  const goNext = () => {
    setCurrentIndex((i) => Math.min(cards.length - 1, i + 1));
  };

  const activeCard = cards[currentIndex];
  const isCurrentFlipped = Boolean(flipped[currentIndex]);

  return (
    <div className="flashcards-wrapper">
      <div className="flashcards-toolbar">
        <span>
          {viewMode === "study"
            ? `Card ${currentIndex + 1} of ${cards.length} · Click card to flip`
            : `${cards.length} flashcards · Click any card to flip`}
        </span>
        <div className="flashcard-controls">
          <button
            type="button"
            className="secondary-btn"
            onClick={() => setViewMode(viewMode === "study" ? "grid" : "study")}
          >
            {viewMode === "study" ? (
              <>
                <LayoutGrid size={14} /> Grid view
              </>
            ) : (
              <>
                <Square size={14} /> Study view
              </>
            )}
          </button>
          <button type="button" className="secondary-btn" onClick={resetAll}>
            <RotateCw size={14} /> Reset
          </button>
        </div>
      </div>

      {viewMode === "study" ? (
        <div className="flashcard-study">
          <button
            type="button"
            className={`flashcard flashcard-single ${isCurrentFlipped ? "flipped" : ""}`}
            onClick={() => toggleCard(currentIndex)}
          >
            <div className="flashcard-top">
              <span className="flashcard-badge">
                {isCurrentFlipped ? "ANSWER" : `CARD ${currentIndex + 1}`}
              </span>
              <RotateCw size={14} className="flip-icon" />
            </div>
            <p className="flashcard-text">
              {isCurrentFlipped ? activeCard.answer : activeCard.question}
            </p>
            <span className="flashcard-hint">
              {isCurrentFlipped ? "Click to see question" : "Click to reveal answer"}
            </span>
          </button>

          <div className="flashcard-nav">
            <button
              type="button"
              className="secondary-btn"
              onClick={goPrev}
              disabled={currentIndex === 0}
            >
              <ChevronLeft size={16} /> Previous
            </button>
            <span className="flashcard-progress">
              {currentIndex + 1} / {cards.length}
            </span>
            <button
              type="button"
              className="secondary-btn"
              onClick={goNext}
              disabled={currentIndex === cards.length - 1}
            >
              Next <ChevronRight size={16} />
            </button>
          </div>
        </div>
      ) : (
        <div className="flashcards-grid">
          {cards.map((card, index) => {
            const isFlipped = Boolean(flipped[index]);
            return (
              <button
                key={index}
                type="button"
                className={`flashcard ${isFlipped ? "flipped" : ""}`}
                onClick={() => toggleCard(index)}
              >
                <div className="flashcard-top">
                  <span className="flashcard-badge">
                    {isFlipped ? "ANSWER" : `CARD ${index + 1}`}
                  </span>
                  <RotateCw size={14} className="flip-icon" />
                </div>
                <p className="flashcard-text">
                  {isFlipped ? card.answer : card.question}
                </p>
                <span className="flashcard-hint">
                  {isFlipped ? "Click to see question" : "Click to reveal answer"}
                </span>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
