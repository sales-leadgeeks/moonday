/** The installation that keeps everything on its machine; `playwright.config.ts` starts it and its model. */
const port = Number(process.env.PLAYWRIGHT_PORT || 5180);
export const LOCAL_ONLY_BASE_URL = `http://127.0.0.1:${port + 2000}`;
export const OLLAMA_PORT = port + 3000;
