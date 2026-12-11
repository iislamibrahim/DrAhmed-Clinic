import { Injectable, signal } from '@angular/core';
import { BookingState, AppointmentConfirmation } from '../models/models';

@Injectable({ providedIn: 'root' })
export class BookingStoreService {
  private _state = signal<BookingState>({});
  private _lastSimulation = signal<AppointmentConfirmation | null>(null);

  readonly state = this._state.asReadonly();
  readonly lastSimulation = this._lastSimulation.asReadonly();

  patch(partial: Partial<BookingState>) {
    this._state.update(s => ({ ...s, ...partial }));
  }

  setSimulatedConfirmation(confirmation: AppointmentConfirmation) {
    this._lastSimulation.set(confirmation);
  }

  reset() {
    this._state.set({});
  }
}
