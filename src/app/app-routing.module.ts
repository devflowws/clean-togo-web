import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';

import { LandingComponent } from './pages/landing/landing.component';
import { LoginComponent } from './pages/login/login.component';
import { AdminLayoutComponent } from './layout/admin-layout/admin-layout.component';
import { DashboardComponent } from './pages/dashboard/dashboard.component';
import { ClientsComponent } from './pages/clients/clients.component';
import { DriversComponent } from './pages/drivers/drivers.component';
import { ToursComponent } from './pages/tours/tours.component';
import { PaymentsComponent } from './pages/payments/payments.component';
import { ComplaintsComponent } from './pages/complaints/complaints.component';
import { CommentsComponent } from './pages/comments/comments.component';
import { ProfileComponent } from './pages/profile/profile.component';
import { FoyersComponent } from './pages/foyers/foyers.component';
import { FicheTourneeComponent } from './pages/fiche-tournee/fiche-tournee.component';
import { RapportsComponent } from './pages/rapports/rapports.component';

import { AuthGuard } from './core/guards/auth.guard';

/**
 * La racine presente desormais la page publique ; l'espace de travail est
 * regroupe sous /admin. Auparavant le tableau de bord occupait « / », ce
 * qui ne laissait aucune place a une page de presentation.
 */
const routes: Routes = [
  { path: '', component: LandingComponent },
  { path: 'login', component: LoginComponent },
  {
    path: 'admin',
    component: AdminLayoutComponent,
    canActivate: [AuthGuard],
    children: [
      { path: '', component: DashboardComponent },
      { path: 'clients', component: ClientsComponent },
      { path: 'drivers', component: DriversComponent },
      { path: 'tours', component: ToursComponent },
      { path: 'tours/:id/fiche', component: FicheTourneeComponent },
      { path: 'rapports', component: RapportsComponent },
      { path: 'foyers', component: FoyersComponent },
      { path: 'payments', component: PaymentsComponent },
      { path: 'complaints', component: ComplaintsComponent },
      { path: 'comments', component: CommentsComponent },
      { path: 'profile', component: ProfileComponent }
    ]
  },
  { path: '**', redirectTo: '' }
];

@NgModule({
  imports: [RouterModule.forRoot(routes, {
    // Chaque navigation repart du haut de la page, sinon on arrive au
    // milieu d'un ecran apres avoir defile le precedent.
    scrollPositionRestoration: 'top',
    anchorScrolling: 'enabled',
  })],
  exports: [RouterModule]
})
export class AppRoutingModule {}
