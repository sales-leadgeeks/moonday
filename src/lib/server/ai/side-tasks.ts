import { LOCAL_PROVIDER } from '../../config/provider-defaults';
import type { AIProviderName } from './types';

/**
 * Who does the small jobs around a reply, such as its title or its mood. Usually the router decides. When
 * the user chose the local model for the reply, they stay there too: the same words would go out otherwise.
 */
export const sideTaskProvider = (chosen?: AIProviderName): AIProviderName | undefined =>
	chosen === LOCAL_PROVIDER ? LOCAL_PROVIDER : undefined;
