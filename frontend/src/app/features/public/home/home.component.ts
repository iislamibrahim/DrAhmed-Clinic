import { Component, signal, effect, untracked } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { DomSanitizer, SafeResourceUrl } from '@angular/platform-browser';
import { ApiService } from '../../../core/services/api.service';
import { I18nService } from '../../../core/services/i18n.service';
import { CLINIC_CONFIG } from '../../../core/config/clinic.config';
import { ServiceList, Review, Faq } from '../../../core/models/models';
import { DeveloperCtaModalComponent } from '../../../shared/developer-cta-modal/developer-cta-modal.component';

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [CommonModule, RouterLink, DeveloperCtaModalComponent],
  template: `
    <!-- ═══════════════════════ HERO ═══════════════════════════════════ -->
    <section class="hero">
      <div class="hero-bg-shapes">
        <div class="shape shape-1"></div>
        <div class="shape shape-2"></div>
        <div class="shape shape-3"></div>
      </div>

      <div class="container hero-grid">
        <!-- Left column -->
        <div class="hero-content">
          <div class="hero-badge fade-up">
            <span class="pulse-dot"></span>
            <span>{{ i18n.pick(config.doctor.heroBadge) }}</span>
          </div>

          <h1 class="hero-title fade-up delay-1">
            {{ i18n.pick(config.doctor.heroTitleLine1) }} <br/>
            <em>{{ i18n.pick(config.doctor.heroTitleAccent) }}</em>
          </h1>

          <p class="hero-desc fade-up delay-2">
            {{ i18n.pick(config.doctor.heroDescription) }}
          </p>

          <div class="hero-cta fade-up delay-3">
            <a routerLink="/book" class="btn btn-primary btn-lg">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>
              <span>{{ i18n.t().heroBookBtn }}</span>
            </a>

            @if (clinicWhatsappHref()) {
              <a [href]="clinicWhatsappHref()" target="_blank" rel="noopener noreferrer" class="btn btn-ghost btn-lg">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347"/></svg>
                <span>{{ i18n.t().heroWhatsappBtn }}</span>
              </a>
            } @else {
              <button type="button" class="btn btn-ghost btn-lg" (click)="triggerDemoContactNotice()">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347"/></svg>
                <span>{{ i18n.t().heroWhatsappBtn }}</span>
              </button>
            }
          </div>

          @if (demoToast()) {
            <div class="hero-demo-toast fade-in" role="status">
              <span>ℹ️</span>
              <span>{{ i18n.t().demoContactNotice }}</span>
            </div>
          }

          <!-- Trust row -->
          <div class="trust-row fade-up delay-4">
            <div class="trust-item">
              <span class="trust-num">{{ config.doctor.yearsOfExperience }}+</span>
              <span class="trust-label">{{ i18n.t().heroYearsLabel }}</span>
            </div>
            <div class="trust-sep"></div>
            <div class="trust-item">
              <span class="trust-num">5,000+</span>
              <span class="trust-label">{{ i18n.t().heroPatientsLabel }}</span>
            </div>
            <div class="trust-sep"></div>
            <div class="trust-item">
              <span class="trust-num">{{ config.doctor.rating }}★</span>
              <span class="trust-label">{{ i18n.t().heroRatingLabel }}</span>
            </div>
          </div>
        </div>

        <!-- Right column — Doctor card -->
        <div class="hero-visual fade-up delay-2">
          <div class="doctor-card">
            <div class="dc-header">
              <img
                class="dc-avatar-img"
                [src]="config.doctor.photoUrl"
                [alt]="i18n.pick(config.doctor.fullName)"
                width="76"
                height="76"
              />
              <div class="dc-info">
                <h3>{{ i18n.pick(config.doctor.fullName) }}</h3>
                <span>{{ i18n.pick(config.doctor.shortCredentials) }}</span>
                <div class="stars-row">
                  <span class="stars">★★★★★</span>
                  <span class="rating-num">{{ config.doctor.rating }}</span>
                </div>
              </div>
              <div class="avail-chip">
                <span class="avail-dot"></span> {{ i18n.t().heroAvailable }}
              </div>
            </div>
            <div class="dc-divider"></div>
            <div class="dc-specialities">
              @for (sp of config.doctor.cardSpecialties; track sp.en) {
                <span>{{ i18n.pick(sp) }}</span>
              }
            </div>
            <div class="dc-footer">
              <div class="dc-stat">
                <strong>{{ config.doctor.daysPerWeek }}</strong>
                <span>{{ i18n.t().heroDaysPerWeek }}</span>
              </div>
              <div class="dc-stat">
                <strong>{{ i18n.pick(config.doctor.avgWaitTime) }}</strong>
                <span>{{ i18n.t().heroAvgWait }}</span>
              </div>
              <div class="dc-stat">
                <strong>{{ i18n.t().heroOnline }}</strong>
                <span>{{ i18n.t().heroAvailableTag }}</span>
              </div>
            </div>
            <!-- Floating review -->
            <div class="floating-review">
              <div class="fr-stars">★★★★★</div>
              <p>{{ i18n.t().heroFloatingQuote }}</p>
              <span>{{ i18n.t().heroFloatingAuthor }}</span>
            </div>
          </div>

          <div class="hero-deco-ring"></div>
        </div>
      </div>
    </section>

    <!-- ══════════════════ TRUSTED BY BAND ════════════════════════════ -->
    <div class="trust-band">
      <div class="container trust-band-inner">
        @for (item of config.doctor.trustStrip; track item.en; let last = $last) {
          <span>{{ i18n.pick(item) }}</span>
          @if (!last) { <span class="sep">·</span> }
        }
      </div>
    </div>

    <!-- ════════════════════ SERVICES ════════════════════════════════ -->
    <section id="services" class="section">
      <div class="container">
        <div class="section-intro">
          <div>
            <div class="eyebrow">{{ i18n.t().servicesEyebrow }}</div>
            <h2 class="section-title">{{ i18n.t().servicesTitleLine1 }}<br/>{{ i18n.t().servicesTitleLine2 }}</h2>
          </div>
          <p class="section-sub">{{ i18n.t().servicesSub }}</p>
        </div>

        @if(loadingServices()){
          <div class="services-grid">
            @for(_ of [1,2,3,4,5]; track $index){
              <div class="skeleton" style="height:240px"></div>
            }
          </div>
        } @else {
          <div class="services-grid">
            @for(svc of services(); track svc.serviceId; let i = $index){
              <a [routerLink]="['/services', svc.slug]" class="service-card" [class.featured]="i === 0">
                <div class="sc-icon-wrap">
                  <span class="sc-icon">{{ svcIcon(svc.slug, svc.categoryName) }}</span>
                </div>
                <div class="sc-body">
                  <h3>{{ svc.name }}</h3>
                  <p>{{ svc.description }}</p>
                </div>
                <div class="sc-footer">
                  <div class="sc-meta">
                    <span class="sc-dur">
                      <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>
                      {{ svc.durationMinutes }} {{ i18n.t().minUnit }}
                    </span>
                    <span class="sc-price">{{ i18n.pick(config.doctor.currency) }} {{ svc.basePrice }}</span>
                  </div>
                  <span class="sc-arrow rtl-flip">→</span>
                </div>
              </a>
            }
          </div>
        }

        <div class="text-center" style="margin-top:3rem">
          <a routerLink="/book" class="btn btn-primary">
            <span>{{ i18n.t().servicesBookCta }}</span>
            <span class="rtl-flip">→</span>
          </a>
        </div>
      </div>
    </section>

    <!-- ════════════════════ ABOUT ══════════════════════════════════ -->
    <section id="about" class="section about-section">
      <div class="container about-grid">

        <div class="about-left">
          <div class="about-photo-card">
            <div class="photo-frame-img-wrap">
              <img
                [src]="config.doctor.photoUrl"
                [alt]="i18n.pick(config.doctor.fullName)"
                loading="lazy"
                width="540"
                height="420"
                class="doctor-portrait-photo"
              />
            </div>
            <div class="credentials-list">
              @for (q of config.doctor.qualifications; track q.title.en) {
                <div class="cred-item">
                  <span class="cred-icon">🎓</span>
                  <div>
                    <strong>{{ i18n.pick(q.title) }}</strong>
                    <span>{{ i18n.pick(q.institution) }} @if (q.year) { · {{ q.year }} }</span>
                  </div>
                </div>
              }
              @if (config.doctor.certifications.length) {
                <div class="cred-item">
                  <span class="cred-icon">✅</span>
                  <div>
                    <strong>{{ i18n.pick(config.doctor.certifications[0].name) }}</strong>
                    <span>{{ i18n.pick(config.doctor.certifications[0].issuedBy) }}</span>
                  </div>
                </div>
              }
            </div>
          </div>
        </div>

        <div class="about-right">
          <div class="eyebrow">{{ i18n.t().aboutEyebrow }}</div>
          <h2 class="section-title">{{ i18n.pick(config.doctor.fullName) }}</h2>
          <p class="about-lead">{{ i18n.pick(config.doctor.leadBio) }}</p>
          <p class="about-body">{{ i18n.pick(config.doctor.bio) }}</p>

          <div class="expertise-grid">
            @for(area of config.doctor.expertiseAreas; track area.label.en){
              <div class="expertise-item">
                <span class="ex-icon">{{ area.icon }}</span>
                <span>{{ i18n.pick(area.label) }}</span>
              </div>
            }
          </div>

          <div class="about-actions">
            <a [routerLink]="['/doctors', config.doctor.slug]" class="btn btn-primary">{{ i18n.t().aboutViewProfile }}</a>
            <a routerLink="/book" class="btn btn-outline">{{ i18n.t().aboutBookVisit }}</a>
          </div>
        </div>
      </div>
    </section>

    <!-- ════════════════════ STATS ════════════════════════════════════ -->
    <div class="stats-section">
      <div class="container stats-grid">
        @for (st of config.stats; track st.label.en) {
          <div class="stat-block">
            <strong>{{ i18n.pick(st.value) }}</strong>
            <span>{{ i18n.pick(st.label) }}</span>
          </div>
        }
      </div>
    </div>

    <!-- ════════════════════ REVIEWS ══════════════════════════════════ -->
    <section class="section reviews-section">
      <div class="container">
        <div class="section-intro">
          <div>
            <div class="eyebrow">{{ i18n.t().reviewsEyebrow }}</div>
            <h2 class="section-title">{{ i18n.t().reviewsTitle }}</h2>
          </div>
        </div>

        @if(loadingReviews()){
          <div class="reviews-grid">
            @for(_ of [1,2,3]; track $index){ <div class="skeleton" style="height:220px"></div> }
          </div>
        } @else {
          <div class="reviews-grid">
            @for(r of reviews(); track r.reviewId){
              <div class="review-card">
                <div class="rc-header">
                  <div class="rc-avatar">{{ r.patientName?.charAt(0) ?? 'P' }}</div>
                  <div>
                    <strong class="rc-name">{{ r.patientName }}</strong>
                    <span class="rc-title">{{ i18n.t().reviewsVerifiedDemo }}</span>
                  </div>
                  <div class="rc-stars">★★★★★</div>
                </div>
                <blockquote class="rc-quote">"{{ r.comment }}"</blockquote>
              </div>
            }
          </div>
        }

        <div class="rating-bar">
          <div class="rb-score">{{ config.doctor.rating }}</div>
          <div class="rb-info">
            <div class="rb-stars">★★★★★</div>
            <p>{{ i18n.pick(config.doctor.reviewCountLabel) }}</p>
          </div>
        </div>
      </div>
    </section>

    <!-- ════════════════════ FAQ ══════════════════════════════════════ -->
    <section class="section faq-section">
      <div class="container faq-container">
        <div class="faq-intro">
          <div class="eyebrow">{{ i18n.t().faqEyebrow }}</div>
          <h2 class="section-title">{{ i18n.t().faqTitle }}</h2>
          <p class="section-sub">{{ i18n.t().faqSub }}</p>
        </div>
        <div class="faq-list">
          @for(faq of faqs(); track faq.id; let i = $index){
            <div class="faq-item" [class.open]="openFaq() === i">
              <button type="button" class="faq-trigger" (click)="toggleFaq(i)" [attr.aria-expanded]="openFaq() === i">
                <span>{{ faq.question }}</span>
                <svg class="faq-chevron" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><polyline points="6 9 12 15 18 9"/></svg>
              </button>
              <div class="faq-answer">
                <p>{{ faq.answer }}</p>
              </div>
            </div>
          }
        </div>
      </div>
    </section>

    <!-- ════════════════════ CONTACT ══════════════════════════════════ -->
    <section id="contact" class="section contact-section">
      <div class="container contact-grid">
        <div class="contact-info">
          <div class="eyebrow">{{ i18n.t().contactEyebrow }}</div>
          <h2 class="section-title">{{ i18n.t().contactTitle }}</h2>
          <p class="section-sub" style="margin-bottom:2rem">{{ i18n.t().contactSub }}</p>

          <div class="clinic-preview-banner">
            <img
              [src]="config.doctor.clinicPhotoUrl"
              [alt]="i18n.pick(config.clinic.name)"
              loading="lazy"
              width="600"
              height="240"
            />
          </div>

          <div class="contact-items">
            <div class="contact-item">
              <div class="ci-icon">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/></svg>
              </div>
              <div>
                <strong>{{ i18n.t().contactAddress }}</strong>
                <span>{{ i18n.pick(config.clinic.address) }}</span>
              </div>
            </div>
            <div class="contact-item">
              <div class="ci-icon">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M22 16.92v3a2 2 0 01-2.18 2 19.79 19.79 0 01-8.63-3.07A19.5 19.5 0 013.07 8.81a19.79 19.79 0 01-3.07-8.67A2 2 0 012 0h3a2 2 0 012 1.72 12.84 12.84 0 00.7 2.81 2 2 0 01-.45 2.11L6.09 7.91a16 16 0 006 6l1.27-1.27a2 2 0 012.11-.45 12.84 12.84 0 002.81.7A2 2 0 0122 14h0z"/></svg>
              </div>
              <div>
                <strong>{{ i18n.t().contactPhone }}</strong>
                <span dir="ltr">{{ config.clinic.phoneDisplay }}</span>
              </div>
            </div>
            <div class="contact-item">
              <div class="ci-icon">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>
              </div>
              <div>
                <strong>{{ i18n.t().contactHours }}</strong>
                <span>{{ i18n.pick(config.clinic.openingHours) }}</span>
              </div>
            </div>
            <div class="contact-item">
              <div class="ci-icon">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/><polyline points="22,6 12,13 2,6"/></svg>
              </div>
              <div>
                <strong>{{ i18n.t().contactEmail }}</strong>
                <span dir="ltr">{{ config.clinic.email }}</span>
              </div>
            </div>
          </div>

          <div class="contact-ctas">
            <a routerLink="/book" class="btn btn-primary">{{ i18n.t().contactBookOnline }}</a>
            <a [href]="config.clinic.googleMapsUrl" target="_blank" rel="noopener noreferrer" class="btn btn-outline">{{ i18n.t().contactDirections }}</a>
          </div>
        </div>

        <div class="map-container">
          <iframe
            [src]="mapUrl"
            width="100%" height="100%" style="border:0" loading="lazy" [title]="i18n.pick(config.clinic.name)">
          </iframe>
        </div>
      </div>
    </section>

    <!-- ════════════════════ FOOTER ═══════════════════════════════════ -->
    <footer class="footer">
      <div class="container footer-grid">
        <div class="footer-brand">
          <div class="brand-mark" style="width:38px;height:38px;border-radius:9px">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="2" stroke-linecap="round"><path d="M22 12h-4l-3 9L9 3l-3 9H2"/></svg>
          </div>
          <div>
            <strong>{{ i18n.pick(config.clinic.name) }}</strong>
            <p>{{ i18n.pick(config.clinic.tagline) }}</p>

            <!-- Subtle Developer Marketing CTA -->
            <div class="dev-cta-wrap">
              <button type="button" class="dev-cta-btn" (click)="devModal.show()">
                <span>✨ {{ i18n.t().getWebsiteCta }}</span>
                <span class="rtl-flip">→</span>
              </button>
            </div>
          </div>
        </div>

        <div class="footer-links">
          <div class="fl-col">
            <h4>{{ i18n.t().footerPatients }}</h4>
            <a routerLink="/book">{{ i18n.t().navBookNow }}</a>
            <a href="#contact" (click)="scrollToId($event, 'contact')">{{ i18n.t().footerFindUs }}</a>
          </div>
          <div class="fl-col">
            <h4>{{ i18n.t().footerInfo }}</h4>
            <a [routerLink]="['/doctors', config.doctor.slug]">{{ i18n.t().footerDoctorProfile }}</a>
            <a href="#services" (click)="scrollToId($event, 'services')">{{ i18n.t().footerOurServices }}</a>
            <a href="#about" (click)="scrollToId($event, 'about')">{{ i18n.t().footerAbout }}</a>
          </div>
          <div class="fl-col">
            <h4>{{ i18n.t().footerStaff }}</h4>
            <a routerLink="/dashboard/login">{{ i18n.t().footerLogin }}</a>
            <a routerLink="/dashboard">{{ i18n.t().footerDashboard }}</a>
          </div>
        </div>
      </div>

      <div class="footer-bottom">
        <div class="container">
          <span>© {{ year }} {{ i18n.pick(config.clinic.name) }} · {{ i18n.t().footerRights }}</span>
          <span class="dev-credit">
            {{ i18n.t().footerDesignedBy }}
            <button type="button" class="dev-credit-link" (click)="devModal.show()">{{ i18n.pick(config.developer.name) }}</button>
          </span>
        </div>
      </div>
    </footer>

    <!-- Floating Demo / Clinic WhatsApp Action -->
    @if (clinicWhatsappHref()) {
      <a [href]="clinicWhatsappHref()" target="_blank" rel="noopener noreferrer" class="whatsapp-float">
        <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347"/></svg>
        <span>{{ i18n.t().heroWhatsappBtn }}</span>
      </a>
    } @else {
      <button type="button" class="whatsapp-float" (click)="devModal.show()">
        <span>✨ {{ i18n.t().getWebsiteCta }}</span>
      </button>
    }

    <app-developer-cta-modal #devModal />
  `,
  styleUrl: './home.component.css'
})
export class HomeComponent {
  readonly config = CLINIC_CONFIG;
  services        = signal<ServiceList[]>([]);
  reviews         = signal<Review[]>([]);
  faqs            = signal<Faq[]>([]);
  loadingServices = signal(true);
  loadingReviews  = signal(true);
  openFaq         = signal<number | null>(null);
  demoToast       = signal(false);
  year            = new Date().getFullYear();

