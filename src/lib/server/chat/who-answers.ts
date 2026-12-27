import { LOCAL_PROVIDER } from '../../config/provider-defaults';
import type { AIProviderName } from '../ai/types';
import { getConfig } from '../config';
import { isAnyKeptLocal } from '../db/queries/kept-local';

/**
 * Who was chosen to answer, or `undefined` to leave it to the router. The choice is kept in one browser, and another device, or
 * the terminal, knows nothing of it. So a conversation that was meant for the model on this machine stays with it until somebody
 * chooses otherwise, also when that model is gone: whoever answers reads what was said before as well.
 */
export async function chosenFor(
	userId: string,
	conversations: string | readonly string[] | undefined,
	chosen: AIProviderName | undefined
): Promise<AIProviderName | undefined> {
	if (chosen) return chosen;
	// Said aloud and stored with the message, so that it stays true when somebody changes the default.
	if (getConfig().ai.defaultProvider === LOCAL_PROVIDER) return LOCAL_PROVIDER;
	if (!conversations?.length) return undefined;
	const ids = typeof conversations === 'string' ? [conversations] : conversations;
	return (await isAnyKeptLocal(userId, ids)) ? LOCAL_PROVIDER : undefined;
}
