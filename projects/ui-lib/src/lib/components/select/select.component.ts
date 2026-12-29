import {
  ChangeDetectionStrategy,
  Component,
  computed,
  input,
  model,
  output,
} from '@angular/core';
import { SelectOption } from '../../models/select.models';

let nextSelectId = 0;

/**
 * Accessible dropdown selector powered by Angular Signals (`input()`, `model()`, `output()`).
 *
 * Supports two-way binding via `[(value)]` and emits the complete {@link SelectOption}
 * object through {@link selectionChange} whenever the user picks an option.
 */
@Component({
  selector: 'ui-select',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="flex flex-col gap-1.5">
      @if (label()) {
        <label
          [for]="selectId"
          class="text-xs font-semibold uppercase tracking-wider text-slate-300"
        >
          {{ label() }}
        </label>
      }

      <div class="relative">
        @if (loading()) {
          <div
            class="flex h-10 w-full items-center gap-2 rounded-lg border border-space-700 bg-space-800/80 px-3"
            role="status"
            aria-live="polite"
          >
            <svg
              class="h-4 w-4 animate-spin text-portal shrink-0"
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
            <span class="h-3 w-2/3 animate-pulse rounded bg-space-600"></span>
          </div>
        } @else {
          <select
            [id]="selectId"
            [value]="value() ?? ''"
            [disabled]="isDisabled()"
            [attr.aria-label]="label() || placeholder()"
            (change)="onNativeChange($event)"
            class="h-10 w-full appearance-none rounded-lg border border-space-600 bg-space-800/90 pl-3.5 pr-10 text-sm text-slate-100 transition-colors
                   hover:border-citadel-cyan/70
                   focus:border-portal focus:outline-none focus:ring-2 focus:ring-portal/40
                   disabled:cursor-not-allowed disabled:border-space-700 disabled:bg-space-900/70 disabled:text-slate-500"
          >
            <option value="" class="bg-space-900 text-slate-400">
              {{ placeholder() }}
            </option>
            @for (option of options(); track option.value) {
              <option
                [value]="option.value"
                [selected]="option.value === value()"
                class="bg-space-900 text-slate-100"
              >
                {{ option.label }}
              </option>
            }
          </select>

          <svg
            class="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 20 20"
            fill="currentColor"
            aria-hidden="true"
          >
            <path
              fill-rule="evenodd"
              d="M5.23 7.21a.75.75 0 011.06.02L10 11.168l3.71-3.938a.75.75 0 111.08 1.04l-4.25 4.5a.75.75 0 01-1.08 0l-4.25-4.5a.75.75 0 01.02-1.06z"
              clip-rule="evenodd"
            />
          </svg>
        }
      </div>
    </div>
  `,
})
export class SelectComponent {
  /** Unique element id linking the visible label and native select control. */
  protected readonly selectId = `ui-select-${++nextSelectId}`;

  /** Selectable list of `{ label, value }` options. */
  readonly options = input<SelectOption[]>([]);

  /** Visible label displayed above the select element. */
  readonly label = input<string>('');

  /** Placeholder text shown when `value` is `null` or empty. */
  readonly placeholder = input<string>('Selecciona una opción');

  /** Displays a skeleton/spinner state and disables interaction when `true`. */
  readonly loading = input<boolean>(false);

  /** Disables the select control when `true`. */
  readonly disabled = input<boolean>(false);

  /** Two-way bound value representing the currently selected option's `value`. */
  readonly value = model<string | null>(null);

  /** Emits the full {@link SelectOption} object when the user selects an option. */
  readonly selectionChange = output<SelectOption>();

  /** Effective disabled state combining `disabled` and `loading`. */
  protected readonly isDisabled = computed<boolean>(
    () => this.disabled() || this.loading(),
  );

  /**
   * Synchronizes the native `<select>` change event with {@link value} and emits
   * the matching {@link SelectOption} via {@link selectionChange}.
   *
   * @param event - Native DOM change event fired by `<select>`.
   */
  onNativeChange(event: Event): void {
    const target = event.target as HTMLSelectElement;
    const rawValue = target.value;

    if (!rawValue) {
      this.value.set(null);
      return;
    }

    const selected = this.options().find((opt) => opt.value === rawValue);
    if (!selected) {
      this.value.set(null);
      return;
    }

    this.value.set(selected.value);
    this.selectionChange.emit(selected);
  }
}
