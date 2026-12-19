import { cookies } from 'next/headers';
import { LANG_COOKIE_NAME, type Language } from './dictionaries';

/** Read the active UI language from cookie on the server, falling back to English. */
export async function getServerLanguage(
  profileLang?: string | null
): Promise<Language> {
  const cookieStore = await cookies();
  const cookieVal = cookieStore.get(LANG_COOKIE_NAME)?.value;
  if (cookieVal === 'bn' || cookieVal === 'en') {
    return cookieVal;
  }
  if (profileLang === 'bn') return 'bn';
  return 'en';
}
