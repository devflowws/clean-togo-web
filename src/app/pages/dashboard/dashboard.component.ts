import { Component, ElementRef, OnInit, ViewChild } from '@angular/core';
import { DashboardService, RecentAction } from '../../core/services/dashboard.service';
import { DashboardStats } from '../../models/dashboard-stats.model';
import { ToursService } from '../../core/services/tours.service';
import { Tour } from '../../models/tour.model';

import Chart from 'chart.js/auto';

type ActionItem = {
  title: string;
  desc: string;
  time: string;
  type: 'Planning' | 'Paiement' | 'Reclamation';
  badgeClass: string;
  dotClass: string;
};

@Component({
  selector: 'app-dashboard',
  templateUrl: './dashboard.component.html',
  styleUrls: ['./dashboard.component.scss']
})
export class DashboardComponent implements OnInit {
  loading = true;
  stats: DashboardStats | null = null;

  tours: Tour[] = [];
  actions: ActionItem[] = [];

  /**
   * Le canvas est place sous un *ngIf : il n'existe donc pas encore dans le
   * DOM au moment ou les donnees arrivent. Un setter permet de dessiner des
   * que l'element apparait, plutot que depuis ngAfterViewInit qui s'execute
   * trop tot.
   */
  private zoneChart?: ElementRef<HTMLCanvasElement>;

  @ViewChild('zoneChart')
  set canvasTournees(element: ElementRef<HTMLCanvasElement> | undefined) {
    this.zoneChart = element;
    if (element) this.renderZoneChart();
  }

  private repartitionChart?: ElementRef<HTMLCanvasElement>;

  @ViewChild('repartitionChart')
  set canvasRepartition(element: ElementRef<HTMLCanvasElement> | undefined) {
    this.repartitionChart = element;
    if (element) this.renderRepartition();
  }

  private chart?: Chart;
  private chartRepartition?: Chart;

  constructor(
    private dash: DashboardService,
    private toursSvc: ToursService
  ) {}

  ngOnInit(): void {
    // Stats cards
    this.dash.getStats().subscribe({
      next: s => {
        this.stats = s;
        this.loading = false;
      },
      error: () => { this.loading = false; },   // message affiché par l'ErrorInterceptor
    });

    // Données pour le graphique
    this.toursSvc.list().subscribe({
      next: list => {
        this.tours = list;
        this.renderZoneChart();
        this.renderRepartition();
      },
      error: () => { this.tours = []; },
    });

    // Activité récente réelle (derniers paiements + réclamations).
    // L'ancienne version fabriquait des entrées « Paiement reçu » et
    // « Réclamation ouverte » codées en dur, alors que le service exposait
    // déjà getRecentActions() sans que personne l'appelle.
    this.dash.getRecentActions().subscribe({
      next: list => (this.actions = list.map(a => this.versActionItem(a))),
      error: () => (this.actions = []),
    });
  }

  private versActionItem(a: RecentAction): ActionItem {
    const styles: Record<string, { type: ActionItem['type']; badgeClass: string; dotClass: string }> = {
      payment: {
        type: 'Paiement',
        badgeClass: 'ct-badge--info',
        dotClass: 'dot-primary',
      },
      complaint: {
        type: 'Reclamation',
        badgeClass: 'ct-badge--danger',
        dotClass: 'dot-danger',
      },
    };

    const style = styles[a.type] ?? {
      type: 'Planning' as const,
      badgeClass: 'ct-badge--success',
      dotClass: 'dot-success',
    };

    return { title: a.title, desc: a.desc, time: a.time, ...style };
  }

  private jeton(nom: string): string {
    return getComputedStyle(document.documentElement).getPropertyValue(nom).trim();
  }

