// eslint-disable-next-line promise/prefer-await-to-then
// eslint-disable-next-line sonarjs/prefer-top-level-await
(async () => {
  try {
    import('./bootstrap')
  } catch (err) {
    console.error(err);
  }
})();
