/**
 * Single selectable option item consumed by `<ui-select>`.
 */
export interface SelectOption {
  /** Human-readable text shown in the dropdown list. */
  label: string;
  /** Unique string value bound via `value` model signal. */
  value: string;
}

