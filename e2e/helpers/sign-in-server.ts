/** The installation that asks people to sign in; `playwright.config.ts` starts it. */
const port = Number(process.env.PLAYWRIGHT_PORT || 5181) + 1000;
export const SIGN_IN_BASE_URL = `http://127.0.0.1:${port}`;
/** Invented, and only ever used by a throw-away database. */
export const OWNER_PASSWORD = 'moss under the old bridge';
