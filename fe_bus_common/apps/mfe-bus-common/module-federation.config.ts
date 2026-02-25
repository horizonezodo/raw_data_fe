import { ModuleFederationConfig } from '@nx/webpack';

const config: ModuleFederationConfig = {
  name: 'mfe-bus-common',
  exposes: {
    './Module': 'apps/mfe-bus-common/src/app/remote-entry/entry.module.ts',
  },
};

export default config;
