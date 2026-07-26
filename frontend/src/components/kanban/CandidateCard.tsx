import React from 'react';
import { PositionCandidate } from '../../services/positionService';

type CandidateCardProps = {
  candidate: PositionCandidate;
  onDragStart: (candidate: PositionCandidate) => void;
};

const MAX_SCORE_DOTS = 5;

const CandidateCard: React.FC<CandidateCardProps> = ({ candidate, onDragStart }) => {
  const filledDots = Math.min(
    MAX_SCORE_DOTS,
    Math.max(0, Math.round(candidate.averageScore || 0))
  );

  return (
    <div
      className="candidate-card"
      draggable
      onDragStart={() => onDragStart(candidate)}
      role="listitem"
      aria-label={`${candidate.fullName}, puntuación ${filledDots} de ${MAX_SCORE_DOTS}`}
    >
      <div className="candidate-card__name">{candidate.fullName}</div>
      <div className="candidate-card__score" aria-hidden="true">
        {Array.from({ length: MAX_SCORE_DOTS }).map((_, index) => (
          <span
            key={index}
            className={`score-dot ${index < filledDots ? 'score-dot--filled' : 'score-dot--empty'}`}
          />
        ))}
      </div>
    </div>
  );
};

export default CandidateCard;
