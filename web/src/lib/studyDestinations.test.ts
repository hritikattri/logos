import { expect, it } from 'vitest';
import { studyDestination } from './studyDestinations';
it('old review links lead to shipped lessons and excluded studies lead to the library', () => {
  expect(studyDestination('?study=surface')).toBe('/lesson/partial-derivatives');
  expect(studyDestination('?collection=next&study=microscope')).toBe(
    '/lesson/local-linearity?part=microscope',
  );
  for (const study of ['director', 'notebook', 'studio', 'constructor', '__proto__'])
    expect(studyDestination('?collection=next&study=' + study)).toBe('/');
});
