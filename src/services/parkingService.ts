import type { Parking, ParkingInput } from '../models/parking';
import { hasErrors, validateParking, type ValidationErrors } from '../validation/parkingValidation';

import { cancelReminder, scheduleParkingReminder } from './notificationService';
import { deletePhoto } from './photoService';
import { readJson, STORAGE_KEYS, writeJson } from './storageService';

export class ParkingValidationError extends Error {
  constructor(public readonly errors: ValidationErrors) {
    super('Niepoprawne dane parkowania');
    this.name = 'ParkingValidationError';
  }
}

export class ParkingNotFoundError extends Error {
  constructor(id: string) {
    super(`Nie znaleziono parkowania: ${id}`);
    this.name = 'ParkingNotFoundError';
  }
}

// Operacje zapisu wykonujemy po kolei, żeby szybkie podwójne kliknięcie
// nie nadpisało danych (odczyt–modyfikacja–zapis na tym samym kluczu).
let queue: Promise<unknown> = Promise.resolve();
function serialized<T>(operation: () => Promise<T>): Promise<T> {
  const result = queue.then(operation, operation);
  queue = result.catch(() => undefined);
  return result;
}

async function load(): Promise<Parking[]> {
  const data = await readJson<unknown>(STORAGE_KEYS.parkings, []);
  return Array.isArray(data) ? (data as Parking[]) : [];
}

async function save(parkings: Parking[]): Promise<void> {
  await writeJson(STORAGE_KEYS.parkings, parkings);
}

function byNewest(a: Parking, b: Parking): number {
  return b.startedAt.localeCompare(a.startedAt);
}

function assertValid(input: ParkingInput): void {
  const errors = validateParking(input);
  if (hasErrors(errors)) throw new ParkingValidationError(errors);
}

/** Pola wspólne dla tworzenia i edycji, po walidacji. */
function fieldsFromInput(input: ParkingInput) {
  return {
    latitude: input.latitude as number,
    longitude: input.longitude as number,
    accuracy: input.accuracy,
    locationSource: input.locationSource,
    spot: input.spot.trim(),
    note: input.note.trim(),
    photoPath: input.photoPath,
    paidMinutes: input.isPaid ? input.paidMinutes : undefined,
    reminderMinutesBefore: input.isPaid ? input.reminderMinutesBefore : undefined,
  } satisfies Omit<Parking, 'id' | 'startedAt' | 'endedAt' | 'notificationId'>;
}

export async function listParkings(): Promise<Parking[]> {
  return (await load()).sort(byNewest);
}

export async function getParking(id: string): Promise<Parking | undefined> {
  return (await load()).find((p) => p.id === id);
}

export async function getActiveParking(): Promise<Parking | undefined> {
  return (await load()).find((p) => !p.endedAt);
}

/** Tworzy nowe aktywne parkowanie. Poprzednie aktywne zostaje zakończone. */
export function createParking(input: ParkingInput, now = new Date()): Promise<Parking> {
  return serialized(async () => {
    assertValid(input);
    const parkings = await load();

    for (const p of parkings) {
      if (!p.endedAt) {
        await cancelReminder(p.notificationId);
        p.endedAt = now.toISOString();
        p.notificationId = undefined;
      }
    }

    const parking: Parking = { id: crypto.randomUUID(), startedAt: now.toISOString(), ...fieldsFromInput(input) };
    parking.notificationId = await scheduleParkingReminder(parking, now);
    await save([...parkings, parking]);
    return parking;
  });
}

/** Aktualizuje parkowanie; dla aktywnego przeplanowuje przypomnienie. */
export function updateParking(id: string, input: ParkingInput): Promise<Parking> {
  return serialized(async () => {
    assertValid(input);
    const parkings = await load();
    const index = parkings.findIndex((p) => p.id === id);
    if (index === -1) throw new ParkingNotFoundError(id);
    const previous = parkings[index];

    await cancelReminder(previous.notificationId);
    if (previous.photoPath && previous.photoPath !== input.photoPath) await deletePhoto(previous.photoPath);

    const updated: Parking = { ...previous, ...fieldsFromInput(input), notificationId: undefined };
    if (!updated.endedAt) updated.notificationId = await scheduleParkingReminder(updated);

    parkings[index] = updated;
    await save(parkings);
    return updated;
  });
}

/** Kończy parkowanie (przenosi je do historii). */
export function endParking(id: string, now = new Date()): Promise<Parking> {
  return serialized(async () => {
    const parkings = await load();
    const parking = parkings.find((p) => p.id === id);
    if (!parking) throw new ParkingNotFoundError(id);
    await cancelReminder(parking.notificationId);
    parking.endedAt = parking.endedAt ?? now.toISOString();
    parking.notificationId = undefined;
    await save(parkings);
    return parking;
  });
}

/** Usuwa parkowanie razem ze zdjęciem i zaplanowanym przypomnieniem. */
export function deleteParking(id: string): Promise<void> {
  return serialized(async () => {
    const parkings = await load();
    const parking = parkings.find((p) => p.id === id);
    if (!parking) return;
    await cancelReminder(parking.notificationId);
    if (parking.photoPath) await deletePhoto(parking.photoPath);
    await save(parkings.filter((p) => p.id !== id));
  });
}

/** Usuwa wszystkie zakończone parkowania; aktywne zostaje. Zwraca liczbę usuniętych. */
export function clearHistory(): Promise<number> {
  return serialized(async () => {
    const parkings = await load();
    const ended = parkings.filter((p) => p.endedAt);
    for (const p of ended) {
      if (p.photoPath) await deletePhoto(p.photoPath);
    }
    await save(parkings.filter((p) => !p.endedAt));
    return ended.length;
  });
}
