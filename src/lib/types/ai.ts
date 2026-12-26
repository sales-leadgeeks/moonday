import type { ProviderName } from '$lib/config/provider-defaults';

/** What this installation lets the browser use. No keys, no addresses. */
export type AiOffer = {
	/** Nothing leaves the machine and network MOONDAY runs on. */
	localOnly: boolean;
	/** Who answers when the user has chosen nobody. */
	usual: ProviderName | null;
	/** Who then reads the mood of a message and writes the reflection on a day. */
	deeper: ProviderName | null;
	providers: Array<{ name: ProviderName; label: string; model: string; searchesWeb: boolean }>;
	/** Whether a recording can be turned into text. */
	dictation: boolean;
};
