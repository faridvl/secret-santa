export const routesApp = {
  home: '/',
  admin: (token: string) => `/admin/${token}`,
  group: (slug: string) => `/g/${slug}`,
};
