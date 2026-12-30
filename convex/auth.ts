import { setupConvexAuth } from '@convex-dev/auth/server';
import { setupUsernamePassword } from '@convex-dev/auth/methods/username-password/server';
import { components, internal } from './_generated/api';

// Hrá sa denne na tom istom telefóne. Predvolených 30 dní by hráča potichu odhlásilo a bez e-mailu sa ťažko vracia.
const YEAR = 365 * 24 * 3600;
const auth = setupConvexAuth({ component: components.auth, sessionMaxLifetimeSeconds: YEAR, refreshInactivityTimeoutSeconds: YEAR });
export const { signOut, refreshSession, isAuthenticated } = auth;

export const { signUpWithUsernamePassword, signInWithUsernamePassword, changePassword } = setupUsernamePassword(auth, {
  component: components.authPassword,
  usernameComponent: components.authUsername,
}).attachUserCallbacks({ createUser: internal.users.createUser });
