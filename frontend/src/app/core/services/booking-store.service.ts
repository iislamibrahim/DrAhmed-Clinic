import { Injectable, signal } from '@angular/core';
import { BookingState, AppointmentConfirmation } from '../models/models';

@Injectable({ providedIn: 'root' })
export class BookingStoreService {
  private _state = signal<BookingState>({});
  readonly state = this._state.asReadonly();

  patch(partial: Partial<BookingState>) {
    this._state.update(s => ({ ...s, ...partial }));
  }

  reset() {
    this._state.set({});
  }
}
