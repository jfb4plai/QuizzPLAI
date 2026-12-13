import { useLocation } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';

// Un fichier par jeu de questions dans public/docs/ (copie figée des questions :
// à régénérer si un fichier de src/question-sets/ change).
export const WORD_DOCS = [
  { id: 'quizz-rentree-equipes-educatives-2026', label: 'Word : rentrée 2026' },
  { id: 'quizz-ecoles-enseignement-specialise-2026', label: 'Word : enseignement spécialisé' },
];

export function Nav() {
  const { session } = useAuth();
  const { pathname } = useLocation();
  // Accueil connecté seulement : les participants ne doivent pas voir le corrigé.
  const showDocs = session && pathname === '/host/dashboard';

  return (
    <nav className="plai-nav" style={{ height: 'auto', minHeight: '52px', flexWrap: 'wrap', gap: '0.5rem' }}>
      <div className="plai-nav-actions">
        <img src="/plai-logo.jpg" alt="Logo PLAI" width={82} height={32} />
        <span>QuizzPLAI</span>
      </div>
      {showDocs && (
        <div className="plai-nav-actions" style={{ flexWrap: 'wrap' }}>
          {WORD_DOCS.map((doc) => (
            <a
              key={doc.id}
              className="plai-nav-link"
              style={{ fontSize: '1rem', textDecoration: 'underline' }}
              href={`/docs/${doc.id}.docx`}
              download
              title="Télécharger les questions, les choix et les bonnes réponses"
            >
              {doc.label}
            </a>
          ))}
        </div>
      )}
    </nav>
  );
}
