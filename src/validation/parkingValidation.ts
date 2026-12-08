import type { ParkingInput } from '../models/parking';

export type ParkingField = 'location' | 'spot' | 'note' | 'paidMinutes' | 'reminderMinutesBefore';
export type ValidationErrors = Partial<Record<ParkingField, string>>;

export const LIMITS = {
  spotMaxLength: 30,
  noteMaxLength: 200,
  paidMinutesMin: 5,
  paidMinutesMax: 1440,
  reminderMin: 0,
  reminderMax: 60,
} as const;

/** Komunikaty wyświetlane pod polami formularza. */
export const MESSAGES = {
  locationMissing: 'Brak lokalizacji — pobierz z GPS lub wskaż miejsce na mapie.',
  locationRange: 'Niepoprawne współrzędne.',
  spotTooLong: `Miejsce może mieć maksymalnie ${LIMITS.spotMaxLength} znaków.`,
  noteTooLong: `Notatka może mieć maksymalnie ${LIMITS.noteMaxLength} znaków.`,
  paidMinutes: `Podaj czas postoju od ${LIMITS.paidMinutesMin} do ${LIMITS.paidMinutesMax} minut (liczba całkowita).`,
  reminderRange: `Przypomnienie: od ${LIMITS.reminderMin} do ${LIMITS.reminderMax} minut (liczba całkowita).`,
  reminderTooLong: 'Przypomnienie musi być krótsze niż czas postoju.',
} as const;

/** Długość tekstu w znakach (punktach kodowych), więc emoji liczy się jako jeden znak. */
function charLength(text: string): number {
  return [...text.trim()].length;
}

function isFiniteNumber(value: number | undefined): value is number {
  return typeof value === 'number' && Number.isFinite(value);
}

function isIntInRange(value: number | undefined, min: number, max: number): value is number {
  return isFiniteNumber(value) && Number.isInteger(value) && value >= min && value <= max;
}

/** Sprawdza dane formularza parkowania. Pusty obiekt = brak błędów. */
export function validateParking(input: ParkingInput): ValidationErrors {
  const errors: ValidationErrors = {};

  if (!isFiniteNumber(input.latitude) || !isFiniteNumber(input.longitude)) {
    errors.location = MESSAGES.locationMissing;
  } else if (Math.abs(input.latitude) > 90 || Math.abs(input.longitude) > 180) {
    errors.location = MESSAGES.locationRange;
  }

  if (charLength(input.spot) > LIMITS.spotMaxLength) errors.spot = MESSAGES.spotTooLong;
  if (charLength(input.note) > LIMITS.noteMaxLength) errors.note = MESSAGES.noteTooLong;

  if (input.isPaid) {
    const paidOk = isIntInRange(input.paidMinutes, LIMITS.paidMinutesMin, LIMITS.paidMinutesMax);
    if (!paidOk) errors.paidMinutes = MESSAGES.paidMinutes;

    const reminder = input.reminderMinutesBefore;
    if (!isIntInRange(reminder, LIMITS.reminderMin, LIMITS.reminderMax)) {
      errors.reminderMinutesBefore = MESSAGES.reminderRange;
    } else if (paidOk && reminder >= (input.paidMinutes as number)) {
      errors.reminderMinutesBefore = MESSAGES.reminderTooLong;
    }
  }

  return errors;
}

export function hasErrors(errors: ValidationErrors): boolean {
  return Object.keys(errors).length > 0;
}

/** Zamienia tekst z pola liczbowego na liczbę całkowitą; pusty lub niepoprawny tekst daje `undefined`. */
export function parseIntField(raw: string): number | undefined {
  const trimmed = raw.trim();
  if (!/^-?\d+$/.test(trimmed)) return undefined;
  return Number.parseInt(trimmed, 10);
}
