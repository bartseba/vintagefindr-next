import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

/**
 * Components rendered on top of (or around) every page must not contain an
 * <h1>: the page itself owns the single H1. Regression guard for the old
 * `<h1>{companyName}</h1>` in LoginModal, which produced two H1s on every
 * `?modal=login` URL (OpenSEO audit, Oct 2026).
 */
const GLOBAL_COMPONENTS = [
  'src/app/layout.tsx',
  'src/components/Header.tsx',
  'src/components/HeaderPrimary.tsx',
  'src/components/Footer.tsx',
  'src/components/SeoFooter.tsx',
  'src/components/MegaMenu.tsx',
  'src/components/HomeSearchOverlay.tsx',
  'src/components/GoModal.tsx',
  'src/components/navigation/SlideMenuNav.tsx',
  'src/components/auth/AuthModalsProvider.tsx',
  'src/components/auth/LoginModal.tsx',
  'src/components/auth/ForgotPasswordModal.tsx',
  'src/components/auth/ResetPasswordModal.tsx',
  'src/components/auth/OTPModal.tsx',
];

describe('global components render no <h1>', () => {
  it.each(GLOBAL_COMPONENTS)('%s', (file) => {
    const source = readFileSync(join(__dirname, '..', file), 'utf8');
    expect(source).not.toMatch(/<h1[\s>]/);
  });
});
