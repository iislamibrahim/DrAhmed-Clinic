import { Component, effect, signal, untracked } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { CommonModule } from '@angular/common';
import { ApiService } from '../../../core/services/api.service';
import { I18nService } from '../../../core/services/i18n.service';
import { CLINIC_CONFIG } from '../../../core/config/clinic.config';
import { ServiceDetail } from '../../../core/models/models';

@Component({
  selector: 'app-service-detail',
  standalone: true,
  imports: [CommonModule, RouterLink],
  template: `
    @if(loading()){
      <div class="loading-center">
        <div class="spinner"></div>
      </div>
    } @else if(service()){
      <!-- Hero -->
      <section class="svc-hero">
        <div class="container">
          <a routerLink="/" class="back-link">
            <span class="rtl-flip">←</span> {{ i18n.t().backToHome }}
          </a>
          <div class="svc-tag">{{ service()!.categoryName }}</div>
          <h1>{{ service()!.name }}</h1>
          <p>{{ service()!.description }}</p>
          <div class="svc-meta-hero">
            <span>⏱ {{ service()!.durationMinutes }} {{ i18n.t().minUnit }}</span>
            <span>💰 {{ i18n.pick(config.doctor.currency) }} {{ service()!.basePrice }}</span>
          </div>
          <a routerLink="/book" class="btn btn-secondary btn-lg" style="margin-top:2rem">{{ i18n.t().bookThisService }}</a>
        </div>
      </section>

      <section class="section">
        <div class="container svc-detail-grid">
          @if(service()!.benefits.length){
            <div class="detail-card">
              <h2>{{ i18n.t().whatsIncluded }}</h2>
              <ul class="benefit-list">
                @for(b of service()!.benefits; track b){
                  <li>
                    <span class="benefit-icon">✓</span>
                    <span>{{ b }}</span>
                  </li>
                }
              </ul>
            </div>
          }

          @if(service()!.preparationInstructions.length){
            <div class="detail-card">
              <h2>{{ i18n.t().howToPrepare }}</h2>
              <ol class="prep-list">
                @for(p of service()!.preparationInstructions; track p){
                  <li>{{ p }}</li>
                }
              </ol>
            </div>
          }

          @if(service()!.faqs.length){
            <div class="detail-card" style="grid-column:1/-1">
              <h2>{{ i18n.t().serviceFaqs }}</h2>
              @for(faq of service()!.faqs; track faq.question){
                <div class="svc-faq">
                  <strong>{{ faq.question }}</strong>
                  <p>{{ faq.answer }}</p>
                </div>
              }
            </div>
          }
        </div>

        <div class="container">
          <div class="cta-band">
            <div>
              <h3>{{ i18n.t().readyToBookPrefix }} {{ service()!.name }}?</h3>
              <p>{{ i18n.t().readyToBookSub }}</p>
            </div>
            <div style="display:flex;gap:0.75rem;flex-wrap:wrap">
              <a routerLink="/book" class="btn btn-secondary">{{ i18n.t().bookNow }}</a>
            </div>
          </div>
        </div>
      </section>
    } @else {
      <div class="loading-center" style="flex-direction:column;gap:1rem">
        <p>{{ i18n.t().serviceNotFound }}</p>
        <a routerLink="/" class="btn btn-primary">{{ i18n.t().backToHome }}</a>
      </div>
    }
  `,
  styles: [`
    .loading-center { min-height: 80vh; display: flex; align-items: center; justify-content: center; }
    .spinner { width: 44px; height: 44px; border: 4px solid var(--gray-200); border-top-color: var(--teal); border-radius: 50%; animation: spin 0.8s linear infinite; }
    @keyframes spin { to { transform: rotate(360deg); } }
    .svc-hero { background: var(--hero-gradient); padding: 7.5rem 0 4rem; color: #fff; }
    .back-link { display: inline-flex; align-items: center; gap: 0.4rem; color: rgba(255,255,255,0.75); font-size: var(--text-sm); margin-bottom: 1.5rem; transition: var(--t-fast); }
    .back-link:hover { color: #fff; }
    .svc-tag { display: inline-block; background: rgba(255,255,255,0.16); color: #fff; padding: 0.3rem 1rem; border-radius: 100px; font-size: var(--text-xs); font-weight: 600; margin-bottom: 0.75rem; margin-inline-start: 0.75rem; }
    .svc-hero h1 { font-size: clamp(2rem, 4vw, 2.9rem); margin-bottom: 1rem; color: #fff; }
    .svc-hero p { color: rgba(255,255,255,0.82); max-width: 600px; line-height: 1.75; margin-bottom: 1.25rem; }
    .svc-meta-hero { display: flex; gap: 0.85rem; flex-wrap: wrap; }
    .svc-meta-hero span { background: rgba(255,255,255,0.12); color: #fff; padding: 0.38rem 0.9rem; border-radius: 100px; font-size: var(--text-sm); }
    .svc-detail-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 1.5rem; margin-bottom: 3rem; }
    .detail-card { background: var(--white); border-radius: var(--r-lg); padding: 2rem; box-shadow: var(--s-xs); border: 1px solid var(--divider); }
    .detail-card h2 { font-size: var(--text-2xl); margin-bottom: 1.25rem; }
    .benefit-list { display: flex; flex-direction: column; gap: 0.85rem; }
    .benefit-list li { display: flex; align-items: flex-start; gap: 0.75rem; font-size: var(--text-base); color: var(--ink-soft); }
    .benefit-icon { width: 24px; height: 24px; border-radius: 50%; background: var(--teal); color: #fff; display: flex; align-items: center; justify-content: center; font-size: 0.75rem; flex-shrink: 0; margin-top: 2px; }
    .prep-list { padding-inline-start: 1.25rem; list-style: decimal; display: flex; flex-direction: column; gap: 0.75rem; color: var(--ink-soft); }
    .prep-list li { font-size: var(--text-base); line-height: 1.65; }
    .svc-faq { border-inline-start: 3px solid var(--teal); padding: 1rem 1.25rem; margin-bottom: 1rem; background: var(--stone); border-radius: var(--r-md); }
    .svc-faq strong { display: block; margin-bottom: 0.35rem; font-size: var(--text-base); color: var(--ink); }
    .svc-faq p { font-size: var(--text-sm); color: var(--ink-muted); }
    .cta-band { background: var(--hero-gradient); border-radius: var(--r-xl); padding: 2.5rem 2.75rem; display: flex; align-items: center; justify-content: space-between; gap: 1.5rem; flex-wrap: wrap; color: #fff; }
    .cta-band h3 { font-size: var(--text-2xl); margin-bottom: 0.3rem; color: #fff; }
    .cta-band p { color: rgba(255,255,255,0.78); font-size: var(--text-sm); }
    @media (max-width: 768px) { .svc-detail-grid { grid-template-columns: 1fr; } .cta-band { padding: 1.75rem; } }
  `]
})
export class ServiceDetailComponent {
  readonly config = CLINIC_CONFIG;
  service = signal<ServiceDetail | null>(null);
  loading = signal(true);

  constructor(
    private route: ActivatedRoute,
    private api: ApiService,
    public i18n: I18nService
  ) {
    effect(() => {
      this.i18n.lang();
      untracked(() => {
        const slug = this.route.snapshot.paramMap.get('slug') ?? CLINIC_CONFIG.services[0].slug;
        this.api.getService(slug).subscribe({
          next: d => {
            this.service.set(d);
            this.loading.set(false);
            this.i18n.updatePageTitle({ en: d.name, ar: d.name });
          },
          error: () => this.loading.set(false)
        });
      });
    });
  }
}
