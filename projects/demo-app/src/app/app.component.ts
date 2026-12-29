import { DatePipe } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  OnInit,
  computed,
  inject,
  signal,
} from '@angular/core';
import {
  ButtonComponent,
  CardComponent,
  SelectComponent,
  SelectOption,
  TableAction,
  TableColumn,
  TableComponent,
} from 'ui-lib';
import {
  Character,
  Episode,
  Location,
  ResourceRecord,
  ResourceType,
  StatusFilter,
} from './models/rick-morty.models';
import { RickMortyExplorerService } from './services/rick-morty-explorer.service';

/**
 * Root explorer component demonstrating all four `ui-lib` components integrated
 * with the Rick and Morty API through {@link RickMortyExplorerService}.
 */
@Component({
  selector: 'app-root',
  standalone: true,
  imports: [
    DatePipe,
    ButtonComponent,
    CardComponent,
    SelectComponent,
    TableComponent,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './app.component.html',
  styleUrl: './app.component.css',
  host: {
    '(document:keydown.escape)': 'onEscape()',
  },
})
export class AppComponent implements OnInit {
  /** Signal-based explorer state service. */
  protected readonly explorer = inject(RickMortyExplorerService);

  /** Tracks whether the user clicked the detail card header (demonstrates `headerClicked`). */
  protected readonly detailHeaderPulse = signal<boolean>(false);

  /** Options for the resource `<ui-select>`. */
  protected readonly resourceOptions: SelectOption[] = [
    { label: 'Characters', value: 'characters' },
    { label: 'Episodes', value: 'episodes' },
    { label: 'Locations', value: 'locations' },
  ];

  /** Fixed options for the status filter `<ui-select>`. */
  protected readonly statusOptions: SelectOption[] = [
    { label: 'Alive', value: 'alive' },
    { label: 'Dead', value: 'dead' },
    { label: 'Unknown', value: 'unknown' },
  ];

  /** Strongly typed column definitions for Characters. */
  protected readonly characterColumns: TableColumn<Character>[] = [
    { key: 'name', header: 'Nombre' },
    { key: 'status', header: 'Estado' },
    { key: 'species', header: 'Especie' },
    { key: 'gender', header: 'Género' },
  ];

  /** Strongly typed column definitions for Episodes. */
  protected readonly episodeColumns: TableColumn<Episode>[] = [
    { key: 'episode', header: 'Código' },
    { key: 'name', header: 'Nombre' },
    { key: 'air_date', header: 'Fecha de emisión' },
  ];

  /** Strongly typed column definitions for Locations. */
  protected readonly locationColumns: TableColumn<Location>[] = [
    { key: 'name', header: 'Nombre' },
    { key: 'type', header: 'Tipo' },
    { key: 'dimension', header: 'Dimensión' },
  ];

  /** Human-readable empty state message contextualized to the active resource. */
  protected readonly emptyMessage = computed<string>(() => {
    const resource = this.explorer.activeResource();
    const status = this.explorer.statusFilter();
    if (resource === 'characters' && status) {
      return `No se encontraron personajes con status "${status}". Prueba con otro filtro.`;
    }
    return `No hay registros disponibles en ${resource} en este momento.`;
  });

  /** Currently bound resource value adapted for `<ui-select>`. */
  protected readonly selectedResourceValue = computed<string | null>(() =>
    this.explorer.activeResource(),
  );

  /** Currently bound status filter value adapted for `<ui-select>`. */
  protected readonly selectedStatusValue = computed<string | null>(() =>
    this.explorer.statusFilter(),
  );

  ngOnInit(): void {
    this.explorer.initialize();
  }

  /**
   * Handles resource selector changes and delegates state reset + fetch to the service.
   *
   * @param option - Selected resource option emitted by `<ui-select>`.
   */
  onResourceChange(option: SelectOption): void {
    if (this.isResourceType(option.value)) {
      this.explorer.changeResource(option.value);
    }
  }

  /**
   * Handles status filter changes including clearing back to `null`.
   *
   * @param value - Updated model value emitted by `<ui-select>`.
   */
  onStatusValueChange(value: string | null): void {
    if (value === null) {
      this.explorer.changeStatusFilter(null);
      return;
    }
    if (this.isStatusFilter(value)) {
      this.explorer.changeStatusFilter(value);
    }
  }

  /**
   * Routes row actions emitted by `<ui-table>` to the appropriate modal workflow.
   *
   * @param event - Action payload emitted by `<ui-table>`.
   */
  onTableAction(event: TableAction<ResourceRecord>): void {
    if (event.action === 'view') {
      this.detailHeaderPulse.set(false);
      this.explorer.openDetail(event.row);
      return;
    }
    this.explorer.requestDelete(event.row);
  }

  /**
   * Handles `<ui-card>` `headerClicked` output inside the detail modal.
   */
  onDetailHeaderClick(): void {
    this.detailHeaderPulse.update((current) => !current);
  }

  /**
   * Closes any open modal when the user presses `Escape`.
   */
  onEscape(): void {
    if (this.explorer.pendingDelete()) {
      this.explorer.cancelDelete();
    } else if (this.explorer.selectedRecord()) {
      this.explorer.closeDetail();
    }
  }

  /**
   * Type guard narrowing a {@link ResourceRecord} to {@link Character}.
   */
  protected isCharacter(record: ResourceRecord): record is Character {
    return 'species' in record;
  }

  /**
   * Type guard narrowing a {@link ResourceRecord} to {@link Episode}.
   */
  protected isEpisode(record: ResourceRecord): record is Episode {
    return 'air_date' in record;
  }

  /**
   * Type guard narrowing a {@link ResourceRecord} to {@link Location}.
   */
  protected isLocation(record: ResourceRecord): record is Location {
    return 'dimension' in record;
  }

  /**
   * Subtitle helper tailored to the selected record type inside the detail modal.
   */
  protected getDetailSubtitle(record: ResourceRecord): string {
    if (this.isCharacter(record)) {
      return `${record.species} · ${record.status}`;
    }
    if (this.isEpisode(record)) {
      return `${record.episode} · ${record.air_date}`;
    }
    return `${record.type} · ${record.dimension}`;
  }

  /**
   * Status badge Tailwind classes for character details.
   */
  protected getStatusBadgeClasses(status: Character['status']): string {
    switch (status) {
      case 'Alive':
        return 'bg-portal/20 text-portal-bright ring-1 ring-portal/50';
      case 'Dead':
        return 'bg-red-500/20 text-red-300 ring-1 ring-red-500/50';
      default:
        return 'bg-slate-600/30 text-slate-200 ring-1 ring-slate-400/40';
    }
  }

  private isResourceType(value: string): value is ResourceType {
    return value === 'characters' || value === 'episodes' || value === 'locations';
  }

  private isStatusFilter(value: string): value is StatusFilter {
    return value === 'alive' || value === 'dead' || value === 'unknown';
  }
}
