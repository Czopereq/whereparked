import { LocalNotifications } from '@capacitor/local-notifications';

import type { Parking } from '../models/parking';

const MINUTE = 60_000;

export type ReminderPlan = { at: Date; kind: 'before' | 'expiry' };
export type NotificationPermission = 'granted' | 'denied' | 'prompt';

/**
 * Kiedy wysłać przypomnienie. Jeśli moment "X minut przed końcem" już minął,
 * przypominamy w chwili końca; po końcu opłaconego czasu nie planujemy nic.
 */
export function computeReminderAt(
  startedAt: Date,
  paidMinutes: number,
  reminderBefore: number,
  now: Date,
): ReminderPlan | null {
  const end = startedAt.getTime() + paidMinutes * MINUTE;
  const before = end - reminderBefore * MINUTE;
  if (reminderBefore > 0 && before > now.getTime()) return { at: new Date(before), kind: 'before' };
  if (end > now.getTime()) return { at: new Date(end), kind: 'expiry' };
  return null;
}

async function ensurePermission(): Promise<boolean> {
  let { display } = await LocalNotifications.checkPermissions();
  if (display === 'prompt' || display === 'prompt-with-rationale') {
    ({ display } = await LocalNotifications.requestPermissions());
  }
  return display === 'granted';
}

/** Identyfikator powiadomienia musi mieścić się w 32-bitowym int (Android). */
function newNotificationId(): number {
  return Math.floor(Date.now() % 2_000_000_000);
}

/**
 * Planuje przypomnienie dla parkowania. Zwraca id powiadomienia albo `undefined`,
 * gdy nie ma czego planować lub użytkownik nie dał zgody. Nigdy nie rzuca.
 */
export async function scheduleParkingReminder(parking: Parking, now = new Date()): Promise<number | undefined> {
  if (parking.paidMinutes === undefined) return undefined;
  const plan = computeReminderAt(
    new Date(parking.startedAt),
    parking.paidMinutes,
    parking.reminderMinutesBefore ?? 0,
    now,
  );
  if (!plan) return undefined;

  try {
    if (!(await ensurePermission())) return undefined;
    const minutesLeft = parking.reminderMinutesBefore ?? 0;
    const id = newNotificationId();
    await LocalNotifications.schedule({
      notifications: [
        {
          id,
          title: plan.kind === 'before' ? 'Kończy się czas parkowania' : 'Czas parkowania minął',
          body:
            plan.kind === 'before'
              ? `Zostało ${minutesLeft} min opłaconego postoju.`
              : 'Opłacony czas właśnie się skończył.',
          schedule: { at: plan.at, allowWhileIdle: true },
          extra: { parkingId: parking.id },
        },
      ],
    });
    return id;
  } catch (error) {
    console.warn('Nie udało się zaplanować przypomnienia', error);
    return undefined;
  }
}

export async function cancelReminder(id?: number): Promise<void> {
  if (id === undefined) return;
  try {
    await LocalNotifications.cancel({ notifications: [{ id }] });
  } catch (error) {
    console.warn('Nie udało się anulować przypomnienia', error);
  }
}

export async function getNotificationPermission(): Promise<NotificationPermission> {
  try {
    const { display } = await LocalNotifications.checkPermissions();
    return display === 'granted' ? 'granted' : display === 'denied' ? 'denied' : 'prompt';
  } catch {
    return 'denied';
  }
}

/** Wysyła powiadomienie testowe za 5 sekund. Zwraca `false` bez zgody lub przy błędzie. */
export async function sendTestNotification(): Promise<boolean> {
  try {
    if (!(await ensurePermission())) return false;
    await LocalNotifications.schedule({
      notifications: [
        {
          id: newNotificationId(),
          title: 'Gdzie zaparkowałem?',
          body: 'Powiadomienia działają.',
          schedule: { at: new Date(Date.now() + 5000), allowWhileIdle: true },
        },
      ],
    });
    return true;
  } catch (error) {
    console.warn('Nie udało się wysłać powiadomienia testowego', error);
    return false;
  }
}
