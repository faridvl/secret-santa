export const API_ENDPOINTS = {
  groups: {
    create: '/groups',
    detail: (slug: string) => `/groups/${slug}`,
    claim: (slug: string) => `/groups/${slug}/claim`,
    myWishlist: (slug: string) => `/groups/${slug}/me/wishlist`,
  },
  admin: {
    detail: (token: string) => `/admin/${token}`,
    participants: (token: string) => `/admin/${token}/participants`,
    participantsBulk: (token: string) => `/admin/${token}/participants/bulk`,
    participant: (token: string, participantId: string) =>
      `/admin/${token}/participants/${participantId}`,
    releaseParticipant: (token: string, participantId: string) =>
      `/admin/${token}/participants/${participantId}/release`,
    recoveryLink: (token: string, participantId: string) =>
      `/admin/${token}/participants/${participantId}/recovery`,
    exclusions: (token: string) => `/admin/${token}/exclusions`,
    exclusion: (token: string, exclusionId: string) => `/admin/${token}/exclusions/${exclusionId}`,
    wishlistDeadline: (token: string) => `/admin/${token}/wishlist-deadline`,
    draw: (token: string) => `/admin/${token}/draw`,
    undoDraw: (token: string) => `/admin/${token}/undo-draw`,
  },
} as const;
