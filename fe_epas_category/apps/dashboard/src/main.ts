import { setRemoteDefinitions } from '@nx/angular/mf';
import { environment } from '@env/environment';

fetch(environment.remoteUrl)
  .then((res) => res.json())
  .then((definitions) => {
    setRemoteDefinitions(definitions.data);
    return import('./bootstrap');
  })
  .catch((err) => {
    alert('Lỗi kết nối đến server');
    console.error('Failed to load remote:', err);
  });


