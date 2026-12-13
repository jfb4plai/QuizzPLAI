import { Link, Navigate, useParams } from 'react-router-dom';
import { loadQuestionSets } from '../lib/questionSets';
import { Conclusion } from '../components/Conclusion';

/** Corrigé à l'écran, construit depuis le jeu de questions (même contenu que le fichier Word). */
export function HostCorrige() {
  const { questionSetId } = useParams();
  const set = loadQuestionSets()[questionSetId];
  if (!set) return <Navigate to="/host/dashboard" replace />;

  return (
    <div className="plai-section">
      <h1>{set.nom ?? set.titre}</h1>
      <p><strong>{set.titre}</strong> Plusieurs questions ont deux réponses acceptées.</p>
      <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
        <Link className="plai-btn" to="/host/dashboard">Retour à l'accueil</Link>
        <a className="plai-btn" href={`/docs/${set.id}.docx`} download>Télécharger en Word</a>
      </div>
      {set.questions.map((q, i) => (
        <div key={i} className="plai-card" style={{ marginTop: '0.75rem' }}>
          <h2 style={{ fontSize: '1rem', marginTop: 0 }}>Question {i + 1}</h2>
          <p style={{ fontSize: '1.1rem', lineHeight: 1.5 }}>{q.situation}</p>
          <ul style={{ listStyle: 'none', padding: 0, margin: 0 }}>
            {set.reponses_possibles.map((reponse, j) => {
              const ok = q.bonnes_reponses.includes(j);
              return (
                <li
                  key={j}
                  style={{
                    padding: '0.4rem 0.6rem',
                    marginTop: '0.25rem',
                    borderRadius: '6px',
                    border: ok ? '2px solid #0f6e56' : '2px solid var(--border)',
                    background: ok ? 'rgba(15, 110, 86, 0.1)' : 'transparent',
                    color: ok ? 'var(--text)' : 'var(--text2)',
                    fontWeight: ok ? 'bold' : 'normal',
                  }}
                >
                  {reponse}
                  {ok && <span style={{ color: '#0f6e56' }}> ✓ Correct</span>}
                </li>
              );
            })}
          </ul>
          {q.explication && <p>{q.explication}</p>}
        </div>
      ))}
      <Conclusion />
    </div>
  );
}
