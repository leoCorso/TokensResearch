import { DestroyRef, inject, Injectable } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { fromEvent, merge, Subject, Subscription, switchMap, tap, timer } from 'rxjs';

const IDLE_SECONDS = 5;
const WARNING_SECONDS = 10;

@Injectable({
  providedIn: 'root',
})
export class InactivityService {
  public readonly onIdleWarning$ = new Subject<number>();
  public readonly onTimeout$ = new Subject<void>();
  private destroyRef = inject(DestroyRef);

  private mainSubscription : Subscription | null = null;
  private countDownSubscription: Subscription | null = null;

  private readonly activityEvents$ = merge(
    fromEvent(window, 'mousemove'),
    fromEvent(window, 'keydown'),
    fromEvent(window, 'mousedown'),
    fromEvent(window, 'touchstart'),
    fromEvent(window, 'scroll'),
  );

  public start(): void {
    this.mainSubscription = this.activityEvents$.pipe(
      tap(() => this.cancelCountdown()),
      switchMap(() => timer(IDLE_SECONDS * 1000)),
      takeUntilDestroyed(this.destroyRef),
    ).subscribe(() => this.startWarningCountdown());
  }
  public stop() {
    this.cancelCountdown();
    this.mainSubscription?.unsubscribe();
    this.mainSubscription = null;
  }
  private cancelCountdown(): void {
    if(this.countDownSubscription){
      this.countDownSubscription.unsubscribe();
      this.countDownSubscription = null;
    }
  }
  private startWarningCountdown(){
    let count = WARNING_SECONDS;
    this.countDownSubscription = timer(0, 1000).subscribe(() => {
      if (count <= 0) {
        this.onTimeout$.next();
        this.cancelCountdown();
        return;
      }
      this.onIdleWarning$.next(count--);
    });
  }
  public resetTime(){
    window.dispatchEvent(new Event('mousemove'));
  }
}
