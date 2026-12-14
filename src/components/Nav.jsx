import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { loadQuestionSets } from '../lib/questionSets';

// Libellés courts ; un nouveau jeu de questions sans libellé affiche son nom complet.
const LABELS = {
  'quizz-rentree-equipes-educatives-2026': 'Word : rentrée 2026',
  'quizz-ecoles-enseignement-specialise-2026': 'Word : enseignement spécialisé',
};

export const WORD_DOCS = Object.values(loadQuestionSets()).map((set) => ({
  id: set.id,
  label: LABELS[set.id] ?? `Word : ${set.nom ?? set.titre}`,
}));

export function Nav() {
  const { session } = useAuth();
  const { pathname } = useLocation();
  // Accueil connecté seulement : les participants ne doivent pas voir le corrigé.
  const showDocs = session && pathname === '/host/dashboard';

  return (
    <nav className="plai-nav" style={{ height: 'auto', minHeight: '52px', flexWrap: 'wrap', gap: '0.5rem' }}>
      <div className="plai-nav-actions">
        <img src="/plai-logo.jpg" alt="Logo PLAI" width={82} height={32} />
        {/* Retour à l'accueil pour l'animateur ; les participants n'ont pas de compte. */}
        {session ? <Link className="plai-nav-link" to="/host/dashboard">QuizzPLAI</Link> : <span>QuizzPLAI</span>}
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
