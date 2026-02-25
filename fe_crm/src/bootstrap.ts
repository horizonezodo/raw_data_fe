import { bootstrapApplication } from '@angular/platform-browser';
import { appConfig } from './app/app.config';
import { App } from './app/app';

// eslint-disable-next-line promise/prefer-await-to-then
// eslint-disable-next-line sonarjs/prefer-top-level-await
(async () => {
  try {
    await bootstrapApplication(App, appConfig);
  } catch (err) {
    console.error(err);
  }
})();

