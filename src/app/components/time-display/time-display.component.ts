import { Component, Input, OnChanges, SimpleChanges } from '@angular/core';

@Component({
  selector: 'app-time-display',
  templateUrl: './time-display.component.html',
  styleUrls: ['./time-display.component.css'],
  standalone: false
})
export class TimeDisplayComponent implements OnChanges {
  @Input() time!: Date;
  @Input() visualizerType!: string;

  progress = { hours: 0, minutes: 0, seconds: 0 };
  matrixLabels = ['H', 'M', 'S'];
  matrixValues: number[] = [0, 0, 0];
  solarPlanets: any[] = [];
  plants: any[] = [];
  textTime = '';
  spiralData: any = {};
  metroData: any = {};
  ballsData: any = {};

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['time']) {
      this.updateAllVisualizations();
    }
  }

  shouldShowFooter(): boolean {
    const noFooter = ['original', 'progress', 'plants', 'textclock', 'spiral', 'metro', 'balls'];
    return !noFooter.includes(this.visualizerType);
  }

  private updateAllVisualizations(): void {
    const hours = this.time.getHours();
    const minutes = this.time.getMinutes();
    const seconds = this.time.getSeconds();

    this.progress = {
      hours: (hours / 23) * 100,
      minutes: (minutes / 59) * 100,
      seconds: (seconds / 59) * 100
    };

    this.matrixValues = [hours, minutes, seconds];
    this.updateSolarSystem(hours, minutes, seconds);
    this.updatePlants(hours, minutes, seconds);
    this.updateTextClock(hours, minutes);
    this.updateSpiralClock(hours, minutes, seconds);
    this.updateMetroClock(hours, minutes, seconds);
    this.updateBallsClock(hours, minutes, seconds);
  }

  private updateBallsClock(hours: number, minutes: number, seconds: number): void {
    // CORRECCIÓN: Las bolitas deben mostrar el valor actual + 1 como "próximo"
    // Segundos: 60 bolitas rojas - mostrar hasta el segundo actual
    const secondBalls = Array.from({length: 60}, (_, i) => ({
      visible: i <= seconds, // CORREGIDO: <= en lugar de <
      color: '#ef4444',
      size: 'small',
      type: 'second',
      index: i
    }));

    // Minutos: 60 bolitas verdes - mostrar hasta el minuto actual
    const minuteBalls = Array.from({length: 60}, (_, i) => ({
      visible: i <= minutes, // CORREGIDO: <= en lugar de <
      color: '#10b981',
      size: 'medium',
      type: 'minute',
      index: i
    }));

    // Horas: 24 bolitas azules - mostrar hasta la hora actual
    const hourBalls = Array.from({length: 24}, (_, i) => ({
      visible: i <= hours, // CORREGIDO: <= en lugar de <
      color: '#3b82f6',
      size: 'large',
      type: 'hour',
      index: i
    }));

    // CORRECCIÓN: El "próximo" debe ser el siguiente valor, no el actual
    const nextSecond = seconds === 59 ? 0 : seconds + 1;
    const nextMinute = minutes === 59 ? 0 : minutes + 1;
    const nextHour = hours === 23 ? 0 : hours + 1;

    this.ballsData = {
      boxes: [
        {
          label: 'Segundos',
          balls: secondBalls,
          max: 60,
          current: seconds,
          color: '#ef4444',
          next: nextSecond
        },
        {
          label: 'Minutos', 
          balls: minuteBalls,
          max: 60,
          current: minutes,
          color: '#10b981',
          next: nextMinute
        },
        {
          label: 'Horas',
          balls: hourBalls,
          max: 24,
          current: hours,
          color: '#3b82f6',
          next: nextHour
        }
      ]
    };
  }

  private updateTextClock(hours: number, minutes: number): void {
    this.textTime = this.getTimeInText(hours, minutes);
  }

  private getTimeInText(hours: number, minutes: number): string {
    const numbers = [
      'cero', 'una', 'dos', 'tres', 'cuatro', 'cinco', 'seis', 
      'siete', 'ocho', 'nueve', 'diez', 'once', 'doce', 'trece',
      'catorce', 'quince', 'dieciséis', 'diecisiete', 'dieciocho', 
      'diecinueve', 'veinte', 'veintiuna', 'veintidós', 'veintitrés',
      'veinticuatro', 'veinticinco', 'veintiséis', 'veintisiete',
      'veintiocho', 'veintinueve', 'treinta'
    ];

    const hours12 = hours % 12;
    const isPM = hours >= 12;
    const hourText = hours12 === 0 ? 'doce' : numbers[hours12];
    const period = isPM ? 'de la tarde' : 'de la mañana';

    if (minutes === 0) {
      if (hours12 === 1) {
        return `Es la una en punto ${period}`;
      } else {
        return `Son las ${hourText} en punto ${period}`;
      }
    } else if (minutes === 15) {
      return `Son las ${hourText} y cuarto ${period}`;
    } else if (minutes === 30) {
      return `Son las ${hourText} y media ${period}`;
    } else if (minutes === 45) {
      const nextHour = hours12 === 11 ? 0 : hours12 + 1;
      const nextHourText = nextHour === 0 ? 'doce' : numbers[nextHour];
      return `Son las ${nextHourText} menos cuarto ${period}`;
    } else if (minutes <= 30) {
      if (minutes === 1) {
        return `Son las ${hourText} y un minuto ${period}`;
      } else if (minutes <= 29) {
        const minutesText = numbers[minutes];
        return `Son las ${hourText} y ${minutesText} minutos ${period}`;
      }
    } else {
      const remaining = 60 - minutes;
      const nextHour = hours12 === 11 ? 0 : hours12 + 1;
      const nextHourText = nextHour === 0 ? 'doce' : numbers[nextHour];
      
      if (remaining === 1) {
        return `Son las ${nextHourText} menos un minuto ${period}`;
      } else if (remaining <= 29) {
        const remainingText = numbers[remaining];
        return `Son las ${nextHourText} menos ${remainingText} minutos ${period}`;
      }
    }

    const minutesText = this.getMinutesText(minutes);
    return `Son las ${hourText} y ${minutesText} minutos ${period}`;
  }

  private getMinutesText(minutes: number): string {
    if (minutes <= 30) {
      return this.numberToText(minutes);
    } else {
      return this.numberToText(60 - minutes);
    }
  }

  private numberToText(num: number): string {
    const units = ['', 'una', 'dos', 'tres', 'cuatro', 'cinco', 'seis', 'siete', 'ocho', 'nueve'];
    const teens = ['diez', 'once', 'doce', 'trece', 'catorce', 'quince', 'dieciséis', 'diecisiete', 'dieciocho', 'diecinueve'];
    const tens = ['', '', 'veinte', 'treinta', 'cuarenta', 'cincuenta'];

    if (num === 0) return 'cero';
    if (num < 10) return units[num];
    if (num < 20) return teens[num - 10];
    if (num < 30) {
      if (num === 20) return 'veinte';
      return `veinti${units[num - 20]}`;
    }
    if (num < 60) {
      const ten = Math.floor(num / 10);
      const unit = num % 10;
      if (unit === 0) return tens[ten];
      return `${tens[ten]} y ${units[unit]}`;
    }
    return num.toString();
  }

  private updateSolarSystem(hours: number, minutes: number, seconds: number): void {
    this.solarPlanets = [];
    const orbits = [80, 120, 160];
    const angles = [
      (hours % 12) / 12 * 2 * Math.PI,
      minutes / 60 * 2 * Math.PI,
      seconds / 60 * 2 * Math.PI
    ];
    const colors = ['#4ade80', '#60a5fa', '#f87171'];
    const labels = ['Hora', 'Min', 'Seg'];
    const values = [hours, minutes, seconds];

    for (let i = 0; i < 3; i++) {
      const angle = angles[i];
      this.solarPlanets.push({
        x: Math.cos(angle) * orbits[i],
        y: Math.sin(angle) * orbits[i],
        r: 8 + i * 2,
        color: colors[i],
        orbit: orbits[i],
        label: labels[i],
        value: values[i]
      });
    }
  }

  private updatePlants(hours: number, minutes: number, seconds: number): void {
    this.plants = [
      {
        label: 'Horas',
        value: hours,
        stemHeight: 20 + (hours / 23) * 100,
        leaves: this.generateLeaves(hours, 23)
      },
      {
        label: 'Minutos',
        value: minutes, 
        stemHeight: 20 + (minutes / 59) * 80,
        leaves: this.generateLeaves(minutes, 59)
      },
      {
        label: 'Segundos',
        value: seconds,
        stemHeight: 20 + (seconds / 59) * 60,
        leaves: this.generateLeaves(seconds, 59)
      }
    ];
  }

  private generateLeaves(value: number, max: number): any[] {
    const leaves = [];
    const leafCount = Math.ceil((value / max) * 8);
    
    for (let i = 0; i < 8; i++) {
      leaves.push({
        visible: i < leafCount,
        rotation: i * 45,
        size: 12 + (i % 3) * 4
      });
    }
    return leaves;
  }

  private updateSpiralClock(hours: number, minutes: number, seconds: number): void {
    const a = 20;
    const b = 15;
    const maxTheta = 8 * Math.PI;
    
    const points = [];
    const segments = 500;
    
    for (let i = 0; i <= segments; i++) {
      const theta = (i / segments) * maxTheta;
      const r = a + b * theta;
      const x = r * Math.cos(theta);
      const y = r * Math.sin(theta);
      points.push({ x, y, theta, r });
    }

    const hourTheta = (hours / 24) * 2 * Math.PI;
    const minuteTheta = (minutes / 60) * 2 * Math.PI;
    const secondTheta = (seconds / 60) * 2 * Math.PI;

    const hourR = a + b * hourTheta;
    const minuteR = a + b * (2 * Math.PI + minuteTheta);
    const secondR = a + b * (4 * Math.PI + secondTheta);

    const timePoints = [];
    for (let i = 0; i <= 12; i++) {
      const theta = (i / 12) * 2 * Math.PI;
      const r = a + b * theta;
      timePoints.push({
        x: r * Math.cos(theta),
        y: r * Math.sin(theta),
        hour: i * 2
      });
    }

    this.spiralData = {
      points,
      timePoints,
      hourMarker: {
        x: hourR * Math.cos(hourTheta),
        y: hourR * Math.sin(hourTheta),
        r: hourR,
        theta: hourTheta,
        label: `H: ${hours.toString().padStart(2, '0')}`
      },
      minuteMarker: {
        x: minuteR * Math.cos(minuteTheta),
        y: minuteR * Math.sin(minuteTheta),
        r: minuteR,
        theta: minuteTheta,
        label: `M: ${minutes.toString().padStart(2, '0')}`
      },
      secondMarker: {
        x: secondR * Math.cos(secondTheta),
        y: secondR * Math.sin(secondTheta),
        r: secondR,
        theta: secondTheta,
        label: `S: ${seconds.toString().padStart(2, '0')}`
      },
      totalSeconds: hours * 3600 + minutes * 60 + seconds,
      spiralInfo: {
        turns: 4,
        maxRadius: a + b * maxTheta
      }
    };
  }

  private updateMetroClock(hours: number, minutes: number, seconds: number): void {
    // CORRECCIÓN: Calcular los próximos valores correctamente
    const nextSecond = seconds === 59 ? 0 : seconds + 1;
    const nextMinute = minutes === 59 ? 0 : minutes + 1;
    const nextHour = hours === 23 ? 0 : hours + 1;

    this.metroData = {
      lines: [
        {
          name: 'Línea A - Segundos',
          color: '#ef4444',
          stations: 60,
          currentStation: seconds,
          nextStation: nextSecond,
          progress: (seconds / 59) * 100
        },
        {
          name: 'Línea B - Minutos',
          color: '#3b82f6',
          stations: 60,
          currentStation: minutes,
          nextStation: nextMinute,
          progress: (minutes / 59) * 100
        },
        {
          name: 'Línea C - Horas',
          color: '#10b981',
          stations: 24,
          currentStation: hours,
          nextStation: nextHour,
          progress: (hours / 23) * 100
        }
      ],
      announcements: [
        `Próxima estación: ${nextSecond}`,
        `Próximo minuto: ${nextMinute}`,
        `Próxima hora: ${nextHour}`
      ]
    };
  }

  getSpiralPath(): string {
    if (!this.spiralData.points || this.spiralData.points.length === 0) {
      return '';
    }

    const points = this.spiralData.points;
    let path = `M ${points[0].x.toFixed(2)} ${points[0].y.toFixed(2)}`;
    
    for (let i = 1; i < points.length; i++) {
      const prev = points[i - 1];
      const curr = points[i];
      const controlX = (prev.x + curr.x) / 2;
      const controlY = (prev.y + curr.y) / 2;
      path += ` Q ${controlX.toFixed(2)} ${controlY.toFixed(2)} ${curr.x.toFixed(2)} ${curr.y.toFixed(2)}`;
    }
    
    return path;
  }

  getStationMarkers(totalStations: number, visibleStations: number): any[] {
    const markers = [];
    const step = totalStations / visibleStations;
    
    for (let i = 0; i <= visibleStations; i++) {
      const stationNumber = Math.floor(i * step);
      if (stationNumber < totalStations) {
        markers.push({
          number: stationNumber,
          position: (i / visibleStations) * 100
        });
      }
    }
    
    return markers;
  }

  getDigitalTime(): string {
    return this.time.toLocaleTimeString('es-ES', { 
      hour12: false,
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit'
    });
  }

  getHexColor(): string {
    const hours = this.time.getHours().toString(16).padStart(2, '0');
    const minutes = this.time.getMinutes().toString(16).padStart(2, '0');
    const seconds = this.time.getSeconds().toString(16).padStart(2, '0');
    return `#${hours}${minutes}${seconds}`.toUpperCase();
  }

  getBinaryMatrix(): string[][] {
    const hours = this.time.getHours().toString(2).padStart(6, '0');
    const minutes = this.time.getMinutes().toString(2).padStart(6, '0');
    const seconds = this.time.getSeconds().toString(2).padStart(6, '0');
    
    return [hours.split(''), minutes.split(''), seconds.split('')];
  }

  getCurrentDate(): string {
    return this.time.toLocaleDateString('es-ES', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  }
}