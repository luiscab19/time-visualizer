import { Injectable } from '@angular/core';
import { BehaviorSubject, interval } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class TimeService {
  private timeOffsetSeconds = 0;
  private currentTimeSubject = new BehaviorSubject<Date>(new Date());
  public currentTime = this.currentTimeSubject.asObservable();

  constructor() {
    // Actualizar el tiempo cada segundo
    interval(1000).subscribe(() => {
      this.updateTime();
    });
  }

  setTimeOffsetSeconds(offset: number): void {
    this.timeOffsetSeconds = offset;
    this.updateTime();
  }

  private updateTime(): void {
    const now = new Date();
    const adjustedTime = new Date(now.getTime() + (this.timeOffsetSeconds * 1000));
    this.currentTimeSubject.next(adjustedTime);
  }

  getCurrentTime(): Date {
    return this.currentTimeSubject.value;
  }
}