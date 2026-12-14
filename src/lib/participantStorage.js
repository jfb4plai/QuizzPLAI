// Identifiant anonyme et mémoire des votes du téléphone. localStorage (et non
// sessionStorage) : un participant qui rescanne le QR code ouvre un nouvel
// onglet et ne doit être ni compté deux fois ni voter deux fois.
const ID_KEY = 'quizz_participant_id';
const memory = new Map(); // repli si le navigateur refuse le stockage

export function readLocal(key) {
  try {
    return localStorage.getItem(key) ?? memory.get(key) ?? null;
  } catch {
    return memory.get(key) ?? null;
  }
}

export function writeLocal(key, value) {
  memory.set(key, value);
  try {
    localStorage.setItem(key, value);
  } catch {
    // Stockage indisponible : la valeur reste en mémoire pour cet onglet.
  }
}

export function getParticipantId() {
  let id = readLocal(ID_KEY);
  if (!id) {
    id = `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
    writeLocal(ID_KEY, id);
  }
  return id;
}
