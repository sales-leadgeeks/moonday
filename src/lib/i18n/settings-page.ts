import { reader } from './define';
import { settings } from './messages/settings';
import { services } from './messages/services';
import { styles } from './messages/styles';

export const SETTINGS_MESSAGES = { settings, services, styles };

/** The texts of the settings and of who answers: `settingsTexts.settings.theme`. */
export const settingsTexts = reader(SETTINGS_MESSAGES);
