import { LOCAL_PROVIDER } from '../../config/provider-defaults';
import type { AIProviderName } from '../ai/types';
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
	if (chosen || !conversations?.length) return chosen;
	const ids = typeof conversations === 'string' ? [conversations] : conversations;
	return (await isAnyKeptLocal(userId, ids)) ? LOCAL_PROVIDER : undefined;
}
