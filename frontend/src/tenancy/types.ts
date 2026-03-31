export type TenantTheme = {
  primaryColor?: string;
  secondaryColor?: string;
};

export type TenantFeatures = {
  leaderboard?: boolean;
  events?: boolean;
  certificates?: boolean;
};

export type TenantConfig = {
  id: string;
  name: string;
  subdomain: string;
  logoUrl?: string | null;
  theme?: TenantTheme;
  features?: TenantFeatures;
};

