import { describe, it, expect } from 'vitest';
import { buildSessionResults, sessionFilename, printTitle } from './sessionResults';

const questionSet = {
  reponses_possibles: ['Oui', 'Non', 'Parfois'],
  questions: [
    { situation: 'Q0', bonnes_reponses: [0] },
    { situation: 'Q1', bonnes_reponses: [2] },
  ],
};

describe('buildSessionResults', () => {
  it('suit l\'ordre des questions et des réponses vu par les participants', () => {
    const session = { question_order: [1, 0], answer_order: [[2, 0, 1], [0, 1, 2]] };
    const responses = [
      { question_index: 1, choice: 2 },
      { question_index: 1, choice: 2 },
      { question_index: 1, choice: 0 },
    ];
    const [first, second] = buildSessionResults(session, questionSet, responses);
    expect(first).toEqual({ situation: 'Q1', options: ['Parfois', 'Oui', 'Non'], counts: [2, 1, 0], correctIndices: [0] });
    expect(second.counts).toEqual([0, 0, 0]);
  });

  it('garde l\'ordre naturel pour les anciennes sessions', () => {
    const [first] = buildSessionResults({}, questionSet, []);
    expect(first.situation).toBe('Q0');
    expect(first.options).toEqual(['Oui', 'Non', 'Parfois']);
  });
});

describe('sessionFilename', () => {
  it('nomme le fichier d\'après l\'école et la date', () => {
    expect(sessionFilename({ nom: 'École de Chaudfontaine', date_session: '2026-12-14' }))
      .toBe('quizzplai-ecole-de-chaudfontaine-2026-12-14.xlsx');
  });
});

describe('printTitle', () => {
  it('propose « Quizz, session, date » comme nom du PDF', () => {
    expect(printTitle({ nom: 'HEL', date_session: '2026-12-14' })).toBe('Quizz HEL 14-12-2026');
  });
});
