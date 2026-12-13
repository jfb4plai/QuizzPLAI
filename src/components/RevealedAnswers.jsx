const LABELS = ['A', 'B', 'C'];

/**
 * Vue participant après « Révéler la réponse ». Le repère ne repose pas sur la
 * seule couleur : signe ✓, mention écrite et bordure.
 */
export function RevealedAnswers({ options, correctIndices, explication }) {
  return (
    <div className="plai-card" style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }} aria-live="polite">
      <p style={{ fontWeight: 'bold', margin: 0 }}>
        {correctIndices.length > 1 ? 'Bonnes réponses' : 'Bonne réponse'}
      </p>
      {options.map((option, i) => {
        const isCorrect = correctIndices.includes(i);
        return (
          <div
            key={i}
            style={{
              fontSize: '1.1rem',
              padding: '0.6rem 0.75rem',
              borderRadius: '6px',
              border: isCorrect ? '2px solid #0f6e56' : '2px solid var(--border)',
              background: isCorrect ? 'rgba(15, 110, 86, 0.1)' : 'transparent',
              color: isCorrect ? 'var(--text)' : 'var(--text2)',
            }}
          >
            <strong>{LABELS[i]}.</strong> {option}
            {isCorrect && <strong style={{ display: 'block', color: '#0f6e56' }}>✓ Correct</strong>}
          </div>
        );
      })}
      {explication && <p style={{ margin: 0 }}>{explication}</p>}
    </div>
  );
}
