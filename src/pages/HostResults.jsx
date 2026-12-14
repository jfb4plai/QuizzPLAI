import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { supabase } from '../supabaseClient';
import { ResultBars } from '../components/ResultBars';
import { loadQuestionSets } from '../lib/questionSets';
import { buildSessionResults, sessionFilename, printTitle } from '../lib/sessionResults';
import { buildQuestionAnalysisRows } from '../lib/questionAnalysis';
import { downloadQuestionAnalysisXlsx } from '../lib/exportXlsx';
import { fetchAllRows } from '../lib/fetchAll';
import { friendlyFetchError } from '../lib/supabaseErrorMessage';

/** Consultation d'une session, sans rien modifier pour les participants. */
export function HostResults() {
  const { id } = useParams();
  const [data, setData] = useState(null);
  const [error, setError] = useState(null);
  const [exportError, setExportError] = useState(null);

  useEffect(() => {
    let cancelled = false;
    async function load() {
      const [sessionResult, responsesResult] = await Promise.all([
        supabase.from('quizz_sessions').select('*').eq('id', id).single(),
        fetchAllRows(() =>
          supabase.from('quizz_responses').select('question_index, choice').eq('session_id', id).order('id')
        ),
      ]);
      if (cancelled) return;
      const fetchError = sessionResult.error || responsesResult.error;
      if (fetchError) {
        console.error('session results fetch error', fetchError);
        setError(friendlyFetchError(fetchError, 'Impossible de charger les résultats.'));
        return;
      }
      setData({ session: sessionResult.data, responses: responsesResult.data });
    }
    load();
    return () => {
      cancelled = true;
    };
  }, [id]);

  // Vaut pour le bouton « Imprimer » comme pour Ctrl/Cmd+P.
  useEffect(() => {
    if (!data) return;
    const previous = document.title;
    document.title = printTitle(data.session);
    return () => {
      document.title = previous;
    };
  }, [data]);

  if (error) return <div className="plai-section plai-error">{error}</div>;
  if (!data) return <div className="plai-section">Chargement…</div>;

  const { session, responses } = data;
  const questionSets = loadQuestionSets();
  const questionSet = questionSets[session.question_set_id];
  if (!questionSet) return <div className="plai-section plai-error">Jeu de questions introuvable.</div>;

  async function handleExport() {
    setExportError(null);
    const rows = responses.map((r) => ({ ...r, ecole: session.nom, question_set_id: session.question_set_id }));
    try {
      await downloadQuestionAnalysisXlsx(buildQuestionAnalysisRows(rows, questionSets), sessionFilename(session));
    } catch (e) {
      console.error('session export error', e);
      setExportError('Impossible de générer le fichier .xlsx.');
    }
  }

  return (
    <div className="plai-section">
      <style>{'@media print { .no-print { display: none; } }'}</style>
      <p className="no-print">
        <Link to={`/host/dashboard/${session.question_set_id}`}>← Sessions de ce quiz</Link>
      </p>
      <h1>{session.nom}</h1>
      <p>
        {session.date_session} : {questionSet.nom ?? questionSet.titre}
      </p>

      {responses.length === 0 ? (
        <p className="plai-empty">Aucune réponse enregistrée pour cette session.</p>
      ) : (
        <>
          <div className="no-print" style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
            <button className="plai-btn" type="button" onClick={handleExport}>
              Exporter cette session (.xlsx)
            </button>
            <button className="plai-btn" type="button" onClick={() => window.print()}>
              Imprimer
            </button>
          </div>
          {exportError && <p className="plai-error">{exportError}</p>}
        </>
      )}

      {buildSessionResults(session, questionSet, responses).map((q, i) => (
        <section key={i} style={{ marginTop: '1.5rem' }}>
          <h2 style={{ fontSize: '1.1rem' }}>Question {i + 1}</h2>
          <p style={{ fontSize: '1.1rem' }}>{q.situation}</p>
          <ResultBars options={q.options} counts={q.counts} showCounts revealed correctIndices={q.correctIndices} />
        </section>
      ))}
    </div>
  );
}
