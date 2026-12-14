import { useEffect, useState } from 'react';
import { supabase } from '../supabaseClient';
import { getParticipantId, readLocal, writeLocal } from '../lib/participantStorage';

const topic = (sessionId) => `quizz_presence_${sessionId}`;

/** Côté téléphone : signale sa présence dans la session (aucune donnée personnelle). */
export function useAnnouncePresence(sessionId) {
  useEffect(() => {
    if (!sessionId) return;
    const channel = supabase.channel(topic(sessionId), {
      config: { presence: { key: getParticipantId() } },
    });
    channel.subscribe((status) => {
      // Rappelé aussi après une reconnexion (téléphone sorti de veille).
      if (status === 'SUBSCRIBED') channel.track({});
    });
    return () => {
      supabase.removeChannel(channel);
    };
  }, [sessionId]);
}

/**
 * Côté animateur : nombre de participants ayant rejoint la session depuis le
 * début. Le compte est cumulatif : un téléphone qui se met en veille reste
 * compté. Il est gardé dans le navigateur pour survivre à un rechargement.
 */
export function useParticipantCount(sessionId) {
  const [count, setCount] = useState(0);

  useEffect(() => {
    if (!sessionId) return;
    const storageKey = `quizz_participants_${sessionId}`;
    let stored = [];
    try {
      stored = JSON.parse(readLocal(storageKey) ?? '[]');
    } catch {
      // Valeur illisible : on repart de zéro.
    }
    const seen = new Set(stored);
    setCount(seen.size);

    const channel = supabase.channel(topic(sessionId));
    channel
      .on('presence', { event: 'sync' }, () => {
        Object.keys(channel.presenceState()).forEach((key) => seen.add(key));
        writeLocal(storageKey, JSON.stringify([...seen]));
        setCount(seen.size);
      })
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [sessionId]);

  return count;
}
