export type StatutPassage = 'EN_ATTENTE' | 'VALIDE_PAR_CHAUFFEUR' | 'CONFIRME_PAR_CLIENT' | 'REFUSE_PAR_CLIENT';

export interface PassageValidation {
  id: number;
  courseId: number;
  foyerId: number;
  chauffeurId: number;
  clientId: number | null;
  foyerAdresse: string | null;
  statut: StatutPassage;
  note: string | null;
  dateValidation: string | null;
  dateConfirmationClient: string | null;
  confirmationClient: boolean | null;
}
