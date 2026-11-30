export const TEXT = {
  GENERAL: {
    APP_NAME: 'common.appName',
    BUTTONS: {
      SAVE: 'common.buttons.save',
      CANCEL: 'common.buttons.cancel',
      LOADING: 'common.buttons.loading',
      RETRY: 'common.buttons.retry',
      BACK: 'common.buttons.back',
      CLOSE: 'common.buttons.close',
    },
    FORM: {
      OPTIONAL: 'common.form.optional',
    },
    VALIDATION: {
      REQUIRED: 'common.validation.required',
      MAX_LENGTH: 'common.validation.maxLength',
      INVALID: 'common.validation.invalid',
    },
    VALUES: {
      EMPTY: 'common.values.empty',
    },
    ERRORS: {
      UNEXPECTED: 'common.errors.unexpected',
    },
  },
  DRAW: {
    ERRORS: {
      MIN_PARTICIPANTS: 'draw.errors.minParticipants',
      IMPOSSIBLE: 'draw.errors.impossible',
    },
  },
  HOME: {
    TITLE: 'home.title',
    SUBTITLE: 'home.subtitle',
  },
} as const;
