import { Component, OnInit, signal } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { CommonModule } from '@angular/common';
import { ApiService } from '../../../core/services/api.service';
import { DoctorDetail } from '../../../core/models/models';

@Component({
  selector: 'app-doctor-profile',
  standalone: true,
  imports: [CommonModule, RouterLink],
  template: `
    @if(loading()){
      <div style="min-height:100vh;display:flex;align-items:center;justify-content:center">
        <div class="spinner"></div>
      </div>
    } @else if(doctor()){
      <!-- Hero -->
      <section class="doctor-hero">
        <div class="container doctor-hero-inner">
          <div class="doctor-avatar-xl">👨‍⚕️</div>
          <div class="doctor-hero-info">
            <div class="tag">{{ doctor()!.specialization }}</div>
            <h1>{{ doctor()!.fullName }}</h1>
            <p>{{ doctor()!.bio }}</p>
            <div class="doctor-meta">
              @if(doctor()!.yearsOfExperience){
                <span>🏆 {{ doctor()!.yearsOfExperience }}+ Years Experience</span>
              }
              @if(doctor()!.defaultConsultationFee){
                <span>💰 EGP {{ doctor()!.defaultConsultationFee }} / visit</span>
              }
              @for(lang of doctor()!.languages; track lang){
                <span>🌐 {{ lang }}</span>
              }
            </div>
            <div style="display:flex;gap:0.75rem;flex-wrap:wrap;margin-top:1.5rem">
              <a routerLink="/book" class="btn btn-primary btn-lg">Book an Appointment</a>
              <a href="https://wa.me/201001234567" target="_blank" class="btn btn-ghost btn-lg">WhatsApp</a>
            </div>
          </div>
        </div>
      </section>

      <section class="section">
        <div class="container doctor-grid">
          <!-- Left column -->
          <div class="doctor-sidebar">
            <!-- Expertise -->
            <div class="info-card">
              <h3>Areas of Expertise</h3>
              <div class="expertise-chips">
                @for(area of doctor()!.expertiseAreas; track area){
                  <span class="chip">{{ area }}</span>
                }
              </div>
            </div>

            <!-- Qualifications -->
            <div class="info-card">
              <h3>Education</h3>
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

            <!-- Certifications -->
            <div class="info-card">
              <h3>Certifications</h3>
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

            <!-- Social -->
            @if(doctor()!.socialMedia.length){
              <div class="info-card">
                <h3>Connect</h3>
                <div style="display:flex;gap:0.75rem;flex-wrap:wrap">
                  @for(s of doctor()!.socialMedia; track s.platform){
                    <a [href]="s.url" target="_blank" class="social-link">{{ s.platform }}</a>
                  }
                </div>
              </div>
            }
          </div>

          <!-- Right column — Clinic locations -->
          <div>
            <h2 style="margin-bottom:1.5rem">Clinic Locations</h2>
            @for(cl of doctor()!.clinics; track cl.clinicId){
              <div class="clinic-card card">
                @if(cl.isPrimary){ <span class="primary-badge">Primary</span> }
                <h3>{{ cl.clinicName }}</h3>
                <p>{{ cl.address }}</p>
                @if(cl.fee){
                  <div class="fee">EGP {{ cl.fee }} per visit</div>
                }
                <a routerLink="/book" class="btn btn-primary" style="margin-top:1rem">Book Here</a>
              </div>
            }
          </div>
        </div>
      </section>
    }

    <!-- WhatsApp float -->
    <a href="https://wa.me/201001234567" target="_blank" class="whatsapp-float">
      💬 WhatsApp
    </a>
  `,
  styles: [`
    .spinner { width: 48px; height: 48px; border: 4px solid var(--gray-200); border-top-color: var(--coral); border-radius: 50%; animation: spin 0.8s linear infinite; }
    @keyframes spin { to { transform: rotate(360deg); } }
    .doctor-hero { background: linear-gradient(135deg, var(--navy) 0%, #2d5359 100%); padding: 7rem 0 4rem; color: #fff; }
    .doctor-hero-inner { display: flex; gap: 3rem; align-items: center; }
    .doctor-avatar-xl { font-size: 9rem; flex-shrink: 0; }
    .doctor-hero-info .tag { display: inline-block; background: rgba(255,255,255,0.15); color: rgba(255,255,255,0.9); padding: 0.3rem 1rem; border-radius: 100px; font-size: 0.8rem; font-weight: 600; text-transform: uppercase; letter-spacing: 0.08em; margin-bottom: 0.75rem; }
    .doctor-hero-info h1 { font-size: 2.8rem; margin-bottom: 1rem; }
    .doctor-hero-info p { opacity: 0.8; max-width: 560px; line-height: 1.7; margin-bottom: 1.5rem; }
    .doctor-meta { display: flex; flex-wrap: wrap; gap: 1rem; }
    .doctor-meta span { font-size: 0.88rem; background: rgba(255,255,255,0.1); padding: 0.35rem 0.85rem; border-radius: 100px; }
    .doctor-grid { display: grid; grid-template-columns: 340px 1fr; gap: 2.5rem; }
    .doctor-sidebar { display: flex; flex-direction: column; gap: 1.5rem; }
    .info-card { background: #fff; border-radius: var(--radius-lg); padding: 1.75rem; box-shadow: var(--shadow-sm); }
    .info-card h3 { font-size: 1rem; margin-bottom: 1rem; padding-bottom: 0.6rem; border-bottom: 1px solid var(--gray-100); }
    .expertise-chips { display: flex; flex-wrap: wrap; gap: 0.5rem; }
    .chip { background: var(--sage-light); color: var(--sage); padding: 0.35rem 0.85rem; border-radius: 100px; font-size: 0.82rem; font-weight: 500; }
    .timeline-item { display: flex; gap: 0.75rem; align-items: flex-start; margin-bottom: 1rem; }
    .tl-dot { width: 10px; height: 10px; border-radius: 50%; background: var(--sage); margin-top: 6px; flex-shrink: 0; }
    .timeline-item strong { display: block; font-size: 0.9rem; }
    .timeline-item span { display: block; font-size: 0.8rem; opacity: 0.6; }
    .year { background: var(--cream); padding: 0.15rem 0.5rem; border-radius: 4px; font-size: 0.75rem !important; }
    .cert-item { display: flex; gap: 0.75rem; align-items: flex-start; margin-bottom: 0.85rem; }
    .cert-icon { font-size: 1rem; margin-top: 2px; }
    .cert-item strong { display: block; font-size: 0.88rem; }
    .cert-item span { font-size: 0.78rem; opacity: 0.6; }
    .social-link { background: var(--navy); color: #fff; padding: 0.5rem 1rem; border-radius: var(--radius-md); font-size: 0.82rem; font-weight: 600; transition: var(--transition); }
    .social-link:hover { background: var(--coral); }
    .clinic-card { padding: 2rem; margin-bottom: 1.25rem; position: relative; }
    .primary-badge { position: absolute; top: 1rem; right: 1rem; background: var(--coral); color: #fff; font-size: 0.72rem; font-weight: 600; padding: 0.2rem 0.6rem; border-radius: 100px; }
    .clinic-card h3 { font-size: 1.1rem; margin-bottom: 0.4rem; }
    .clinic-card p { opacity: 0.65; font-size: 0.88rem; margin-bottom: 0.5rem; }
    .fee { font-weight: 700; color: var(--coral); }
    @media (max-width: 900px) {
      .doctor-hero-inner { flex-direction: column; text-align: center; }
      .doctor-avatar-xl { font-size: 6rem; }
      .doctor-hero-info h1 { font-size: 2rem; }
      .doctor-meta { justify-content: center; }
      .doctor-grid { grid-template-columns: 1fr; }
    }
  `]
})
export class DoctorProfileComponent implements OnInit {
  doctor  = signal<DoctorDetail | null>(null);
  loading = signal(true);

  constructor(private route: ActivatedRoute, private api: ApiService) {}

  ngOnInit() {
    const slug = this.route.snapshot.paramMap.get('slug')!;
    this.api.getDoctor(slug).subscribe({
      next: d => { this.doctor.set(d); this.loading.set(false); },
      error: () => this.loading.set(false)
    });
  }
}
