/** Page de fin de quiz, projetée et affichée sur les téléphones. */
export function Conclusion() {
  return (
    <div className="plai-card" style={{ textAlign: 'center' }}>
      <h2 style={{ fontSize: '1.5rem', marginTop: 0 }}>En conclusion : décider ensemble</h2>
      <p style={{ fontSize: '1.1rem' }}>Plusieurs situations peuvent s'interpréter. Elles se discutent.</p>
      <img
        src="/conclusion.jpg"
        alt="Deux enseignantes et un référent du Pôle assemblent ensemble, autour d'une table, les pièces d'un puzzle portant les mots « La solution »."
        width={1376}
        height={768}
        style={{ width: '100%', height: 'auto', borderRadius: '8px' }}
      />
      <div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: 'bold', marginTop: '0.25rem' }}>
        <span>Équipe éducative</span>
        <span>Référent du Pôle</span>
      </div>
      <p style={{ fontSize: '0.8rem', color: 'var(--text2)', margin: '0.25rem 0' }}>Image générée par IA (Leonardo.ai)</p>
      <p style={{ fontSize: '1.2rem', fontWeight: 'bold', marginBottom: 0 }}>
        Parlons-nous, pour trouver la meilleure solution dans l'intérêt des apprenants.
      </p>
    </div>
  );
}
