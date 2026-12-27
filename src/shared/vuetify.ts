import { createVuetify } from 'vuetify';
import { aliases, mdi } from 'vuetify/iconsets/mdi-svg';

/** Change the look of the whole app here. Every component uses these settings. */
export function createAppVuetify() {
  return createVuetify({
    theme: {
      // Follows the visitor's device. Use 'light' or 'dark' to always show one.
      defaultTheme: 'system',
      themes: {
        light: { colors: { primary: '#1d5fd1' } },
        dark: { colors: { primary: '#8ab4ff' } },
      },
    },
    icons: { defaultSet: 'mdi', aliases, sets: { mdi } },
    defaults: {
      VTextField: { variant: 'outlined', density: 'comfortable' },
    },
  });
}
