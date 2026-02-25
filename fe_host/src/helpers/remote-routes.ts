import { inject } from '@angular/core';
import { Route, Router } from '@angular/router';
import { loadRemoteModule } from '@angular-architects/module-federation';

import { authGuard } from './auth.guard';
import { RemotesMfeService } from '../services/remotes-mfe.service';
import { RemoteMfe } from '../models/remote-module.interface';
import { LayoutComponent } from '../components/layout/layout.component';

type MfManifestEntry =
  | string
  | {
      remoteEntry: string;
      routePath?: string;
      exposedModule?: string;
    };

type MfManifest = Record<string, MfManifestEntry>;

const isLocalEnv = (): boolean => /localhost|127\.0\.0\.1/.test(globalThis.location.host);

const toRemoteRoute = (path: string, loadChildren: () => Promise<{ routes: unknown }>): Route => ({
  path,
  canActivate: [authGuard],
  loadChildren: () => loadChildren().then((m) => m.routes as never),
});

const normalizeManifestEntry = (
  remoteName: string,
  entry: MfManifestEntry
): { remoteEntry: string; routePath: string; exposedModule: string } => {
  if (typeof entry === 'string') {
    return {
      remoteEntry: entry,
      routePath: remoteName,
      exposedModule: './Routes',
    };
  }

  return {
    remoteEntry: entry.remoteEntry,
    routePath: entry.routePath ?? remoteName,
    exposedModule: entry.exposedModule ?? './Routes',
  };
};

const loadLocalManifestRoutes = async (): Promise<Route[]> => {
  try {
    const res = await fetch('/mf.manifest.json');
    if (!res.ok) {
      return [];
    }

    const manifest = (await res.json()) as MfManifest;
    return Object.entries(manifest).map(([remoteName, entry]) => {
      const normalized = normalizeManifestEntry(remoteName, entry);
      return toRemoteRoute(normalized.routePath, () =>
        loadRemoteModule({
          type: 'module',
          remoteEntry: normalized.remoteEntry,
          exposedModule: normalized.exposedModule,
        })
      );
    });
  } catch {
    return [];
  }
};

const loadRemoteServiceRoutes = async (): Promise<Route[]> => {
  const remotesService = inject(RemotesMfeService);
  const remotes = await remotesService.loadRemoteModules();

  return remotes
    .filter((remote: RemoteMfe) => !!remote.remoteUrl)
    .map((remote: RemoteMfe) =>
      toRemoteRoute(remote.remotePath, () =>
        loadRemoteModule({
          type: 'module',
          remoteEntry: remote.remoteUrl!,
          exposedModule: './Routes',
        })
      )
    );
};

export async function buildDynamicRemoteRoutes(): Promise<Route[]> {
  return isLocalEnv() ? loadLocalManifestRoutes() : loadRemoteServiceRoutes();
}

export async function registerDynamicRemoteRoutes(): Promise<void> {
  const router = inject(Router);

  try {
    const dynamicRoutes = await buildDynamicRemoteRoutes();
    if (!dynamicRoutes.length) {
      return;
    }

    const routes = router.config.slice();
    const layoutRoute = routes.find((route) => route.component === LayoutComponent);

    if (!layoutRoute) {
      console.warn('LayoutComponent route not found. Remote routes will not be registered.');
      return;
    }

    const existingChildPaths = new Set(
      (layoutRoute.children ?? []).map((childRoute) => childRoute.path)
    );

    layoutRoute.children = [
      ...(layoutRoute.children ?? []),
      ...dynamicRoutes.filter((remoteRoute) => !existingChildPaths.has(remoteRoute.path)),
    ];

    router.resetConfig(routes);
  } catch (err) {
    console.error('Failed to register dynamic remote routes', err);
  }
}
