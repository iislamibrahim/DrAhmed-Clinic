import { Component, OnInit, signal } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { CommonModule } from '@angular/common';
import { ApiService } from '../../../core/services/api.service';
import { ServiceDetail } from '../../../core/models/models';

@Component({
  selector: 'app-service-detail',
  standalone: true,
  imports: [CommonModule, RouterLink],
  template: `
    @if(loading()){
      <div style="min-height:100vh;display:flex;align-items:center;justify-content:center">
        <div class="spinner"></div>
      </div>
    } @else if(service()){
      <!-- Hero -->
      <section class="svc-hero">
        <div class="container">
          <a routerLink="/" class="back-link">← Back to Home</a>
          <div class="svc-tag">{{ service()!.categoryName }}</div>
          <h1>{{ service()!.name }}</h1>
          <p>{{ service()!.description }}</p>
          <div class="svc-meta-hero">
            <span>⏱ {{ service()!.durationMinutes }} minutes</span>
            <span>💰 EGP {{ service()!.basePrice }}</span>
          </div>
          <a routerLink="/book" class="btn btn-primary btn-lg" style="margin-top:2rem">Book This Service</a>
        </div>
      </section>

      <section class="section">
        <div class="container svc-detail-grid">
          <!-- Benefits -->
          @if(service()!.benefits.length){
            <div class="detail-card">
              <h2>What's Included</h2>
              <ul class="benefit-list">
                @for(b of service()!.benefits; track b){
                  <li>
                    <span class="benefit-icon">✓</span>
                    {{ b }}
                  </li>
                }
              </ul>
            </div>
          }

          <!-- Preparation -->
          @if(service()!.preparationInstructions.length){
            <div class="detail-card">
              <h2>How to Prepare</h2>
              <ol class="prep-list">
                @for(p of service()!.preparationInstructions; track p){
                  <li>{{ p }}</li>
                }
              </ol>
            </div>
          }

          <!-- FAQs -->
          @if(service()!.faqs.length){
            <div class="detail-card" style="grid-column:1/-1">
              <h2>Frequently Asked Questions</h2>
              @for(faq of service()!.faqs; track faq.question){
                <div class="svc-faq">
                  <strong>{{ faq.question }}</strong>
                  <p>{{ faq.answer }}</p>
                </div>
              }
            </div>
          }
        </div>

        <!-- CTA band -->
        <div class="container">
          <div class="cta-band">
            <div>
              <h3>Ready to book {{ service()!.name }}?</h3>
              <p>Available 6 days a week, in-person or online.</p>
            </div>
            <div style="display:flex;gap:0.75rem;flex-wrap:wrap">
              <a routerLink="/book" class="btn btn-primary">Book Now</a>
              <a href="https://wa.me/201001234567" target="_blank" class="btn btn-secondary">WhatsApp</a>
            </div>
          </div>
        </div>
      </section>
    }

    <a href="https://wa.me/201001234567" target="_blank" class="whatsapp-float">💬 WhatsApp</a>
  `,
  styles: [`
    .spinner { width: 48px; height: 48px; border: 4px solid var(--gray-200); border-top-color: var(--coral); border-radius: 50%; animation: spin 0.8s linear infinite; }
    @keyframes spin { to { transform: rotate(360deg); } }
    .svc-hero { background: linear-gradient(135deg, var(--navy) 0%, #2d5359 100%); padding: 7rem 0 4rem; color: #fff; }
    .back-link { display: inline-block; color: rgba(255,255,255,0.6); font-size: 0.88rem; margin-bottom: 1.5rem; transition: var(--transition); }
    .back-link:hover { color: #fff; }
    .svc-tag { display: inline-block; background: rgba(255,255,255,0.15); color: rgba(255,255,255,0.9); padding: 0.3rem 1rem; border-radius: 100px; font-size: 0.8rem; font-weight: 600; text-transform: uppercase; letter-spacing: 0.08em; margin-bottom: 0.75rem; }
    .svc-hero h1 { font-size: 2.8rem; margin-bottom: 1rem; }
    .svc-hero p { opacity: 0.8; max-width: 600px; line-height: 1.7; margin-bottom: 1rem; }
    .svc-meta-hero { display: flex; gap: 1rem; flex-wrap: wrap; }
    .svc-meta-hero span { background: rgba(255,255,255,0.1); padding: 0.35rem 0.85rem; border-radius: 100px; font-size: 0.88rem; }
    .svc-detail-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 1.5rem; margin-bottom: 3rem; }
    .detail-card { background: #fff; border-radius: var(--radius-lg); padding: 2rem; box-shadow: var(--shadow-sm); }
    .detail-card h2 { font-size: 1.3rem; margin-bottom: 1.25rem; }
    .benefit-list { display: flex; flex-direction: column; gap: 0.85rem; }
    .benefit-list li { display: flex; align-items: flex-start; gap: 0.75rem; font-size: 0.95rem; }
    .benefit-icon { width: 24px; height: 24px; border-radius: 50%; background: var(--sage); color: #fff; display: flex; align-items: center; justify-content: center; font-size: 0.75rem; flex-shrink: 0; margin-top: 2px; }
    .prep-list { padding-left: 1.25rem; display: flex; flex-direction: column; gap: 0.75rem; }
    .prep-list li { font-size: 0.95rem; line-height: 1.6; }
    .svc-faq { border-left: 3px solid var(--coral); padding: 1rem 1.25rem; margin-bottom: 1rem; background: var(--cream); border-radius: 0 var(--radius-md) var(--radius-md) 0; }
    .svc-faq strong { display: block; margin-bottom: 0.4rem; font-size: 0.95rem; }
    .svc-faq p { font-size: 0.88rem; opacity: 0.75; }
    .cta-band { background: linear-gradient(135deg, var(--navy), #2d5359); border-radius: var(--radius-xl); padding: 2.5rem 3rem; display: flex; align-items: center; justify-content: space-between; gap: 2rem; flex-wrap: wrap; color: #fff; }
    .cta-band h3 { font-size: 1.4rem; margin-bottom: 0.3rem; }
    .cta-band p { opacity: 0.75; font-size: 0.9rem; }
    @media (max-width: 768px) { .svc-detail-grid { grid-template-columns: 1fr; } .svc-hero h1 { font-size: 2rem; } }
  `]
})
export class ServiceDetailComponent implements OnInit {
  service = signal<ServiceDetail | null>(null);
  loading = signal(true);

  constructor(private route: ActivatedRoute, private api: ApiService) {}

  ngOnInit() {
    const slug = this.route.snapshot.paramMap.get('slug')!;
    this.api.getService(slug).subscribe({
      next: d => { this.service.set(d); this.loading.set(false); },
      error: () => this.loading.set(false)
    });
  }
}
