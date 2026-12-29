import { HttpClient, HttpErrorResponse, HttpParams } from '@angular/common/http';
import { Injectable, computed, inject, signal } from '@angular/core';
import { Subscription } from 'rxjs';
import {
  ApiResponse,
  Character,
  Episode,
  Location,
  ResourceRecord,
  ResourceType,
  StatusFilter,
} from '../models/rick-morty.models';

const API_BASE_URL = 'https://rickandmortyapi.com/api';

const RESOURCE_ENDPOINTS: Record<ResourceType, string> = {
  characters: 'character',
  episodes: 'episode',
  locations: 'location',
};

/**
 * Signal-based state service coordinating all Rick and Morty API requests
 * and explorer flow state (`activeResource`, `statusFilter`, records, `loading`, `error`).
 *
 * Components consume read-only signals and invoke service methods; no HTTP calls
 * occur directly inside components.
 */
@Injectable({ providedIn: 'root' })
export class RickMortyExplorerService {
  private readonly http = inject(HttpClient);
  private activeRequest?: Subscription;

  private readonly _activeResource = signal<ResourceType>('characters');
  private readonly _statusFilter = signal<StatusFilter | null>(null);
  private readonly _characters = signal<Character[]>([]);
  private readonly _episodes = signal<Episode[]>([]);
  private readonly _locations = signal<Location[]>([]);
  private readonly _totalCount = signal<number>(0);
  private readonly _loading = signal<boolean>(false);
  private readonly _error = signal<string | null>(null);
  private readonly _selectedRecord = signal<ResourceRecord | null>(null);
  private readonly _pendingDelete = signal<ResourceRecord | null>(null);
  private readonly _feedbackMessage = signal<string | null>(null);

  /** Currently selected API resource (`'characters'`, `'episodes'`, or `'locations'`). */
  readonly activeResource = this._activeResource.asReadonly();

  /** Currently selected character status filter, or `null` when unfiltered. */
  readonly statusFilter = this._statusFilter.asReadonly();

  /** Loaded character rows for the active query. */
  readonly characters = this._characters.asReadonly();

  /** Loaded episode rows for the active query. */
  readonly episodes = this._episodes.asReadonly();

  /** Loaded location rows for the active query. */
  readonly locations = this._locations.asReadonly();

  /** Total matching items reported by the API (`info.count`). */
  readonly totalCount = this._totalCount.asReadonly();

  /** True while an API request is in flight. */
  readonly loading = this._loading.asReadonly();

  /** Visible network/server error message, or `null` when healthy. */
  readonly error = this._error.asReadonly();

  /** Record currently opened in the detail modal, or `null`. */
  readonly selectedRecord = this._selectedRecord.asReadonly();

  /** Record awaiting confirmation in the delete modal, or `null`. */
  readonly pendingDelete = this._pendingDelete.asReadonly();

  /** Transient user feedback message displayed after confirmed actions. */
  readonly feedbackMessage = this._feedbackMessage.asReadonly();

  /** Whether the active resource supports filtering by `status` on the API. */
  readonly isStatusFilterSupported = computed<boolean>(
    () => this._activeResource() === 'characters',
  );

  /** Formatted active API endpoint string for display inside the UI. */
  readonly activeEndpointDisplay = computed<string>(() => {
    const resourcePath = RESOURCE_ENDPOINTS[this._activeResource()];
    const status = this._statusFilter();
    if (this._activeResource() === 'characters' && status) {
      return `GET /api/${resourcePath}?status=${status}`;
    }
    return `GET /api/${resourcePath}`;
  });

  /** Count of rows currently rendered in the table for the active resource. */
  readonly visibleRowCount = computed<number>(() => {
    switch (this._activeResource()) {
      case 'characters':
        return this._characters().length;
      case 'episodes':
        return this._episodes().length;
      case 'locations':
        return this._locations().length;
    }
  });

  /**
   * Loads the initial resource (`characters`) on application startup.
   */
  initialize(): void {
    this.fetchActiveResource();
  }

  /**
   * Switches the active resource, resets the status filter to `null`,
   * closes any open modal, and triggers a fresh request.
   *
   * @param resource - Resource type to activate.
   */
  changeResource(resource: ResourceType): void {
    if (this._activeResource() === resource && !this._error()) {
      return;
    }
    this._activeResource.set(resource);
    this._statusFilter.set(null);
    this._selectedRecord.set(null);
    this._pendingDelete.set(null);
    this._feedbackMessage.set(null);
    this.fetchActiveResource();
  }

