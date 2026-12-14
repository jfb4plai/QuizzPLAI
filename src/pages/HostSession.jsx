import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { supabase } from '../supabaseClient';
import { useAuth } from '../contexts/AuthContext';
import { useSessionRealtime } from '../hooks/useSessionRealtime';
import { useResponseCounts } from '../hooks/useResponseCounts';
import { useParticipantCount } from '../hooks/useParticipantPresence';
import { isDistributionVisible } from '../lib/distributionVisibility';
import { getQuestionSet } from '../lib/questionSets';
import { QRCodeBlock } from '../components/QRCodeBlock';
import { QuestionDisplay } from '../components/QuestionDisplay';
import { ResultBars } from '../components/ResultBars';
import { Conclusion } from '../components/Conclusion';

export function HostSession() {
  const { id } = useParams();
  const { session, loading, error } = useSessionRealtime(id);
  const [actionError, setActionError] = useState(null);
  const participants = useParticipantCount(id);
  const { session: authSession } = useAuth();

  if (loading) return <div className="plai-section">Chargement…</div>;
  if (error || !session) return <div className="plai-section plai-error">Session introuvable.</div>;

  const questionSet = getQuestionSet(session.question_set_id);
  // Un jeu de questions marqué "stableJoin" utilise un lien fixe, identique à
  // chaque session (voir /join-set/:questionSetId) — utile pour un QR imprimé
  // une fois et réutilisé à chaque formation, plutôt que le code par session.
  const joinUrl = questionSet.stableJoin
    ? `${window.location.origin}/join-set/${questionSet.id}`
    : `${window.location.origin}/join/${session.code}`;

  // Sessions créées avant l'ajout du mélange aléatoire n'ont pas ces colonnes :
  // on retombe sur l'ordre naturel (identité) pour rester compatible.
  const questionOrder =
    session.question_order ?? questionSet.questions.map((_, i) => i);
  const answerOrder =
    session.answer_order ?? questionOrder.map(() => questionSet.reponses_possibles.map((_, i) => i));

  async function startSession() {
    setActionError(null);
    const { error } = await supabase
      .from('quizz_sessions')
      .update({ current_question_index: 0, statut: 'en_cours' })
      .eq('id', session.id);
    if (error) setActionError('Action impossible. Réessayez.');
  }

  async function reveal() {
    setActionError(null);
    const { error } = await supabase
      .from('quizz_sessions')
      .update({ revealed: true })
      .eq('id', session.id);
    if (error) setActionError('Action impossible. Réessayez.');
  }

  async function nextQuestion() {
    setActionError(null);
    const nextIndex = session.current_question_index + 1;
    if (nextIndex >= questionSet.questions.length) {
      const { error } = await supabase
        .from('quizz_sessions')
        .update({ statut: 'terminee' })
        .eq('id', session.id);
      if (error) setActionError('Action impossible. Réessayez.');
    } else {
      const { error } = await supabase
        .from('quizz_sessions')
        .update({ current_question_index: nextIndex, revealed: false })
        .eq('id', session.id);
      if (error) setActionError('Action impossible. Réessayez.');
    }
  }

  async function previousQuestion() {
    setActionError(null);
    if (session.current_question_index <= 0) return;
    const { error } = await supabase
      .from('quizz_sessions')
      .update({ current_question_index: session.current_question_index - 1, revealed: false })
      .eq('id', session.id);
    if (error) setActionError('Action impossible. Réessayez.');
  }

  async function restartFromBeginning() {
    setActionError(null);
    const { error } = await supabase
      .from('quizz_sessions')
      .update({ current_question_index: 0, revealed: false })
      .eq('id', session.id);
    if (error) setActionError('Action impossible. Réessayez.');
  }

  async function endSession() {
    setActionError(null);
    const { error } = await supabase
      .from('quizz_sessions')
      .update({ statut: 'terminee' })
      .eq('id', session.id);
    if (error) setActionError('Action impossible. Réessayez.');
  }

  async function reopen() {
    setActionError(null);
    const { error } = await supabase
      .from('quizz_sessions')
      .update({ statut: 'en_cours' })
      .eq('id', session.id);
    if (error) setActionError('Action impossible. Réessayez.');
  }

  if (session.statut === 'en_attente') {
    return (
      <div className="plai-section">
        <h1 style={{ textAlign: 'center' }}>{session.nom}</h1>
        <QRCodeBlock url={joinUrl} />
        {!questionSet.stableJoin && (
          <p>Code de session : <strong>{session.code}</strong></p>
        )}
        <p style={{ fontSize: '1.4rem', textAlign: 'center' }} aria-live="polite">
          <strong>{participants}</strong> participant{participants !== 1 ? 's' : ''} connecté{participants !== 1 ? 's' : ''}
        </p>
        {actionError && <p className="plai-error">{actionError}</p>}
        <button className="plai-btn" type="button" onClick={startSession}>
          Démarrer la session
        </button>
      </div>
    );
  }

  const displayIndex = session.current_question_index;
  const origQuestionIndex = questionOrder[displayIndex];
  const currentQuestion = questionSet.questions[origQuestionIndex];
  const optionOrder = answerOrder[displayIndex];
  const displayOptions = optionOrder.map((origOptIdx) => questionSet.reponses_possibles[origOptIdx]);
  const correctDisplayIndices = optionOrder
    .map((origOptIdx, displayPos) => (currentQuestion.bonnes_reponses.includes(origOptIdx) ? displayPos : -1))
    .filter((pos) => pos !== -1);
  const isLive = session.statut === 'en_cours';

  return (
    <div className="plai-section">
      <h1 style={{ textAlign: 'center' }}>{session.nom}</h1>
      {isLive && <QRCodeBlock url={joinUrl} />}
      {session.statut === 'terminee' && (
        <>
          {actionError && <p className="plai-error">{actionError}</p>}
          <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap', margin: '0.75rem 0' }}>
            {/* La base refuse (sans erreur) la modification d'une session d'un autre agent. */}
            {session.created_by === authSession.user.id && (
              <button className="plai-btn" type="button" onClick={reopen}>
                Revenir à la dernière question
              </button>
            )}
            <Link className="plai-btn" to={`/host/results/${session.id}`}>
              Résultats de la session
            </Link>
            <Link className="plai-btn" to={`/host/dashboard/${questionSet.id}`}>
              Sessions de ce quiz
            </Link>
            <Link className="plai-btn" to="/host/dashboard">
              Accueil
            </Link>
          </div>
          <Conclusion />
        </>
      )}
      <QuestionDisplay
        titre={questionSet.titre}
        questionIndex={displayIndex}
        totalQuestions={questionSet.questions.length}
        situation={currentQuestion.situation}
      />
      <LiveResults
        key={displayIndex}
        participants={participants}
        sessionId={session.id}
        origQuestionIndex={origQuestionIndex}
        optionOrder={optionOrder}
        options={displayOptions}
        revealed={session.revealed}
        correctIndices={correctDisplayIndices}
      />
      {session.revealed && currentQuestion.explication && (
        <p className="plai-card">{currentQuestion.explication}</p>
      )}

      {isLive && (
        <>
        {actionError && <p className="plai-error">{actionError}</p>}
        <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
          <button
            className="plai-btn"
            type="button"
            onClick={restartFromBeginning}
            disabled={displayIndex === 0}
          >
            Recommencer depuis le début
          </button>
          <button
            className="plai-btn"
            type="button"
            onClick={previousQuestion}
            disabled={displayIndex === 0}
          >
            Question précédente
          </button>
          {!session.revealed && (
            <button className="plai-btn" type="button" onClick={reveal}>
              Révéler la réponse
            </button>
          )}
          <button className="plai-btn" type="button" onClick={nextQuestion}>
            Question suivante
          </button>
          <button className="plai-btn" type="button" onClick={endSession}>
            Terminer la session
          </button>
        </div>
        </>
      )}
    </div>
  );
}

// Remontée à chaque question (key) : le choix de l'animateur et les compteurs repartent à zéro.
function LiveResults({ sessionId, origQuestionIndex, optionOrder, options, revealed, correctIndices, participants }) {
  const counts = useResponseCounts(sessionId, origQuestionIndex, optionOrder);
  const [choice, setChoice] = useState(null);
  const responses = counts.reduce((sum, c) => sum + c, 0);
  const visible = isDistributionVisible({ choice, revealed, responses, participants });

  return (
    <>
      <ResultBars
        options={options}
        counts={counts}
        participants={participants}
        showCounts={visible}
        revealed={revealed}
        correctIndices={correctIndices}
      />
      <button
        className="plai-btn-ghost"
        type="button"
        style={{ fontSize: '16px', minHeight: '44px', marginBottom: '0.75rem' }}
        onClick={() => setChoice(!visible)}
      >
        {visible ? 'Masquer la répartition' : 'Afficher la répartition'}
      </button>
    </>
  );
}
