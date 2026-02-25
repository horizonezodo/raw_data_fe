/* eslint-disable sonarjs/prefer-top-level-await */
(async () => {
  try {
    await import('./bootstrap');
  } catch (err) {
    console.error(err);
  }
})();

