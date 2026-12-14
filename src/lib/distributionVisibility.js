/**
 * Décide si la répartition des réponses est montrée sur l'écran projeté.
 * `choice` : décision de l'animateur pour la question (true/false), null = automatique.
 * En automatique, elle attend que tous les participants aient répondu, ou la révélation.
 */
export function isDistributionVisible({ choice, revealed, responses, participants }) {
  if (choice !== null) return choice;
  return revealed || (participants > 0 && responses >= participants);
}
