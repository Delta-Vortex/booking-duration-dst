import { ENVIRONMENT_PREFIX } from './timezone';

export const REGISTERED_ANNOTATION = 'registered-behaviour';
export const OBSERVED_ANNOTATION = 'observed-behaviour';

export type FailureClass =
  | 'known defect' // exactly the registered wrong result
  | 'new failure' // any other failed check: investigate as a possible defect
  | 'environment' // the timezone could not be activated
  | 'automation'; // the test code itself broke

export function headline(message: string): string {
  const plain = stripColours(message);
  const first = plain.split(/\r?\n/).find((line) => line.trim() !== '') ?? '';
  return first.replace(/^\s*\w*Error:\s*/, '').trim();
}

/** Classifies a failed test. A first diagnosis: every failure still needs a review. */
export function classifyFailure(errors: string[], registered?: string, observed?: string): FailureClass {
  if (errors.some((e) => headline(e).startsWith(ENVIRONMENT_PREFIX))) return 'environment';
  if (errors.length === 0 || !errors.every((e) => /expect(\.\w+)*\(/.test(stripColours(e)))) return 'automation';
  return errors.length === 1 && registered !== undefined && observed === registered ? 'known defect' : 'new failure';
}

const stripColours = (text: string) => text.replace(/\u001b\[[0-9;]*m/g, '');
