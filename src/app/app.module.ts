import { LOCALE_ID, NgModule } from '@angular/core';
import { BrowserModule } from '@angular/platform-browser';
import { HttpClientModule, HTTP_INTERCEPTORS } from '@angular/common/http';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { registerLocaleData } from '@angular/common';
import localeFr from '@angular/common/locales/fr';

// Sans cet enregistrement, les pipes number et date utilisent la locale
// en-US : les montants s'affichaient « 40,000 FCFA » au lieu de « 40 000 ».
registerLocaleData(localeFr, 'fr');

import { AppRoutingModule } from './app-routing.module';
import { AppComponent } from './app.component';
import { AuthInterceptor } from './core/http/auth.interceptor';
import { ErrorInterceptor } from './core/http/error.interceptor';

// Layout
import { AdminLayoutComponent } from './layout/admin-layout/admin-layout.component';
import { SidebarComponent } from './layout/sidebar/sidebar.component';
import { TopbarComponent } from './layout/topbar/topbar.component';

// Pages
import { LoginComponent } from './pages/login/login.component';
import { DashboardComponent } from './pages/dashboard/dashboard.component';
import { ClientsComponent } from './pages/clients/clients.component';
import { DriversComponent } from './pages/drivers/drivers.component';
import { ToursComponent } from './pages/tours/tours.component';
import { PaymentsComponent } from './pages/payments/payments.component';
import { ComplaintsComponent } from './pages/complaints/complaints.component';
import { CommentsComponent } from './pages/comments/comments.component';
import { ProfileComponent } from './pages/profile/profile.component';
import { FoyersComponent } from './pages/foyers/foyers.component';
import { LandingComponent } from './pages/landing/landing.component';
import { FicheTourneeComponent } from './pages/fiche-tournee/fiche-tournee.component';
import { RapportsComponent } from './pages/rapports/rapports.component';

// Shared
import { StatsCardComponent } from './shared/stats-card/stats-card.component';
import { TableEmptyComponent } from './shared/table-empty/table-empty.component';
import { ToastHostComponent } from './shared/toast-host/toast-host.component';
import { IconComponent } from './shared/icon/icon.component';
import { ConfirmationComponent } from './shared/confirmation/confirmation.component';
import { JaugeComponent } from './shared/jauge/jauge.component';

@NgModule({
  declarations: [
    AppComponent,
    AdminLayoutComponent,
    SidebarComponent,
    TopbarComponent,
    LoginComponent,
    DashboardComponent,
    ClientsComponent,
    DriversComponent,
    ToursComponent,
    PaymentsComponent,
    ComplaintsComponent,
    CommentsComponent,
    ProfileComponent,
    FoyersComponent,
    LandingComponent,
    FicheTourneeComponent,
    RapportsComponent,
    StatsCardComponent,
    TableEmptyComponent,
    ToastHostComponent,
    IconComponent,
    ConfirmationComponent,
    JaugeComponent
  ],
  imports: [
    BrowserModule,
    HttpClientModule,
    FormsModule,
    ReactiveFormsModule,
    AppRoutingModule
  ],
  providers: [
    // L'ordre compte : a l'aller la requete traverse la liste de haut en
    // bas, au retour elle la remonte. ErrorInterceptor est donc declare en
    // premier pour que AuthInterceptor puisse renouveler un jeton expire
    // avant qu'une erreur ne soit signalee a l'utilisateur.
    {
      provide: HTTP_INTERCEPTORS,
      useClass: ErrorInterceptor,
      multi: true
    },
    // Ajoute le header Authorization et renouvelle le jeton sur un 401.
    {
      provide: HTTP_INTERCEPTORS,
      useClass: AuthInterceptor,
      multi: true
    },
    { provide: LOCALE_ID, useValue: 'fr' }
  ],
  bootstrap: [AppComponent]
})
export class AppModule {}
