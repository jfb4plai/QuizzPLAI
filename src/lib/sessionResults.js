import { countVotes } from './voteTally';

/** Résultats d'une session, dans l'ordre et avec les lettres vus par les participants. */
export function buildSessionResults(session, questionSet, responses) {
  const questionOrder = session.question_order ?? questionSet.questions.map((_, i) => i);
  return questionOrder.map((origIndex, position) => {
    const question = questionSet.questions[origIndex];
    const optionOrder = session.answer_order?.[position] ?? questionSet.reponses_possibles.map((_, i) => i);
    const counts = countVotes(responses, origIndex, questionSet.reponses_possibles.length);
    return {
      situation: question.situation,
      options: optionOrder.map((o) => questionSet.reponses_possibles[o]),
      counts: optionOrder.map((o) => counts[o]),
      correctIndices: optionOrder
        .map((o, pos) => (question.bonnes_reponses.includes(o) ? pos : -1))
        .filter((pos) => pos !== -1),
    };
  });
}

export function sessionFilename({ nom, date_session }) {
  const slug = nom
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
  return `quizzplai-${slug || 'session'}-${date_session}.xlsx`;
}

/** Titre du document à l'impression : le navigateur le reprend comme nom du PDF. */
export function printTitle({ nom, date_session }) {
  return `Quizz ${nom.trim()} ${date_session.split('-').reverse().join('-')}`;
}
