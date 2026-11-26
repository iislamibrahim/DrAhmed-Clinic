import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { ApiService } from '../../../core/services/api.service';
import { ServiceList, Review, Faq } from '../../../core/models/models';

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [CommonModule, RouterLink],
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
            Accepting New Patients · Giza, Egypt
          </div>
          <h1 class="hero-title fade-up delay-1">
            Expert Care<br/>
            <em>You Can Trust</em>
          </h1>
          <p class="hero-desc fade-up delay-2">
            Dr. Ahmed Kamel — Board-certified Internal Medicine Specialist with 15+ years treating diabetes, hypertension, and complex chronic conditions. In-clinic & online consultations available.
          </p>
          <div class="hero-cta fade-up delay-3">
            <a routerLink="/book" class="btn btn-primary btn-lg">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>
              Book Appointment
            </a>
            <a href="https://wa.me/201001234567" target="_blank" class="btn btn-ghost btn-lg">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/></svg>
              WhatsApp Us
            </a>
          </div>

          <!-- Trust row -->
          <div class="trust-row fade-up delay-4">
            <div class="trust-item">
              <span class="trust-num">15+</span>
              <span class="trust-label">Years Practice</span>
            </div>
            <div class="trust-sep"></div>
            <div class="trust-item">
              <span class="trust-num">5,000+</span>
              <span class="trust-label">Patients Served</span>
            </div>
            <div class="trust-sep"></div>
            <div class="trust-item">
              <span class="trust-num">4.9★</span>
              <span class="trust-label">Patient Rating</span>
            </div>
          </div>
        </div>

        <!-- Right column — Doctor card -->
        <div class="hero-visual fade-up delay-2">
          <div class="doctor-card">
            <div class="dc-header">
              <div class="dc-avatar">👨‍⚕️</div>
              <div class="dc-info">
                <h3>Dr. Ahmed Kamel</h3>
                <span>MD, Internal Medicine</span>
                <div class="stars-row">
                  <span class="stars">★★★★★</span>
                  <span class="rating-num">4.9</span>
                </div>
              </div>
              <div class="avail-chip">
                <span class="avail-dot"></span> Available
              </div>
            </div>
            <div class="dc-divider"></div>
            <div class="dc-specialities">
              <span>Diabetes</span>
              <span>Hypertension</span>
              <span>Thyroid</span>
              <span>Lipids</span>
            </div>
            <div class="dc-footer">
              <div class="dc-stat">
                <strong>6</strong>
                <span>Days / week</span>
              </div>
              <div class="dc-stat">
                <strong>20 min</strong>
                <span>Avg wait</span>
              </div>
              <div class="dc-stat">
                <strong>Online</strong>
                <span>Available</span>
              </div>
            </div>
            <!-- Floating review -->
            <div class="floating-review">
              <div class="fr-stars">★★★★★</div>
              <p>"Best doctor I've ever seen. Very thorough and caring."</p>
              <span>— Nadia M., Verified Patient</span>
            </div>
          </div>

          <!-- Background decoration -->
          <div class="hero-deco-ring"></div>
        </div>
      </div>
    </section>

    <!-- ══════════════════ TRUSTED BY BAND ════════════════════════════ -->
    <div class="trust-band">
      <div class="container trust-band-inner">
        <span>Board Certified</span>
        <span class="sep">·</span>
        <span>Cairo University, MBBCh</span>
        <span class="sep">·</span>
        <span>Ain Shams MD</span>
        <span class="sep">·</span>
        <span>Egyptian Medical Syndicate Member</span>
        <span class="sep">·</span>
        <span>Online Consultations</span>
      </div>
    </div>

    <!-- ════════════════════ SERVICES ════════════════════════════════ -->
    <section id="services" class="section">
      <div class="container">
        <div class="section-intro">
          <div>
            <div class="eyebrow">Medical Services</div>
            <h2 class="section-title">Comprehensive Care<br/>Under One Roof</h2>
          </div>
          <p class="section-sub">From routine checkups to complex chronic disease management — evidence-based treatments tailored to your needs.</p>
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
                  <span class="sc-icon">{{ svcIcon(svc.categoryName) }}</span>
                </div>
                <div class="sc-body">
                  <h3>{{ svc.name }}</h3>
                  <p>{{ svc.description }}</p>
                </div>
                <div class="sc-footer">
                  <div class="sc-meta">
                    <span class="sc-dur">
                      <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>
                      {{ svc.durationMinutes }} min
                    </span>
                    <span class="sc-price">EGP {{ svc.basePrice }}</span>
                  </div>
                  <span class="sc-arrow">→</span>
                </div>
              </a>
            }
          </div>
        }

        <div class="text-center" style="margin-top:3rem">
          <a routerLink="/book" class="btn btn-primary">Schedule a Consultation →</a>
        </div>
      </div>
    </section>

    <!-- ════════════════════ ABOUT ══════════════════════════════════ -->
    <section id="about" class="section about-section">
      <div class="container about-grid">

        <div class="about-left">
          <div class="about-photo-card">
            <div class="photo-frame">
              <div class="photo-emoji">👨‍⚕️</div>
            </div>
            <div class="credentials-list">
              <div class="cred-item">
                <span class="cred-icon">🎓</span>
                <div>
                  <strong>MBBCh</strong>
                  <span>Cairo University Faculty of Medicine</span>
                </div>
              </div>
              <div class="cred-item">
                <span class="cred-icon">🎓</span>
                <div>
                  <strong>MD Internal Medicine</strong>
                  <span>Ain Shams University, 2012</span>
                </div>
              </div>
              <div class="cred-item">
                <span class="cred-icon">✅</span>
                <div>
                  <strong>Board Certified</strong>
                  <span>Egyptian Board of Internal Medicine</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div class="about-right">
          <div class="eyebrow">About The Doctor</div>
          <h2 class="section-title">Dr. Ahmed Kamel, MD</h2>
          <p class="about-lead">Board-certified Internal Medicine Specialist with over 15 years of clinical experience in Cairo and Giza.</p>
          <p class="about-body">
            Dr. Kamel takes a patient-centred approach — spending time to truly understand each patient's medical history, lifestyle, and concerns before recommending a tailored treatment plan grounded in the latest clinical evidence.
          </p>

          <div class="expertise-grid">
            @for(area of expertise; track area.label){
              <div class="expertise-item">
                <span class="ex-icon">{{ area.icon }}</span>
                <span>{{ area.label }}</span>
              </div>
            }
          </div>

          <div class="about-actions">
            <a routerLink="/doctors/dr-ahmed-kamel" class="btn btn-primary">View Full Profile</a>
            <a routerLink="/book" class="btn btn-outline">Book a Visit</a>
          </div>
        </div>
      </div>
    </section>

    <!-- ════════════════════ STATS ════════════════════════════════════ -->
    <div class="stats-section">
      <div class="container stats-grid">
        <div class="stat-block">
          <strong>15+</strong>
          <span>Years of clinical practice</span>
        </div>
        <div class="stat-block">
          <strong>5,000+</strong>
          <span>Patients treated</span>
        </div>
        <div class="stat-block">
          <strong>6 days</strong>
          <span>Open per week</span>
        </div>
        <div class="stat-block">
          <strong>&lt;30 min</strong>
          <span>Average wait time</span>
        </div>
      </div>
    </div>

    <!-- ════════════════════ REVIEWS ══════════════════════════════════ -->
    <section class="section reviews-section">
      <div class="container">
        <div class="section-intro">
          <div>
            <div class="eyebrow">Patient Testimonials</div>
            <h2 class="section-title">Trusted by Thousands</h2>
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
                    <span class="rc-title">Verified Patient</span>
                  </div>
                  <div class="rc-stars">★★★★★</div>
                </div>
                <blockquote class="rc-quote">"{{ r.comment }}"</blockquote>
              </div>
            }
          </div>
        }

        <!-- Overall rating display -->
        <div class="rating-bar">
          <div class="rb-score">4.9</div>
          <div class="rb-info">
            <div class="rb-stars">★★★★★</div>
            <p>Based on 200+ verified patient reviews</p>
          </div>
        </div>
      </div>
    </section>

    <!-- ════════════════════ FAQ ══════════════════════════════════════ -->
    <section class="section faq-section">
      <div class="container faq-container">
        <div class="faq-intro">
          <div class="eyebrow">FAQ</div>
          <h2 class="section-title">Common Questions</h2>
          <p class="section-sub">Everything you need to know before your visit.</p>
        </div>
        <div class="faq-list">
          @for(faq of faqs(); track faq.id; let i = $index){
            <div class="faq-item" [class.open]="openFaq() === i">
              <button class="faq-trigger" (click)="toggleFaq(i)">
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
          <div class="eyebrow">Find Us</div>
          <h2 class="section-title">Visit the Clinic</h2>
          <p class="section-sub" style="margin-bottom:2rem">We're open 6 days a week with morning and evening shifts to fit your schedule.</p>

          <div class="contact-items">
            <div class="contact-item">
              <div class="ci-icon">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/></svg>
              </div>
              <div>
                <strong>Address</strong>
                <span>123 Medical Centre Blvd, 3rd Floor, Giza</span>
              </div>
            </div>
            <div class="contact-item">
              <div class="ci-icon">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M22 16.92v3a2 2 0 01-2.18 2 19.79 19.79 0 01-8.63-3.07A19.5 19.5 0 013.07 8.81a19.79 19.79 0 01-3.07-8.67A2 2 0 012 0h3a2 2 0 012 1.72 12.84 12.84 0 00.7 2.81 2 2 0 01-.45 2.11L6.09 7.91a16 16 0 006 6l1.27-1.27a2 2 0 012.11-.45 12.84 12.84 0 002.81.7A2 2 0 0122 14h0z"/></svg>
              </div>
              <div>
                <strong>Phone</strong>
                <span>+202 2555 1234</span>
              </div>
            </div>
            <div class="contact-item">
              <div class="ci-icon">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>
              </div>
              <div>
                <strong>Clinic Hours</strong>
                <span>Sun–Thu &amp; Sat: 9AM–1PM · 4PM–8PM</span>
              </div>
            </div>
            <div class="contact-item">
              <div class="ci-icon">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/><polyline points="22,6 12,13 2,6"/></svg>
              </div>
              <div>
                <strong>Email</strong>
                <span>info&#64;drahmedkamel.com</span>
              </div>
            </div>
          </div>

          <div class="contact-ctas">
            <a routerLink="/book" class="btn btn-primary">Book Online</a>
            <a href="https://wa.me/201001234567" target="_blank" class="btn btn-outline">WhatsApp Chat</a>
          </div>
        </div>

        <div class="map-container">
          <iframe
            src="https://www.openstreetmap.org/export/embed.html?bbox=31.19,30.00,31.23,30.03&layer=mapnik&marker=30.013056,31.208853"
            width="100%" height="100%" style="border:0" loading="lazy" title="Clinic location">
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
            <strong>Dr. Ahmed Kamel Clinic</strong>
            <p>Trusted medical care since 2009 · Giza, Egypt</p>
          </div>
        </div>

        <div class="footer-links">
          <div class="fl-col">
            <h4>Patients</h4>
            <a routerLink="/book">Book Appointment</a>
            <a href="https://wa.me/201001234567" target="_blank">WhatsApp</a>
            <a (click)="scrollToId('contact')">Find Us</a>
          </div>
          <div class="fl-col">
            <h4>Information</h4>
            <a routerLink="/doctors/dr-ahmed-kamel">Doctor Profile</a>
            <a (click)="scrollToId('services')">Our Services</a>
            <a (click)="scrollToId('about')">About</a>
          </div>
          <div class="fl-col">
            <h4>Staff</h4>
            <a routerLink="/dashboard/login">Login</a>
            <a routerLink="/dashboard">Dashboard</a>
          </div>
        </div>
      </div>
      <div class="footer-bottom">
        <div class="container">
          <span>© {{ year }} Dr. Ahmed Kamel Clinic. All rights reserved.</span>
          <span>+202 2555 1234 · info&#64;drahmedkamel.com</span>
        </div>
      </div>
    </footer>

    <!-- WhatsApp Float -->
    <a href="https://wa.me/201001234567" target="_blank" class="whatsapp-float">
      <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/></svg>
      WhatsApp
    </a>
  `,
  styleUrl: './home.component.css'
})
export class HomeComponent implements OnInit {
  services        = signal<ServiceList[]>([]);
  reviews         = signal<Review[]>([]);
  faqs            = signal<Faq[]>([]);
  loadingServices = signal(true);
  loadingReviews  = signal(true);
  openFaq         = signal<number | null>(null);
  year            = new Date().getFullYear();

  expertise = [
    { icon: '🩸', label: 'Diabetes & Blood Sugar' },
    { icon: '❤️', label: 'Hypertension' },
    { icon: '🦋', label: 'Thyroid Disorders' },
    { icon: '💊', label: 'Chronic Disease' },
    { icon: '🧪', label: 'Lipid Disorders' },
    { icon: '🛡️', label: 'Preventive Medicine' },
  ];

  constructor(private api: ApiService) {}

  ngOnInit() {
    this.api.getServices().subscribe({ next: d => { this.services.set(d); this.loadingServices.set(false); } });
    this.api.getFeaturedReviews().subscribe({ next: d => { this.reviews.set(d); this.loadingReviews.set(false); } });
    this.api.getFaqs().subscribe({ next: d => this.faqs.set(d) });
  }

  svcIcon(cat?: string): string {
    const map: Record<string, string> = { 'General Medicine': '🩺', 'Chronic Disease': '💊' };
    return map[cat ?? ''] ?? '🏥';
  }

  toggleFaq(i: number) { this.openFaq.update(c => c === i ? null : i); }

  scrollToId(id: string) { document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' }); }
}
