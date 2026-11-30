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
  GROUPS: {
    ERRORS: {
      GROUP_NOT_FOUND: 'groups.errors.groupNotFound',
      PARTICIPANT_NOT_FOUND: 'groups.errors.participantNotFound',
      EXCLUSION_NOT_FOUND: 'groups.errors.exclusionNotFound',
      NAME_ALREADY_CLAIMED: 'groups.errors.nameAlreadyClaimed',
      DEVICE_ALREADY_CLAIMED: 'groups.errors.deviceAlreadyClaimed',
      CLAIM_REQUIRED: 'groups.errors.claimRequired',
      GROUP_ALREADY_DRAWN: 'groups.errors.groupAlreadyDrawn',
      GROUP_NOT_DRAWN: 'groups.errors.groupNotDrawn',
      DUPLICATE_NAME: 'groups.errors.duplicateName',
      DUPLICATE_EXCLUSION: 'groups.errors.duplicateExclusion',
      SAME_PARTICIPANT: 'groups.errors.sameParticipant',
    },
    VALIDATION: {
      BUDGET_INVALID: 'groups.validation.budgetInvalid',
      DATE_INVALID: 'groups.validation.dateInvalid',
    },
  },
  HOME: {
    TITLE: 'home.title',
    SUBTITLE: 'home.subtitle',
  },
} as const;
