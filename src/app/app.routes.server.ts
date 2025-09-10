import { RenderMode, ServerRoute } from '@angular/ssr';

export const serverRoutes: ServerRoute[] = [
  // Prerender safe, non-parameterized routes
  { path: '', renderMode: RenderMode.Prerender },
  { path: 'home', renderMode: RenderMode.Prerender },
  // All other routes render on the server at request time to avoid prerender param issues
  { path: '**', renderMode: RenderMode.Server }
];
