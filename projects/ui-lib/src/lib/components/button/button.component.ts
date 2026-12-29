import {
  ChangeDetectionStrategy,
  Component,
  computed,
  input,
  output,
} from '@angular/core';
import { ButtonSize, ButtonVariant } from '../../models/button.models';

/**
 * Reusable action button with variant, size, disabled, and loading states.
 *
 * Uses Angular Signals API (`input()`, `output()`) and `OnPush` change detection.
 */
@Component({
  selector: 'ui-button',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <button
      type="button"
      [class]="buttonClasses()"
      [disabled]="isInteractionBlocked()"
      [attr.aria-busy]="loading() ? 'true' : null"
      [attr.aria-disabled]="isInteractionBlocked() ? 'true' : null"
      (click)="onClick()"
    >
      @if (loading()) {
        <svg
          class="h-4 w-4 animate-spin shrink-0"
          xmlns="http://www.w3.org/2000/svg"
          fill="none"
          viewBox="0 0 24 24"
          aria-hidden="true"
        >
          <circle
            class="opacity-25"
            cx="12"
            cy="12"
            r="10"
            stroke="currentColor"
            stroke-width="4"
          />
          <path
            class="opacity-90"
            fill="currentColor"
            d="M4 12a8 8 0 018-8v4a4 4 0 00-4 4H4z"
          />
        </svg>
      }
      <span class="truncate">{{ label() }}</span>
    </button>
  `,
})
export class ButtonComponent {
  /** Visible text rendered inside the button. */
  readonly label = input.required<string>();

  /** Visual style variant (`'primary'`, `'secondary'`, or `'danger'`). */
  readonly variant = input<ButtonVariant>('primary');

  /** Button sizing scale (`'sm'`, `'md'`, or `'lg'`). */
  readonly size = input<ButtonSize>('md');

  /** Disables user interaction when `true`. */
  readonly disabled = input<boolean>(false);

  /** Shows an inline spinner and blocks click emission when `true`. */
  readonly loading = input<boolean>(false);

  /** Emits when the button is clicked while neither `disabled` nor `loading`. */
  readonly clicked = output<void>();

  /** True whenever clicks should be prevented (`disabled` or `loading`). */
  protected readonly isInteractionBlocked = computed<boolean>(
    () => this.disabled() || this.loading(),
  );

  /** Computed Tailwind CSS classes reflecting current variant, size, and state. */
  protected readonly buttonClasses = computed<string>(() => {
    const base =
      'inline-flex items-center justify-center gap-2 rounded-lg font-medium transition-all duration-150 select-none ' +
      'focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-offset-space-950 ' +
      'disabled:cursor-not-allowed disabled:opacity-55';

    const sizeMap: Record<ButtonSize, string> = {
      sm: 'px-3 py-1.5 text-xs',
      md: 'px-4 py-2 text-sm',
      lg: 'px-5 py-2.5 text-base',
    };

    const variantMap: Record<ButtonVariant, string> = {
      primary:
        'bg-portal text-space-950 font-semibold shadow-sm ' +
        'hover:bg-portal-bright hover:shadow-portal active:scale-[0.98] ' +
        'focus-visible:ring-portal-bright disabled:hover:bg-portal disabled:hover:shadow-none',
      secondary:
        'bg-space-800 text-citadel-aqua border border-space-600 ' +
        'hover:bg-space-700 hover:border-citadel-cyan/70 hover:text-white active:scale-[0.98] ' +
        'focus-visible:ring-citadel-aqua disabled:hover:bg-space-800 disabled:hover:border-space-600',
      danger:
        'bg-red-500/15 text-red-300 border border-red-500/40 ' +
        'hover:bg-red-500/25 hover:border-red-400 hover:text-red-200 active:scale-[0.98] ' +
        'focus-visible:ring-red-400 disabled:hover:bg-red-500/15 disabled:hover:border-red-500/40',
    };

    return `${base} ${sizeMap[this.size()]} ${variantMap[this.variant()]}`;
  });

  /**
   * Handles native click events and emits {@link clicked} only when enabled and idle.
   */
  onClick(): void {
    if (this.isInteractionBlocked()) {
      return;
    }
    this.clicked.emit();
  }
}