  /**
   * Updates the status filter and triggers a new request for the active resource.
   *
   * @param status - Status filter value or `null` to clear filtering.
   */
  changeStatusFilter(status: StatusFilter | null): void {
    this._statusFilter.set(status);
    this._feedbackMessage.set(null);
    this.fetchActiveResource();
  }

  /**
   * Re-fetches the currently selected resource and filter from the API.
   */
  reload(): void {
    this._feedbackMessage.set(null);
    this.fetchActiveResource();
  }

  /**
   * Opens the detail modal for the chosen record.
   *
   * @param record - Row selected via the table's `'view'` action.
   */
  openDetail(record: ResourceRecord): void {
    this._selectedRecord.set(record);
  }

  /**
   * Closes the detail modal.
   */
  closeDetail(): void {
    this._selectedRecord.set(null);
  }

  /**
   * Opens the delete confirmation modal for the chosen record.
   *
   * @param record - Row selected via the table's `'delete'` action.
   */
  requestDelete(record: ResourceRecord): void {
    this._pendingDelete.set(record);
  }

  /**
   * Cancels the pending delete confirmation modal.
   */
  cancelDelete(): void {
    this._pendingDelete.set(null);
  }

  /**
   * Confirms deletion locally (since the public Rick and Morty API is read-only)
   * and updates the feedback banner describing the emitted `'delete'` action.
   */
  confirmDelete(): void {
    const target = this._pendingDelete();
    if (!target) {
      return;
    }

    switch (this._activeResource()) {
      case 'characters':
        this._characters.update((list) => list.filter((item) => item.id !== target.id));
        break;
      case 'episodes':
        this._episodes.update((list) => list.filter((item) => item.id !== target.id));
        break;
      case 'locations':
        this._locations.update((list) => list.filter((item) => item.id !== target.id));
        break;
    }

    if (this._selectedRecord()?.id === target.id) {
      this._selectedRecord.set(null);
    }

    this._pendingDelete.set(null);
    this._feedbackMessage.set(
      `Acción "delete" emitida y confirmada para "${target.name}" (eliminado del estado local; la API pública es de solo lectura).`,
    );
  }

  /**
   * Dismisses the transient feedback banner.
   */
  dismissFeedback(): void {
    this._feedbackMessage.set(null);
  }

  /**
   * Executes the HTTP request for the active resource while cancelling any stale
   * in-flight request to avoid race conditions.
   */
  private fetchActiveResource(): void {
    this.activeRequest?.unsubscribe();

    const resource = this._activeResource();
    const status = this._statusFilter();
    const endpoint = `${API_BASE_URL}/${RESOURCE_ENDPOINTS[resource]}`;

    let params = new HttpParams();
    if (resource === 'characters' && status) {
      params = params.set('status', status);
    }

    this._loading.set(true);
    this._error.set(null);

    if (resource === 'characters') {
      this.activeRequest = this.http
        .get<ApiResponse<Character>>(endpoint, { params })
        .subscribe({
          next: (response) => {
            this._characters.set(response.results);
            this._totalCount.set(response.info.count);
            this._loading.set(false);
          },
          error: (err: HttpErrorResponse) => this.handleRequestError(err, 'characters'),
        });
      return;
    }

    if (resource === 'episodes') {
      this.activeRequest = this.http
        .get<ApiResponse<Episode>>(endpoint, { params })
        .subscribe({
          next: (response) => {
            this._episodes.set(response.results);
            this._totalCount.set(response.info.count);
            this._loading.set(false);
          },
          error: (err: HttpErrorResponse) => this.handleRequestError(err, 'episodes'),
        });
      return;
    }

    this.activeRequest = this.http
      .get<ApiResponse<Location>>(endpoint, { params })
      .subscribe({
        next: (response) => {
          this._locations.set(response.results);
          this._totalCount.set(response.info.count);
          this._loading.set(false);
        },
        error: (err: HttpErrorResponse) => this.handleRequestError(err, 'locations'),
      });
  }

  /**
   * Normalizes API errors so HTTP 404 renders the empty state instead of a fatal error.
   */
  private handleRequestError(err: HttpErrorResponse, resource: ResourceType): void {
    this._loading.set(false);
    this._totalCount.set(0);

    if (resource === 'characters') {
      this._characters.set([]);
    } else if (resource === 'episodes') {
      this._episodes.set([]);
    } else {
      this._locations.set([]);
    }

    if (err.status === 404) {
      this._error.set(null);
      return;
    }

    this._error.set(
      'No se pudo conectar con la Rick and Morty API. Verifica tu conexión e intenta nuevamente.',
    );
  }
}

