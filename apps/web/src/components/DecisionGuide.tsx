import { useState } from "react";
import type { PlatformCategory } from "@deploypmp/core-data";
import {
  GUIDE_QUESTIONS,
  recommendCategory,
  type GuideAnswers,
  type GuideQuestionId
} from "@deploypmp/core-data/guide";
import "./DecisionGuide.css";

type PartialAnswers = Partial<GuideAnswers>;

interface DecisionGuideProps {
  /** Called with the recommended category when the user wants to see those platforms. */
  onShowCategory: (category: PlatformCategory) => void;
}

const isComplete = (answers: PartialAnswers): answers is GuideAnswers =>
  GUIDE_QUESTIONS.every((question) => answers[question.id] !== undefined);

/** Three yes/no questions that recommend a deployment model (DEP-77). Copy comes from core-data. */
export function DecisionGuide({ onShowCategory }: DecisionGuideProps) {
  const [answers, setAnswers] = useState<PartialAnswers>({});
  const recommendation = isComplete(answers) ? recommendCategory(answers) : null;
  const answered = GUIDE_QUESTIONS.filter((question) => answers[question.id] !== undefined).length;

  const answer = (id: GuideQuestionId, value: boolean) =>
    setAnswers((current) => ({ ...current, [id]: value }));

  return (
    <div className="decision-guide">
      <form className="guide-questions" onSubmit={(event) => event.preventDefault()}>
        {GUIDE_QUESTIONS.map((question, index) => (
          <fieldset key={question.id} className="guide-question">
            <legend>
              <span className="guide-step" aria-hidden="true">
                {String(index + 1).padStart(2, "0")}
              </span>
              {question.question}
            </legend>
            <p className="guide-hint" id={`guide-${question.id}-hint`}>
              {question.hint}
            </p>
            <div className="guide-options">
              {([true, false] as const).map((value) => (
                <label
                  key={String(value)}
                  className={
                    answers[question.id] === value ? "guide-option selected" : "guide-option"
                  }
                >
                  <input
                    type="radio"
                    name={`guide-${question.id}`}
                    checked={answers[question.id] === value}
                    onChange={() => answer(question.id, value)}
                    aria-describedby={`guide-${question.id}-hint`}
                  />
                  {value ? "Sí" : "No"}
                </label>
              ))}
            </div>
          </fieldset>
        ))}
      </form>

      <div className="guide-result" aria-live="polite">
        {recommendation ? (
          <>
            <span className="eyebrow">RECOMENDACIÓN</span>
            <h3 className="guide-result-title">{recommendation.label}</h3>
            <p>{recommendation.summary}</p>
            <div className="guide-actions">
              <button
                type="button"
                className="button button-primary"
                onClick={() => onShowCategory(recommendation.category)}
              >
                Ver plataformas {recommendation.category}
              </button>
              <button type="button" className="button button-quiet" onClick={() => setAnswers({})}>
                Empezar de nuevo
              </button>
            </div>
            {recommendation.alsoFits.length > 0 && (
              <p className="guide-also">También encaja: {recommendation.alsoFits.join(", ")}.</p>
            )}
          </>
        ) : (
          <>
            <span className="eyebrow">
              {answered} DE {GUIDE_QUESTIONS.length} RESPONDIDAS
            </span>
            <p className="guide-empty">
              Responde las 3 preguntas para ver qué tipo de plataforma encaja con tu app.
            </p>
          </>
        )}
      </div>
    </div>
  );
}
