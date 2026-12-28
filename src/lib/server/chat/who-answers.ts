import { LOCAL_PROVIDER } from '../../config/provider-defaults';
import type { AIProviderName } from '../ai/types';
import { getConfig } from '../config';
import { isAnyKeptLocal } from '../db/queries/kept-local';

/**
 * Who was chosen to answer, or `undefined` to leave it to the router. The choice is kept in one browser, and another device, or
 * the terminal, knows nothing of it. So a conversation that was meant for the model on this machine stays with it until somebody
 * chooses otherwise, also when that model is gone: whoever answers reads what was said before as well.
 *
 * Only the choice of an online service that was made for these words counts against that (`isChosenHere`). One that was made for another
 * conversation comes along with every message, and a browser may not know yet which one is to stay here.
 */
export async function chosenFor(
	userId: string,
	conversations: string | readonly string[] | undefined,
	chosen: AIProviderName | undefined,
	isChosenHere: boolean
): Promise<AIProviderName | undefined> {
	if (chosen && (isChosenHere || chosen === LOCAL_PROVIDER)) return chosen;
	const ids = typeof conversations === 'string' ? [conversations] : (conversations ?? []);
	if (await isAnyKeptLocal(userId, ids)) return LOCAL_PROVIDER;
	if (chosen) return chosen;
	// Said aloud and stored with the message, so that it stays true when somebody changes the default.
	return getConfig().ai.defaultProvider === LOCAL_PROVIDER ? LOCAL_PROVIDER : undefined;
}

/**
 * What a message says of whom it was meant for. Where nobody was chosen, that is the usual service, whoever has to step in for it: a
 * message that says nothing is one of a version before this, and there only the reply tells (`lastAsked`).
 */
export const meantFor = (chosen: AIProviderName | undefined): AIProviderName =>
	chosen ?? getConfig().ai.defaultProvider;
