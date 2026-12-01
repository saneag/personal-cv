export type VersionInfo = {
  commit: string;
  builtAt: string | null;
  environment: string | undefined;
};

export function getVersion(): VersionInfo {
  return {
    commit: process.env.APP_COMMIT || 'unknown',
    builtAt: process.env.APP_BUILT_AT || null,
    environment: process.env.NODE_ENV,
  };
}
