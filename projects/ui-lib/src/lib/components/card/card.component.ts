import {
  ChangeDetectionStrategy,
  Component,
  computed,
  input,
  output,
} from '@angular/core';
import { CardElevation } from '../../models/card.models';

/**
 * Container card with a clickable header, optional subtitle, elevation styles,
 * and content projection (`<ng-content>`) for arbitrary body content.
 */
@Component({
  selector: 'ui-card',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <article [class]="containerClasses()">
      <button
        type="button"
        class="w-full px-5 py-4 text-left border-b border-space-700/80 transition-colors hover:bg-space-800/70 focus:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-portal"
        (click)="onHeaderClick()"
      >
        <div class="flex items-start justify-between gap-3">
          <div class="min-w-0">
            <h3 class="font-display text-lg font-semibold text-slate-100 truncate">
              {{ title() }}
            </h3>
            @if (subtitle(); as sub) {
              <p class="mt-0.5 text-sm text-citadel-aqua/90 truncate">
                {{ sub }}
              </p>
            }
          </div>
          <span
            class="mt-1 inline-flex h-2.5 w-2.5 shrink-0 rounded-full bg-portal shadow-portal"
            aria-hidden="true"
          ></span>
        </div>
      </button>

      <div class="p-5">
        <ng-content />
      </div>
    </article>
  `,
})
export class CardComponent {
  /** Heading text displayed in the card header. */
  readonly title = input.required<string>();

  /** Optional secondary text rendered beneath the title. */
  readonly subtitle = input<string | null>(null);

  /** Visual container treatment (`'flat'`, `'raised'`, or `'outlined'`). */
  readonly elevation = input<CardElevation>('outlined');

  /** Emits whenever the user clicks or activates the card header. */
  readonly headerClicked = output<void>();

  /** Computed Tailwind CSS classes matching the active {@link elevation}. */
  protected readonly containerClasses = computed<string>(() => {
    const base = 'overflow-hidden rounded-2xl transition-all duration-200';

    const elevationMap: Record<CardElevation, string> = {
      flat: 'bg-space-900/60',
      raised:
        'bg-space-900/95 border border-space-700/60 shadow-2xl shadow-black/50 ring-1 ring-portal/15',
      outlined:
        'bg-space-900/80 border border-space-600/80 hover:border-citadel-cyan/50',
    };

    return `${base} ${elevationMap[this.elevation()]}`;
  });

  /**
   * Emits the {@link headerClicked} event when the header region is activated.
   */
  onHeaderClick(): void {
    this.headerClicked.emit();
  }
}

