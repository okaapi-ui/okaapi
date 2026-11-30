import {
  ApplicationConfig,
  provideBrowserGlobalErrorListeners,
} from '@angular/core';
import {
  provideClientHydration,
  withEventReplay,
} from '@angular/platform-browser';
import {
  provideRouter,
  RouteReuseStrategy,
  withInMemoryScrolling,
} from '@angular/router';
import { KeepRouteStrategy } from '@okaapi-ui/angular';
import { appRoutes } from './app.routes';

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    // The pages arrive as HTML; a click before they wake up is replayed.
    provideClientHydration(withEventReplay()),
    provideRouter(
      appRoutes,
      withInMemoryScrolling({
        // New page: top. Back/forward: where you were. #fragment: that heading.
        scrollPositionRestoration: 'enabled',
        anchorScrolling: 'enabled',
      }),
    ),
    // The tabs page keeps its Security tab between visits.
    { provide: RouteReuseStrategy, useClass: KeepRouteStrategy },
  ],
};
