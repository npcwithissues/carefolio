import { cookies } from 'next/headers';
import { THEME_COOKIE_NAME, type Theme } from './constants';

/** Read the active UI theme from cookie on the server, defaulting to light. */
export async function getServerTheme(): Promise<Theme> {
  const cookieStore = await cookies();
  const cookieVal = cookieStore.get(THEME_COOKIE_NAME)?.value;
  return cookieVal === 'dark' ? 'dark' : 'light';
}
