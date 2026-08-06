import { User } from '../models/user.model';

/**
 * Initiales affichees dans les pastilles d'identite.
 *
 * Repli en cascade : prenom + nom, puis identifiant, puis email — un
 * compte cree depuis l'application mobile n'a pas toujours de nom
 * complet renseigne.
 */
export function initialesDe(u: Partial<User> | null | undefined): string {
  if (!u) return '?';

  const prenom = (u.prenom ?? '').trim();
  const nom = (u.nom ?? '').trim();
  if (prenom || nom) {
    return ((prenom[0] ?? '') + (nom[0] ?? '')).toUpperCase() || '?';
  }

  const repli = (u.username ?? u.email ?? '').trim();
  if (!repli) return '?';

  return repli.slice(0, 2).toUpperCase();
}
