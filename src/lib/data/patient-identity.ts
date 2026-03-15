import type { Patient } from '@/types/domain';

export function getPatientDisplayId(patient: Pick<Patient, 'id'>) {
  const numericSuffix = patient.id.match(/(\d+)$/)?.[1];

  if (numericSuffix) {
    return `Patient ID ${numericSuffix.padStart(3, '0')}`;
  }

  return `Patient ID ${patient.id.replace(/[^a-zA-Z0-9]+/g, '-').toUpperCase()}`;
}
