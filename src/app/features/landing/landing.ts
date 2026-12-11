import { Component, OnDestroy, OnInit, computed, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import {
  LucideArrowRight,
  LucideBookMarked,
  LucideBookOpen,
  LucideCheckCircle2,
  LucideClipboardCheck,
  LucideClock,
  LucideLibrary,
  LucideSearch,
  LucideShieldCheck,
  LucideUsers,
} from '@lucide/angular';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-landing',
  standalone: true,
  imports: [
    RouterLink,
    LucideArrowRight,
    LucideBookMarked,
    LucideBookOpen,
    LucideCheckCircle2,
    LucideClipboardCheck,
    LucideClock,
    LucideLibrary,
    LucideSearch,
    LucideShieldCheck,
    LucideUsers,
  ],
  templateUrl: './landing.html',
})
export class Landing implements OnInit, OnDestroy {
  private readonly prefixText = 'Welcome to ';
  private readonly fullHeading = 'Welcome to Campus Library';
  private typingTimer: ReturnType<typeof setInterval> | null = null;

  readonly typedHeading = signal('');
  readonly isTypingDone = signal(false);

  readonly typedPrefix = computed(() =>
    this.typedHeading().slice(0, this.prefixText.length),
  );
  readonly typedHighlight = computed(() =>
    this.typedHeading().slice(this.prefixText.length),
  );

  constructor(private authService: AuthService) {}

  ngOnInit(): void {
    this.startTypingEffect();
  }

  ngOnDestroy(): void {
    this.clearTypingTimer();
  }

  private startTypingEffect(): void {
    let index = 0;
    this.typingTimer = setInterval(() => {
      index += 1;
      this.typedHeading.set(this.fullHeading.slice(0, index));

      if (index >= this.fullHeading.length) {
        this.isTypingDone.set(true);
        this.clearTypingTimer();
      }
    }, 65);
  }

  private clearTypingTimer(): void {
    if (this.typingTimer !== null) {
      clearInterval(this.typingTimer);
      this.typingTimer = null;
    }
  }

  isLoggedIn(): boolean {
    return this.authService.isLoggedIn();
  }

  getDashboardLink(): string {
    return this.authService.getUserRole() === 'ADMIN'
      ? '/admin/dashboard'
      : '/student/dashboard';
  }
}
