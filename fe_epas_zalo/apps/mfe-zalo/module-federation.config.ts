import { ModuleFederationConfig } from '@nx/webpack';

const config: ModuleFederationConfig = {
  name: 'mfe-zalo',
  exposes: {
    './Module': 'apps/mfe-zalo/src/app/remote-entry/entry.module.ts',
  },
};

export default config;