  readonly mapUrl: SafeResourceUrl;

  constructor(
    private api: ApiService,
    public i18n: I18nService,
    private sanitizer: DomSanitizer
  ) {
    this.mapUrl = this.sanitizer.bypassSecurityTrustResourceUrl(CLINIC_CONFIG.clinic.mapEmbedUrl);
    // Re-fetch translated content cleanly whenever language changes
    effect(() => {
      this.i18n.lang();
      untracked(() => this.loadPublicContent());
    });
  }

  private loadPublicContent() {
    this.api.getServices().subscribe({
      next: d => { this.services.set(d); this.loadingServices.set(false); },
      error: () => this.loadingServices.set(false)
    });
    this.api.getFeaturedReviews().subscribe({
      next: d => { this.reviews.set(d); this.loadingReviews.set(false); },
      error: () => this.loadingReviews.set(false)
    });
    this.api.getFaqs().subscribe({
      next: d => this.faqs.set(d)
    });
  }

  clinicWhatsappHref(): string {
    const clean = this.config.clinic.whatsappNumber?.replace(/[^\d]/g, '') ?? '';
    return clean ? `https://wa.me/${clean}` : '';
  }

  triggerDemoContactNotice() {
    this.demoToast.set(true);
    setTimeout(() => this.demoToast.set(false), 5000);
  }

  svcIcon(slug: string, cat?: string): string {
    const bySlug = CLINIC_CONFIG.services.find(s => s.slug === slug)?.icon;
    if (bySlug) return bySlug;
    const map: Record<string, string> = { 'General Medicine': '🩺', 'Chronic Disease': '💊' };
    return map[cat ?? ''] ?? '🏥';
  }

  toggleFaq(i: number) { this.openFaq.update(c => c === i ? null : i); }

  scrollToId(event: Event, id: string) {
    event.preventDefault();
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
  }
}
