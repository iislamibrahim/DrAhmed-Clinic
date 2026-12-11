import { Component, effect, signal, untracked } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { CommonModule } from '@angular/common';
import { ApiService } from '../../../core/services/api.service';
import { I18nService } from '../../../core/services/i18n.service';
import { CLINIC_CONFIG } from '../../../core/config/clinic.config';
import { DoctorDetail } from '../../../core/models/models';

@Component({
  selector: 'app-doctor-profile',
  standalone: true,
  imports: [CommonModule, RouterLink],
  template: `
    @if(loading()){
      <div class="loading-center">
        <div class="spinner"></div>
      </div>
    } @else if(doctor()){
      <!-- Hero -->
      <section class="doctor-hero">
        <div class="container doctor-hero-inner">
          <img
            class="doctor-avatar-photo"
            [src]="config.doctor.photoUrl"
            [alt]="doctor()!.fullName"
            width="200"
            height="220"
          />
          <div class="doctor-hero-info">
            <a routerLink="/" class="back-hero-link">
              <span class="rtl-flip">←</span> {{ i18n.t().backToHome }}
            </a>
            <div class="tag">{{ doctor()!.specialization }}</div>
            <h1>{{ doctor()!.fullName }}</h1>
            <p>{{ doctor()!.bio }}</p>
            <div class="doctor-meta">
              @if(doctor()!.yearsOfExperience){
                <span>🏆 {{ doctor()!.yearsOfExperience }}{{ i18n.t().yearsExperienceSuffix }}</span>
              }
              @if(doctor()!.defaultConsultationFee){
                <span>💰 {{ i18n.pick(config.doctor.currency) }} {{ doctor()!.defaultConsultationFee }} {{ i18n.t().perVisit }}</span>
              }
              @for(lang of doctor()!.languages; track lang){
                <span>🌐 {{ lang }}</span>
              }
            </div>
            <div class="hero-actions">
              <a routerLink="/book" class="btn btn-secondary btn-lg">{{ i18n.t().heroBookBtn }}</a>
              <span class="demo-pill">{{ i18n.t().demoTag }}</span>
            </div>
          </div>
        </div>
      </section>

      <section class="section">
        <div class="container doctor-grid">
          <!-- Left column -->
          <div class="doctor-sidebar">
            <div class="info-card">
              <h3>{{ i18n.t().expertiseTitle }}</h3>
              <div class="expertise-chips">
                @for(area of doctor()!.expertiseAreas; track area){
                  <span class="chip">{{ area }}</span>
                }
              </div>
            </div>

            <div class="info-card">
              <h3>{{ i18n.t().educationTitle }}</h3>
              @for(q of doctor()!.qualifications; track q.title){
                <div class="timeline-item">
                  <div class="tl-dot"></div>
                  <div>
                    <strong>{{ q.title }}</strong>
                    <span>{{ q.institution }}</span>
                    @if(q.yearObtained){ <span class="year">{{ q.yearObtained }}</span> }
                  </div>
                </div>
              }
            </div>

            <div class="info-card">
              <h3>{{ i18n.t().certificationsTitle }}</h3>
              @for(c of doctor()!.certifications; track c.name){
                <div class="cert-item">
                  <span class="cert-icon">✅</span>
                  <div>
                    <strong>{{ c.name }}</strong>
                    <span>{{ c.issuedBy }} @if(c.yearIssued){ · {{ c.yearIssued }} }</span>
                  </div>
                </div>
              }
            </div>
          </div>

          <!-- Right column — Clinic locations -->
          <div>
            <h2 style="margin-bottom:1.5rem">{{ i18n.t().locationsTitle }}</h2>
            @for(cl of doctor()!.clinics; track cl.clinicId){
              <div class="clinic-card card">
                @if(cl.isPrimary){ <span class="primary-badge">{{ i18n.t().primaryBadge }}</span> }
                <h3>{{ cl.clinicName }}</h3>
                <p>{{ cl.address }}</p>
                @if(cl.fee){
                  <div class="fee">{{ i18n.pick(config.doctor.currency) }} {{ cl.fee }} {{ i18n.t().perVisit }}</div>
                }
                <a routerLink="/book" class="btn btn-primary" style="margin-top:1.1rem">{{ i18n.t().bookHere }}</a>
              </div>
            }
          </div>
        </div>
      </section>
    } @else {
      <div class="loading-center" style="flex-direction:column;gap:1rem">
        <p>{{ i18n.t().doctorNotFound }}</p>
        <a routerLink="/" class="btn btn-primary">{{ i18n.t().backToHome }}</a>
      </div>
    }
  `,
  styles: [`
    .loading-center { min-height: 80vh; display: flex; align-items: center; justify-content: center; }
    .spinner { width: 44px; height: 44px; border: 4px solid var(--gray-200); border-top-color: var(--teal); border-radius: 50%; animation: spin 0.8s linear infinite; }
    @keyframes spin { to { transform: rotate(360deg); } }
    .doctor-hero { background: var(--hero-gradient); padding: 7.5rem 0 4rem; color: #fff; }
    .doctor-hero-inner { display: flex; gap: 3rem; align-items: center; }
    .doctor-avatar-photo {
      width: 190px; height: 220px; border-radius: 24px;
      object-fit: cover; object-position: top center;
      border: 3px solid rgba(255,255,255,0.28);
      box-shadow: var(--s-lg); flex-shrink: 0;
    }
    .back-hero-link { display: inline-flex; align-items: center; gap: 0.4rem; color: rgba(255,255,255,0.72); font-size: var(--text-sm); margin-bottom: 1rem; }
    .back-hero-link:hover { color: #fff; }
    .doctor-hero-info .tag { display: inline-block; background: rgba(255,255,255,0.14); color: rgba(255,255,255,0.95); padding: 0.32rem 1rem; border-radius: 100px; font-size: var(--text-xs); font-weight: 600; margin-bottom: 0.75rem; margin-inline-start: 0.75rem; }
    .doctor-hero-info h1 { font-size: clamp(2rem, 4vw, 2.9rem); margin-bottom: 0.9rem; color: #fff; }
    .doctor-hero-info p { color: rgba(255,255,255,0.82); max-width: 560px; line-height: 1.75; margin-bottom: 1.4rem; }
    .doctor-meta { display: flex; flex-wrap: wrap; gap: 0.75rem; }
    .doctor-meta span { font-size: var(--text-sm); background: rgba(255,255,255,0.12); color: #fff; padding: 0.38rem 0.9rem; border-radius: 100px; }
    .hero-actions { display: flex; gap: 0.85rem; flex-wrap: wrap; align-items: center; margin-top: 1.5rem; }
    .doctor-grid { display: grid; grid-template-columns: 350px 1fr; gap: 2.5rem; }
    .doctor-sidebar { display: flex; flex-direction: column; gap: 1.4rem; }
    .info-card { background: var(--white); border-radius: var(--r-lg); padding: 1.65rem; box-shadow: var(--s-xs); border: 1px solid var(--divider); }
    .info-card h3 { font-size: var(--text-md); margin-bottom: 1rem; padding-bottom: 0.65rem; border-bottom: 1px solid var(--divider); font-family: var(--font-body); }
    .expertise-chips { display: flex; flex-wrap: wrap; gap: 0.5rem; }
    .chip { background: var(--teal-light); color: var(--teal); padding: 0.35rem 0.85rem; border-radius: 100px; font-size: var(--text-xs); font-weight: 600; }
    .timeline-item { display: flex; gap: 0.75rem; align-items: flex-start; margin-bottom: 1rem; }
    .tl-dot { width: 10px; height: 10px; border-radius: 50%; background: var(--teal); margin-top: 6px; flex-shrink: 0; }
    .timeline-item strong { display: block; font-size: var(--text-sm); color: var(--ink); }
    .timeline-item span { display: block; font-size: var(--text-xs); color: var(--ink-muted); }
    .year { display: inline-block !important; margin-top: 0.2rem; background: var(--stone); padding: 0.12rem 0.5rem; border-radius: 4px; }
    .cert-item { display: flex; gap: 0.75rem; align-items: flex-start; margin-bottom: 0.85rem; }
    .cert-icon { font-size: 1rem; margin-top: 2px; }
    .cert-item strong { display: block; font-size: var(--text-sm); color: var(--ink); }
    .cert-item span { font-size: var(--text-xs); color: var(--ink-muted); }
    .clinic-card { padding: 2rem; margin-bottom: 1.25rem; position: relative; }
    .primary-badge { position: absolute; top: 1rem; inset-inline-end: 1rem; background: var(--gold); color: #fff; font-size: var(--text-xs); font-weight: 600; padding: 0.24rem 0.7rem; border-radius: 100px; }
    .clinic-card h3 { font-size: var(--text-xl); margin-bottom: 0.4rem; }
    .clinic-card p { color: var(--ink-muted); font-size: var(--text-sm); margin-bottom: 0.5rem; }
    .fee { font-weight: 700; color: var(--teal); font-size: var(--text-md); }
    @media (max-width: 900px) {
      .doctor-hero-inner { flex-direction: column; text-align: center; gap: 1.75rem; }
      .doctor-meta, .hero-actions { justify-content: center; }
      .doctor-grid { grid-template-columns: 1fr; }
    }
  `]
})
export class DoctorProfileComponent {
  readonly config = CLINIC_CONFIG;
  doctor  = signal<DoctorDetail | null>(null);
  loading = signal(true);

  constructor(
    private route: ActivatedRoute,
    private api: ApiService,
    public i18n: I18nService
  ) {
    effect(() => {
      this.i18n.lang();
      untracked(() => {
        const slug = this.route.snapshot.paramMap.get('slug') ?? CLINIC_CONFIG.doctor.slug;
        this.api.getDoctor(slug).subscribe({
          next: d => {
            this.doctor.set(d);
            this.loading.set(false);
            this.i18n.updatePageTitle({ en: d.fullName, ar: d.fullName });
          },
          error: () => this.loading.set(false)
        });
      });
    });
  }
}