  /**
   * Courbe des passages jour par jour, tracee en aire lumineuse.
   *
   * Le halo est obtenu en reglant l'ombre portee du contexte de dessin
   * avant le trace : Chart.js n'expose pas d'option pour cela, un petit
   * greffon suffit.
   */
  private renderZoneChart() {
    if (!this.zoneChart?.nativeElement) return;
    if (!this.tours?.length) return;

    const parJour = this.passagesParJour();
    if (!parJour.labels.length) return;

    if (this.chart) this.chart.destroy();

    const vif    = this.jeton('--ct-primary-500') || '#2b8355';
    const clair  = this.jeton('--ct-accent-400') || '#52b4e6';
    const grille = this.jeton('--ct-border') || '#e2e7e5';
    const texte  = this.jeton('--ct-text-muted') || '#6e7b77';
    const surface = this.jeton('--ct-surface') || '#ffffff';

    const zone = this.zoneChart.nativeElement.getContext('2d');
    let remplissage: CanvasGradient | string = 'rgba(43,131,85,.2)';
    if (zone) {
      const degrade = zone.createLinearGradient(0, 0, 0, 300);
      degrade.addColorStop(0, 'rgba(55, 168, 224, .38)');
      degrade.addColorStop(0.55, 'rgba(43, 131, 85, .18)');
      degrade.addColorStop(1, 'rgba(43, 131, 85, 0)');
      remplissage = degrade;
    }

    // Greffon de halo : allume l'ombre avant le trace de la ligne et des
    // points, puis l'eteint pour ne pas contaminer le reste du canevas.
    const halo = {
      id: 'haloTrace',
      beforeDatasetDraw: (graphique: any) => {
        const ctx = graphique.ctx;
        ctx.save();
        ctx.shadowColor = 'rgba(80, 210, 150, .75)';
        ctx.shadowBlur = 18;
      },
      afterDatasetDraw: (graphique: any) => {
        graphique.ctx.restore();
      },
    };

    this.chart = new Chart(this.zoneChart.nativeElement, {
      type: 'line',
      data: {
        labels: parJour.labels,
        datasets: [{
          label: 'Passages',
          data: parJour.valeurs,
          borderColor: clair,
          borderWidth: 2.5,
          backgroundColor: remplissage,
          fill: true,
          tension: 0.42,
          pointRadius: 5,
          pointHoverRadius: 8,
          pointBackgroundColor: surface,
          pointBorderColor: vif,
          pointBorderWidth: 3,
        }],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        interaction: { intersect: false, mode: 'index' },
        plugins: {
          legend: { display: false },
          tooltip: {
            backgroundColor: 'rgba(10, 20, 17, .92)',
            padding: 12,
            cornerRadius: 10,
            displayColors: false,
            titleFont: { size: 12 },
            bodyFont: { size: 13, weight: 'bold' },
          },
        },
        scales: {
          x: {
            grid: { display: false },
            border: { display: false },
            ticks: { color: texte, font: { size: 11 } },
          },
          y: {
            beginAtZero: true,
            grid: { color: grille },
            border: { display: false },
            ticks: { color: texte, font: { size: 11 }, precision: 0 },
          },
        },
      },
      plugins: [halo],
    });
  }

  /** Agrege les tournees par date de passage, sur les jours renseignes. */
  private passagesParJour(): { labels: string[]; valeurs: number[] } {
    const compte = new Map<string, number>();
    for (const t of this.tours) {
      if (t.dateISO) {
        compte.set(t.dateISO, (compte.get(t.dateISO) ?? 0) + 1);
      }
    }

    const dates = Array.from(compte.keys()).sort((a, b) => a.localeCompare(b));
    return {
      labels: dates.map(d => {
        const [, mois, jour] = d.split('-');
        return `${jour}/${mois}`;
      }),
      valeurs: dates.map(d => compte.get(d) ?? 0),
    };
  }

  /**
   * Anneau de repartition des tournees par quartier.
   * Chaque secteur recoit une couleur distincte de la palette de marque.
   */
  private renderRepartition() {
    if (!this.repartitionChart?.nativeElement) return;
    if (!this.tours?.length) return;

    const compte = new Map<string, number>();
    for (const t of this.tours) {
      // Une tournee peut couvrir plusieurs quartiers : chacun est compte.
      const quartiers = t.secteurs?.length
        ? t.secteurs.map(s => s.nom_secteur)
        : [t.quartier ?? 'Non defini'];

      for (const q of quartiers) {
        compte.set(q, (compte.get(q) ?? 0) + 1);
      }
    }

    if (this.chartRepartition) this.chartRepartition.destroy();

    const palette = ['#2fa66a', '#37a8e0', '#7ee0a8', '#2088c0', '#e0a33c', '#8fd8ff'];
    const labels = Array.from(compte.keys());

    this.chartRepartition = new Chart(this.repartitionChart.nativeElement, {
      type: 'doughnut',
      data: {
        labels,
        datasets: [{
          data: labels.map(l => compte.get(l) ?? 0),
          backgroundColor: labels.map((_, i) => palette[i % palette.length]),
          borderColor: 'transparent',
          borderWidth: 0,
          hoverOffset: 10,
          spacing: 3,
        }],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        cutout: '68%',
        plugins: {
          legend: {
            position: 'bottom',
            labels: {
              color: this.jeton('--ct-text-muted') || '#6e7b77',
              boxWidth: 9,
              boxHeight: 9,
              usePointStyle: true,
              pointStyle: 'circle',
              padding: 14,
              font: { size: 11 },
            },
          },
          tooltip: {
            backgroundColor: 'rgba(10, 20, 17, .92)',
            padding: 12,
            cornerRadius: 10,
          },
        },
      },
      plugins: [{
        id: 'haloAnneau',
        beforeDatasetDraw: (g: any) => {
          g.ctx.save();
          g.ctx.shadowColor = 'rgba(60, 190, 140, .55)';
          g.ctx.shadowBlur = 16;
        },
        afterDatasetDraw: (g: any) => g.ctx.restore(),
      }],
    });
  }

  // ── Indicateurs des jauges ─────────────────────────────────────────

  get tauxCollecte(): number {
    return this.stats?.tauxCollecte ?? 0;
  }

  /** Part des tournees deja affectees a un chauffeur. */
  get tauxAffectation(): number {
    if (!this.tours.length) return 0;
    const affectees = this.tours.filter(t => t.chauffeurId != null).length;
    return Math.round((affectees / this.tours.length) * 100);
  }

  /** Part des tournees cloturees. */
  get tauxCloture(): number {
    if (!this.tours.length) return 0;
    const terminees = this.tours.filter(t => t.statut === 'TERMINEE').length;
    return Math.round((terminees / this.tours.length) * 100);
  }
}