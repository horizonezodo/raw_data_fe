const {
  shareAll,
  withModuleFederationPlugin,
} = require('@angular-architects/module-federation/webpack');
const path = require('path');

module.exports = withModuleFederationPlugin(
  {
    name: 'common',

    exposes: {
      './Routes': './src/app/app.routes.ts',
    },

    shared: {
      ...shareAll({ singleton: true, strictVersion: false, requiredVersion: false }),
    },
  },
  (config) => {
    config.resolve = config.resolve || {};
    config.resolve.alias = {
      ...(config.resolve.alias || {}),
      '@': path.resolve(__dirname, 'src'),
    };
    return config;
  },
);
