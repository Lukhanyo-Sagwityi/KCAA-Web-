import { Routes } from '@angular/router';
import { Login } from './features/auth/login/login';
import { Dashboard } from './features/dashboard/dashboard/dashboard';
import { Overview } from './features/dashboard/overview/overview';
import { authGuard } from './core/guards/auth-guard';
import { PanicAlertList } from './features/panic-alerts/panic-alert-list/panic-alert-list';
import { HotspotList } from './features/hotspots/hotspot-list/hotspot-list';
import { OfficerList } from './features/officers/officer-list/officer-list';

export const routes: Routes = [
  {
    path: '',
    redirectTo: 'login',
    pathMatch: 'full'
  },
  {
    path: 'login',
    component: Login
  },
  {
    path: 'dashboard',
    component: Dashboard,
    canActivate: [authGuard],
    children: [
      {
        path: '',
        component: Overview
      },{
  path: 'panic-alerts',
  component: PanicAlertList
}, {
  path: 'hotspots',
  component: HotspotList
}, {
  path: 'officers',
  component: OfficerList
}
    ]
  }
];