import { act, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { beforeEach, expect, test, vi, type Mock } from 'vitest';

import type { ParkingInput } from '../models/parking';
import { getCurrentPosition } from '../services/locationService';
import { deletePhoto, takePhoto } from '../services/photoService';
import { MESSAGES } from '../validation/parkingValidation';

import ParkingForm from './ParkingForm';

vi.mock('@ionic/react', () => import('../test/ionicFormMock'));
vi.mock('./ParkingMap', () => ({ default: () => null }));
vi.mock('../services/locationService', () => ({ getCurrentPosition: vi.fn() }));
vi.mock('../services/photoService', () => ({
  takePhoto: vi.fn(),
  deletePhoto: vi.fn(),
  loadPhoto: vi.fn(async () => null),
}));

function typeInto(testId: string, value: string) {
  fireEvent.change(screen.getByTestId(testId), { target: { value } });
}

function renderForm(
  onSubmit: Mock<(input: ParkingInput) => Promise<boolean | void>> = vi.fn(async () => true),
  onCancel = vi.fn(),
) {
  render(<ParkingForm mode="new" defaultReminderMinutes={10} onSubmit={onSubmit} onCancel={onCancel} />);
  return { onSubmit, onCancel };
}

beforeEach(() => {
  vi.clearAllMocks();
  vi.mocked(getCurrentPosition).mockResolvedValue({ ok: true, latitude: 52.2, longitude: 21.0, accuracy: 5 });
});

test('brak lokalizacji (odmowa GPS) pokazuje komunikat i nie zapisuje', async () => {
  vi.mocked(getCurrentPosition).mockResolvedValue({ ok: false, reason: 'denied' });
  const { onSubmit } = renderForm();
  await waitFor(() => expect(getCurrentPosition).toHaveBeenCalled());
  fireEvent.click(screen.getByTestId('save'));
  expect(await screen.findByText(MESSAGES.locationMissing)).toBeInTheDocument();
  expect(onSubmit).not.toHaveBeenCalled();
});

test('czas postoju "abc" pokazuje komunikat walidacji', async () => {
  const { onSubmit } = renderForm();
  await waitFor(() => expect(screen.getByText(/Dokładność/)).toBeInTheDocument());
  fireEvent.click(screen.getByTestId('is-paid'));
  typeInto('paid-minutes', 'abc');
  fireEvent.click(screen.getByTestId('save'));
  expect(await screen.findByText(MESSAGES.paidMinutes)).toBeInTheDocument();
  expect(onSubmit).not.toHaveBeenCalled();
});

test('podwójne kliknięcie "Zapisz" zapisuje tylko raz', async () => {
  let resolveSave: () => void = () => undefined;
  const onSubmit = vi.fn((_input: ParkingInput) => new Promise<void>((resolve) => (resolveSave = resolve)));
  renderForm(onSubmit);
  await waitFor(() => expect(screen.getByText(/Dokładność/)).toBeInTheDocument());
  fireEvent.click(screen.getByTestId('save'));
  fireEvent.click(screen.getByTestId('save'));
  await act(async () => resolveSave());
  expect(onSubmit).toHaveBeenCalledTimes(1);
  expect(onSubmit.mock.calls[0][0]).toMatchObject({ latitude: 52.2, longitude: 21.0, locationSource: 'gps' });
});

test('anulowanie po zrobieniu zdjęcia usuwa plik', async () => {
  vi.mocked(takePhoto).mockResolvedValue({ ok: true, path: 'photos/new.jpeg' });
  const { onCancel } = renderForm();
  fireEvent.click(screen.getByText('Zrób zdjęcie'));
  await waitFor(() => expect(takePhoto).toHaveBeenCalledWith('camera'));
  await act(async () => undefined);
  fireEvent.click(screen.getByTestId('cancel'));
  await waitFor(() => expect(deletePhoto).toHaveBeenCalledWith('photos/new.jpeg'));
  expect(onCancel).toHaveBeenCalled();
});

test('odmowa w pytaniu przed zapisem nie zapisuje i nie usuwa zdjęcia', async () => {
  vi.mocked(takePhoto).mockResolvedValue({ ok: true, path: 'photos/keep.jpeg' });
  const onSubmit = vi.fn(async () => true);
  const confirmSave = vi.fn(async () => false);
  render(
    <ParkingForm
      mode="new"
      defaultReminderMinutes={10}
      onSubmit={onSubmit}
      onCancel={vi.fn()}
      confirmSave={confirmSave}
    />,
  );
  await waitFor(() => expect(screen.getByText(/Dokładność/)).toBeInTheDocument());
  fireEvent.click(screen.getByText('Zrób zdjęcie'));
  await waitFor(() => expect(takePhoto).toHaveBeenCalled());
  fireEvent.click(screen.getByTestId('save'));
  await waitFor(() => expect(confirmSave).toHaveBeenCalled());
  expect(onSubmit).not.toHaveBeenCalled();
  expect(deletePhoto).not.toHaveBeenCalled();
});
