import { Component, OnInit, OnDestroy } from '@angular/core';
import { Router } from '@angular/router';
import { Subscription } from 'rxjs';
import { TimeService } from '../../services/time.service';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-time-visualizer',
  templateUrl: './time-visualizer.component.html',
  styleUrls: ['./time-visualizer.component.css'],
  standalone: false
})
export class TimeVisualizerComponent implements OnInit, OnDestroy {
  currentTime: Date = new Date();
  selectedVisualizer = 'original';
  timeOffsetSeconds = 0;
  timeOffsetHours = 0;
  private timeSubscription!: Subscription;

  visualizers = [
    { value: 'original', label: 'Digital Original' },
    { value: 'progress', label: 'Barras de Progreso' },
    { value: 'hexcolor', label: 'Color Hexadecimal' },
    { value: 'matrix', label: 'Matriz Binaria' },
    { value: 'solar', label: 'Sistema Solar' },
    { value: 'plants', label: '3 Plantas' },
    { value: 'textclock', label: 'Reloj de Texto' },
    { value: 'spiral', label: 'Reloj Espiral Infinita' },
    { value: 'metro', label: 'Reloj de Líneas de Metro' },
    { value: 'balls', label: 'Reloj de Bolitas' }
  ];

  constructor(
    private timeService: TimeService,
    private authService: AuthService,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.timeSubscription = this.timeService.currentTime.subscribe(time => {
      this.currentTime = time;
    });
  }

  ngOnDestroy(): void {
    if (this.timeSubscription) {
      this.timeSubscription.unsubscribe();
    }
  }

  onSecondsChange(seconds: number): void {
    this.timeOffsetSeconds = seconds;
    this.updateTimeOffset();
  }

  onHoursChange(hours: number): void {
    this.timeOffsetHours = hours;
    this.updateTimeOffset();
  }

  private updateTimeOffset(): void {
    const totalSeconds = this.timeOffsetSeconds + (this.timeOffsetHours * 3600);
    this.timeService.setTimeOffsetSeconds(totalSeconds);
  }

  logout(): void {
    this.authService.logout();
    this.router.navigate(['/login']);
  }

  getCurrentUser(): string {
    const user = this.authService.getCurrentUser();
    return user ? user.username : '';
  }
}