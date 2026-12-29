import {
  ChangeDetectionStrategy,
  Component,
  input,
  output,
} from '@angular/core';
import {
  TableAction,
  TableActionType,
  TableColumn,
} from '../../models/table.models';
import { ButtonComponent } from '../button/button.component';

/**
 * Generic, domain-agnostic data table component.
 *
 * Renders dynamic columns, supports skeleton loading, empty state, and error state,
 * and delegates `'view'` / `'delete'` row actions to the parent via {@link actionTriggered}.
 *
 * @typeParam T - Object shape of each row displayed by the table.
 */
@Component({
  selector: 'ui-table',
  standalone: true,
  imports: [ButtonComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="overflow-hidden rounded-2xl border border-space-700/80 bg-space-900/75 shadow-xl shadow-black/30">
      @if (errorMessage(); as error) {
        <div
          class="flex flex-col items-center justify-center gap-3 px-6 py-12 text-center"
          role="alert"
        >
          <div class="flex h-12 w-12 items-center justify-center rounded-full bg-red-500/15 text-red-400 ring-1 ring-red-500/40">
            <svg
              class="h-6 w-6"
              xmlns="http://www.w3.org/2000/svg"
              fill="none"
              viewBox="0 0 24 24"
              stroke-width="1.8"
              stroke="currentColor"
              aria-hidden="true"
            >
              <path
                stroke-linecap="round"
                stroke-linejoin="round"
                d="M12 9v3.75m9-.75a9 9 0 11-18 0 9 9 0 0118 0zm-9 3.75h.008v.008H12v-.008z"
              />
            </svg>
          </div>
          <p class="font-display text-base font-semibold text-red-300">
            Error al cargar los datos
          </p>
          <p class="max-w-md text-sm text-red-200/85">
            {{ error }}
          </p>
        </div>
      } @else {
        <div class="overflow-x-auto">
          <table class="min-w-full divide-y divide-space-700/80 text-left text-sm">
            <thead class="bg-space-800/90">
              <tr>
                @for (col of columns(); track col.key) {
                  <th
                    scope="col"
                    class="whitespace-nowrap px-5 py-3.5 text-xs font-semibold uppercase tracking-wider text-citadel-aqua"
                  >
                    {{ col.header }}
                  </th>
                }
                <th
                  scope="col"
                  class="whitespace-nowrap px-5 py-3.5 text-right text-xs font-semibold uppercase tracking-wider text-citadel-aqua"
                >
                  Acciones
                </th>
              </tr>
            </thead>

            <tbody class="divide-y divide-space-700/50">
              @if (loading()) {
                @for (skeleton of skeletonRows; track skeleton) {
                  <tr class="animate-pulse">
                    @for (col of columns(); track col.key) {
                      <td class="px-5 py-4">
                        <div class="h-4 w-3/4 rounded bg-space-700/80"></div>
                      </td>
                    }
                    <td class="px-5 py-4">
                      <div class="ml-auto flex justify-end gap-2">
                        <div class="h-7 w-16 rounded-lg bg-space-700/80"></div>
                        <div class="h-7 w-16 rounded-lg bg-space-700/60"></div>
                      </div>
                    </td>
                  </tr>
                }
              } @else if (rows().length === 0) {
                <tr>
                  <td
                    [attr.colspan]="columns().length + 1"
                    class="px-6 py-14 text-center"
                  >
                    <div class="flex flex-col items-center justify-center gap-3">
                      <div class="flex h-12 w-12 items-center justify-center rounded-full bg-space-800 text-portal/80 ring-1 ring-space-600">
                        <svg
                          class="h-6 w-6"
                          xmlns="http://www.w3.org/2000/svg"
                          fill="none"
                          viewBox="0 0 24 24"
                          stroke-width="1.6"
                          stroke="currentColor"
                          aria-hidden="true"
                        >
                          <path
                            stroke-linecap="round"
                            stroke-linejoin="round"
                            d="M21 21l-5.197-5.197m0 0A7.5 7.5 0 105.196 5.196a7.5 7.5 0 0010.607 10.607z"
                          />
                        </svg>
                      </div>
                      <p class="max-w-md text-sm text-slate-300">
                        {{ emptyMessage() }}
                      </p>
                    </div>
                  </td>
                </tr>
              } @else {
                @for (row of rows(); track $index) {
                  <tr class="transition-colors duration-150 hover:bg-space-800/60">
                    @for (col of columns(); track col.key) {
                      <td class="max-w-[260px] truncate px-5 py-3.5 text-slate-200">
                        {{ getCellValue(row, col.key) }}
                      </td>
                    }
                    <td class="whitespace-nowrap px-5 py-3.5 text-right">
                      <div class="inline-flex items-center justify-end gap-2">
                        <ui-button
                          label="Ver"
                          variant="secondary"
                          size="sm"
                          (clicked)="onAction('view', row)"
                        />
                        <ui-button
                          label="Eliminar"
                          variant="danger"
                          size="sm"
                          (clicked)="onAction('delete', row)"
                        />
                      </div>
                    </td>
                  </tr>
                }
              }
            </tbody>
          </table>
        </div>
      }
    </div>
  `,
})
export class TableComponent<T extends object> {
  /** Column descriptors defining header labels and row property keys. */
  readonly columns = input.required<TableColumn<T>[]>();

  /** Array of generic row records to display. */
  readonly rows = input<T[]>([]);

  /** Shows animated skeleton rows in place of data when `true`. */
  readonly loading = input<boolean>(false);

  /** Message shown when {@link rows} is empty and not loading. */
  readonly emptyMessage = input<string>('No se encontraron registros.');

  /** Network or runtime error message displayed visibly inside the table. */
  readonly errorMessage = input<string | null>(null);

  /** Emits `{ action, row }` whenever a row action button is triggered. */
  readonly actionTriggered = output<TableAction<T>>();

  /** Fixed placeholder row indexes used while rendering the skeleton state. */
  protected readonly skeletonRows: readonly number[] = [1, 2, 3, 4, 5, 6];

  /**
   * Formats a row cell value safely without assuming domain structure or using `any`.
   *
   * @param row - Current row object.
   * @param key - Column property key on `row`.
   * @returns Human-readable string representation for the table cell.
   */
  getCellValue(row: T, key: keyof T & string): string {
    const value: unknown = row[key];

    if (value === null || value === undefined || value === '') {
      return '—';
    }

    if (
      typeof value === 'string' ||
      typeof value === 'number' ||
      typeof value === 'boolean'
    ) {
      return String(value);
    }

    if (Array.isArray(value)) {
      return `${value.length} items`;
    }

    return String(value);
  }

  /**
   * Emits a row action payload through {@link actionTriggered}.
   *
   * @param action - Triggered action type (`'view'` or `'delete'`).
   * @param row - Row object associated with the button clicked.
   */
  onAction(action: TableActionType, row: T): void {
    this.actionTriggered.emit({ action, row });
  }
}
