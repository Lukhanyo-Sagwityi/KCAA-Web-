import { Routes } from '@angular/router';
import { Login } from './features/auth/login/login';
import { Dashboard } from './features/dashboard/dashboard/dashboard';
import { Overview } from './features/dashboard/overview/overview';
import { authGuard } from './core/guards/auth-guard';
import { adminGuard } from './core/guards/admin-guard';
import { PanicAlertList } from './features/panic-alerts/panic-alert-list/panic-alert-list';
import { HotspotList } from './features/hotspots/hotspot-list/hotspot-list';
import { OfficerList } from './features/officers/officer-list/officer-list';
import { StudentList } from './features/students/student-list/student-list';
import { ReportList } from './features/reports/report-list/report-list';
import { PublicReport } from './features/reports/public-report/public-report';
import { TrackReport } from './features/reports/track-report/track-report';
import { ReportDetails } from './features/reports/report-details/report-details';
import { ResetStudentPassword } from './features/dashboard/reset-student-password/reset-student-password';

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
    path: 'report',
    component: PublicReport
  },
  {
    path: 'track-report',
    component: TrackReport
  },
  {
    path: 'dashboard',
    component: Dashboard,
    canActivate: [authGuard],
    children: [
      {
        path: '',
        component: Overview
      },
      {
        path: 'panic-alerts',
        component: PanicAlertList
      },
      {
        path: 'reports',
        component: ReportList
      },
      {
        path: 'reports/:id',
        component: ReportDetails
      },
      {
        path: 'hotspots',
        component: HotspotList
      },
      {
        path: 'officers',
        component: OfficerList,
        canActivate: [adminGuard]
      },
      {
        path: 'students',
        component: StudentList,
        canActivate: [adminGuard]
      },
      {
  path: 'reset-student-password',
  component: ResetStudentPassword
}
    ]
  }
];