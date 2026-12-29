/**
 * Column descriptor used by `<ui-table>` to render table headers and cell values.
 *
 * @typeParam T - Row object type rendered in the table.
 */
export interface TableColumn<T extends object = Record<string, unknown>> {
  /** Property key on each row item used to read the displayed cell value. */
  key: keyof T & string;
  /** Visible column header label. */
  header: string;
}

/**
 * Supported row action identifiers emitted by `<ui-table>`.
 */
export type TableActionType = 'view' | 'delete';

/**
 * Payload emitted by `<ui-table>` whenever a user triggers a row action.
 *
 * @typeParam T - Row object type associated with the triggered action.
 */
export interface TableAction<T = Record<string, unknown>> {
  /** Type of action triggered (`'view'` or `'delete'`). */
  action: TableActionType;
  /** Row data object on which the action was performed. */
  row: T;
}

