import { expect, test } from 'vitest';

import { classifyPhotoError } from './photoService';

test('klasyfikacja błędów aparatu', () => {
  expect(classifyPhotoError({ code: 'OS-PLUG-CAMR-0006' })).toBe('cancelled');
  expect(classifyPhotoError({ code: 'OS-PLUG-CAMR-0020' })).toBe('cancelled');
  expect(classifyPhotoError(new Error('User cancelled photos app'))).toBe('cancelled');
  expect(classifyPhotoError({ code: 'OS-PLUG-CAMR-0003' })).toBe('denied');
  expect(classifyPhotoError({ code: 'OS-PLUG-CAMR-0005' })).toBe('denied');
  expect(classifyPhotoError(new Error('User denied access to camera'))).toBe('denied');
  expect(classifyPhotoError({ code: 'OS-PLUG-CAMR-0010' })).toBe('error');
});
