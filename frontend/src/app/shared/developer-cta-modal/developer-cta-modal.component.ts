import { Component, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { I18nService } from '../../core/services/i18n.service';
import { CLINIC_CONFIG } from '../../core/config/clinic.config';

@Component({
  selector: 'app-developer-cta-modal',
  standalone: true,
  imports: [CommonModule],
  template: `
    @if (open()) {
      <div class="dev-backdrop" (click)="close()" role="dialog" aria-modal="true" [attr.aria-label]="i18n.t().devModalTitle">
        <div class="dev-modal scale-in" (click)="$event.stopPropagation()">
          <button type="button" class="dev-close" (click)="close()" [attr.aria-label]="i18n.t().devModalClose">✕</button>

          <div class="eyebrow">{{ i18n.t().devModalEyebrow }}</div>
          <h3>{{ i18n.t().devModalTitle }}</h3>
          <p class="dev-desc">{{ i18n.t().devModalDesc }}</p>

          <ul class="dev-list">
            @for (item of i18n.t().devModalIncludes; track item) {
              <li>
                <span class="dev-check">✓</span>
                <span>{{ item }}</span>
              </li>
            }
          </ul>

          <div class="dev-author">
            <div class="dev-avatar">{{ i18n.isRtl() ? 'إ' : 'I' }}</div>
            <div>
              <strong>{{ i18n.pick(dev.name) }}</strong>
              <span>{{ i18n.pick(dev.title) }}</span>
            </div>
          </div>

          <div class="dev-actions">
            @if (whatsappHref()) {
              <a [href]="whatsappHref()" target="_blank" rel="noopener noreferrer" class="btn btn-primary">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884"/></svg>
                {{ i18n.t().devModalWhatsapp }}
              </a>
            }
            @if (emailHref()) {
              <a [href]="emailHref()" class="btn btn-outline">
                ✉️ {{ i18n.t().devModalEmail }}
              </a>
            }
            @if (dev.portfolioUrl) {
              <a [href]="dev.portfolioUrl" target="_blank" rel="noopener noreferrer" class="btn btn-outline">
                🌐 GitHub · {{ i18n.pick(dev.name) }}
              </a>
            }
            @if (!whatsappHref() && !emailHref()) {
              <p class="dev-missing">{{ i18n.t().devContactMissing }}</p>
            }
          </div>
        </div>
      </div>
    }
  `,
  styles: [`
    .dev-backdrop {
      position: fixed;
      inset: 0;
      z-index: 1200;
      background: rgba(13, 27, 42, 0.65);
      backdrop-filter: blur(6px);
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 1.25rem;
    }
    .dev-modal {
      position: relative;
      width: 100%;
      max-width: 520px;
      background: var(--white);
      border-radius: var(--r-xl);
      padding: 2.25rem;
      box-shadow: var(--s-xl);
      border: 1px solid var(--divider);
    }
    .dev-close {
      position: absolute;
      top: 1.25rem;
      inset-inline-end: 1.25rem;
      width: 34px;
      height: 34px;
      border-radius: 50%;
      border: 1px solid var(--divider);
      background: var(--stone);
      color: var(--ink-muted);
      cursor: pointer;
      font-size: 0.9rem;
      display: flex;
      align-items: center;
      justify-content: center;
      transition: var(--t-fast);
    }
    .dev-close:hover { background: var(--ink); color: #fff; }
    .dev-modal h3 { font-size: var(--text-2xl); margin-bottom: 0.75rem; }
    .dev-desc { font-size: var(--text-base); color: var(--ink-muted); margin-bottom: 1.25rem; }
    .dev-list { display: flex; flex-direction: column; gap: 0.65rem; margin-bottom: 1.5rem; }
    .dev-list li { display: flex; align-items: center; gap: 0.65rem; font-size: var(--text-sm); color: var(--ink-soft); font-weight: var(--fw-medium); }
    .dev-check {
      width: 22px; height: 22px; border-radius: 50%;
      background: var(--teal-light); color: var(--teal);
      display: flex; align-items: center; justify-content: center;
      font-size: 0.75rem; font-weight: 700; flex-shrink: 0;
    }
    .dev-author {
      display: flex; align-items: center; gap: 0.85rem;
      padding: 0.9rem 1rem;
      background: var(--stone);
      border-radius: var(--r-md);
      margin-bottom: 1.5rem;
    }
    .dev-avatar {
      width: 42px; height: 42px; border-radius: 50%;
      background: linear-gradient(135deg, var(--teal), var(--teal-mid));
      color: #fff; font-weight: 700; font-size: 1.05rem;
      display: flex; align-items: center; justify-content: center; flex-shrink: 0;
    }
    .dev-author strong { display: block; font-size: var(--text-base); color: var(--ink); }
    .dev-author span { display: block; font-size: var(--text-xs); color: var(--ink-muted); }
    .dev-actions { display: flex; gap: 0.75rem; flex-wrap: wrap; }
    .dev-missing { font-size: var(--text-sm); color: var(--ink-muted); background: var(--stone); padding: 0.8rem 1rem; border-radius: var(--r-md); width: 100%; }
  `]
})
export class DeveloperCtaModalComponent {
  readonly open = signal(false);
  readonly dev = CLINIC_CONFIG.developer;

  constructor(public i18n: I18nService) {}

  show() { this.open.set(true); }
  close() { this.open.set(false); }

  whatsappHref(): string {
    const clean = this.dev.whatsappNumber.replace(/[^\d]/g, '');
    if (!clean) return '';
    const msg =
      this.i18n.lang() === 'ar'
        ? 'مرحباً إسلام، شاهدت نموذج موقع العيادة وأود الاستفسار عن تصميم موقع مماثل.'
        : 'Hi Islam, I saw your clinic website demo and would like to ask about a custom website.';
    return `https://wa.me/${clean}?text=${encodeURIComponent(msg)}`;
  }

  emailHref(): string {
    const email = this.dev.email.trim();
    if (!email) return '';
    const subject =
      this.i18n.lang() === 'ar'
        ? 'استفسار عن تصميم موقع عيادة طبية'
        : 'Inquiry: Custom Clinic Website';
    return `mailto:${email}?subject=${encodeURIComponent(subject)}`;
  }
}
