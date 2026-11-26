import { Component, OnInit } from '@angular/core';
import { MediaService } from '../../core/service/media.service';
import { ArtistService } from '../../core/service/artist.service';
import { AlbumService } from '../../core/service/album.service';
import { CreditService, Credit } from '../../core/service/credit.service';
import { MessageService, ConfirmationService } from 'primeng/api';
import { Subject } from 'rxjs';
import { debounceTime, distinctUntilChanged, switchMap } from 'rxjs/operators';

@Component({
    selector: 'app-media-list',
    templateUrl: './media-list.component.html',
    styleUrls: ['./media-list.component.scss'],
    providers: [MessageService, ConfirmationService]
})
export class MediaListComponent implements OnInit {
    mediaList: any[] = [];
    totalRecords: number = 0;
    loading: boolean = true;
    rows: number = 10;
    first: number = 0;
    searchQuery: string = '';
    viewMode: 'list' | 'grid' = 'list';

    // Filters
    selectedMediaType: string | null = null;
    selectedArtistId: number | null = null;
    selectedAlbumId: number | null = null;
    selectedVisibility: string | null = null;
    selectedStatus: string | null = null;
    selectedPodcast: boolean | null = null;
    selectedKaraoke: boolean | null = null;
    showAdvancedFilters: boolean = false;

    mediaTypeOptions: any[] = [
        { label: 'All Types', value: null },
        { label: 'Audio', value: 'AUDIO' },
        { label: 'Video', value: 'VIDEO' }
    ];

    visibilityFilterOptions: any[] = [
        { label: 'All Visibility', value: null },
        { label: 'Public', value: 'PUBLIC' },
        { label: 'Private', value: 'PRIVATE' },
        { label: 'Unlisted', value: 'UNLISTED' }
    ];

    statusFilterOptions: any[] = [
        { label: 'All Statuses', value: null },
        { label: 'Ready', value: 'READY' },
        { label: 'Processing', value: 'PROCESSING' },
        { label: 'Uploading', value: 'UPLOADING' },
        { label: 'Failed', value: 'FAILED' }
    ];

    podcastFilterOptions: any[] = [
        { label: 'All', value: null },
        { label: 'Podcasts only', value: true },
        { label: 'Non-podcasts', value: false }
    ];

    karaokeFilterOptions: any[] = [
        { label: 'All', value: null },
        { label: 'Karaoke only', value: true },
        { label: 'Non-karaoke', value: false }
    ];

    mediaDialog: boolean = false;
    previewDialog: boolean = false;
    selectedMedia: any = {};
    selectedMediaForPreview: any = null;
    savingMedia: boolean = false;

    // Artists and Albums for dropdowns
    artistsList: any[] = [];
    albumsList: any[] = [];

    // Credits for dropdowns
    composersList: Credit[] = [];
    lyricistsList: Credit[] = [];
    producersList: Credit[] = [];

    // File upload state
    newThumbnailFile: File | null = null;
    newLyricsFile: File | null = null;

    visibilityOptions: any[] = [
        { label: 'Private', value: 'PRIVATE' },
        { label: 'Unlisted', value: 'UNLISTED' },
        { label: 'Public', value: 'PUBLIC' }
    ];

    constructor(
        private mediaService: MediaService,
        private artistService: ArtistService,
        private albumService: AlbumService,
        private creditService: CreditService,
        private messageService: MessageService,
        private confirmationService: ConfirmationService
    ) { }

    ngOnInit(): void {
        this.loadMedia(0, this.rows);
        this.loadArtistsAndAlbums();
        this.loadCredits();
    }

    loadCredits(): void {
        // Load composers
        this.creditService.getAllComposers().subscribe({
            next: (data) => {
                this.composersList = data || [];
            },
            error: () => {
                console.error('Failed to load composers');
            }
        });

        // Load lyricists
        this.creditService.getAllLyricists().subscribe({
            next: (data) => {
                this.lyricistsList = data || [];
            },
            error: () => {
                console.error('Failed to load lyricists');
            }
        });

        // Load producers
        this.creditService.getAllProducers().subscribe({
            next: (data) => {
                this.producersList = data || [];
            },
            error: () => {
                console.error('Failed to load producers');
            }
        });
    }

    loadArtistsAndAlbums(): void {
        // Load artists
        this.artistService.getArtists(0, 100).subscribe({
            next: (data) => {
                this.artistsList = data.content || [];
            },
            error: () => {
                console.error('Failed to load artists');
            }
        });

        // Load albums
        this.albumService.getAlbums(0, 100).subscribe({
            next: (data) => {
                this.albumsList = data.content || [];
            },
            error: () => {
                console.error('Failed to load albums');
            }
        });
    }

    // ==================== Server-Side Search for Dropdowns ====================

    onArtistFilter(event: any): void {
        const query = event.filter?.trim();
        if (!query) {
            // Reset to initial list when filter is cleared
            this.loadArtistsAndAlbumsArtistsOnly();
            return;
        }
        this.artistService.getArtists(0, 50, query).subscribe({
            next: (data) => {
                this.artistsList = data.content || [];
            },
            error: () => {
                console.error('Failed to search artists');
            }
        });
    }

    onAlbumFilter(event: any): void {
        const query = event.filter?.trim();
        if (!query) {
            this.loadArtistsAndAlbumsAlbumsOnly();
            return;
        }
        this.albumService.getAlbums(0, 50, query).subscribe({
            next: (data) => {
                this.albumsList = data.content || [];
            },
            error: () => {
                console.error('Failed to search albums');
            }
        });
    }

    onComposerFilter(event: any): void {
        const query = event.filter?.trim();
        if (!query) {
            this.loadCreditsComposersOnly();
            return;
        }
        this.creditService.getCredits(0, 50, 'COMPOSER', query).subscribe({
            next: (data) => {
                this.composersList = data.content || [];
            },
            error: () => {
                console.error('Failed to search composers');
            }
        });
    }

    onLyricistFilter(event: any): void {
        const query = event.filter?.trim();
        if (!query) {
            this.loadCreditsLyricistsOnly();
            return;
        }
        this.creditService.getCredits(0, 50, 'LYRICIST', query).subscribe({
            next: (data) => {
                this.lyricistsList = data.content || [];
            },
            error: () => {
                console.error('Failed to search lyricists');
            }
        });
    }

    onProducerFilter(event: any): void {
        const query = event.filter?.trim();
        if (!query) {
            this.loadCreditsProducersOnly();
            return;
        }
        this.creditService.getCredits(0, 50, 'PRODUCER', query).subscribe({
            next: (data) => {
                this.producersList = data.content || [];
            },
            error: () => {
                console.error('Failed to search producers');
            }
        });
    }

    private loadArtistsAndAlbumsArtistsOnly(): void {
        this.artistService.getArtists(0, 100).subscribe({
            next: (data) => { this.artistsList = data.content || []; },
            error: () => { console.error('Failed to load artists'); }
        });
    }

    private loadArtistsAndAlbumsAlbumsOnly(): void {
        this.albumService.getAlbums(0, 100).subscribe({
            next: (data) => { this.albumsList = data.content || []; },
            error: () => { console.error('Failed to load albums'); }
        });
    }

    private loadCreditsComposersOnly(): void {
        this.creditService.getAllComposers().subscribe({
            next: (data) => { this.composersList = data || []; },
            error: () => { console.error('Failed to load composers'); }
        });
    }

    private loadCreditsLyricistsOnly(): void {
        this.creditService.getAllLyricists().subscribe({
            next: (data) => { this.lyricistsList = data || []; },
            error: () => { console.error('Failed to load lyricists'); }
        });
    }

    private loadCreditsProducersOnly(): void {
        this.creditService.getAllProducers().subscribe({
            next: (data) => { this.producersList = data || []; },
            error: () => { console.error('Failed to load producers'); }
        });
    }

    previewMedia(media: any) {
        console.log('[MediaList] Preview media:', media);
        console.log('[MediaList] lyricsUrl:', media.lyricsUrl);
        this.selectedMediaForPreview = { ...media };
        this.previewDialog = true;
    }

    closePreview() {
        this.previewDialog = false;
        this.selectedMediaForPreview = null;
    }

    loadMedia(page: number, size: number) {
        this.loading = true;
        const filters: any = {};
        if (this.selectedMediaType) {
            filters.mediaType = this.selectedMediaType;
        }
        if (this.selectedArtistId) {
            filters.artistId = this.selectedArtistId;
        }
        if (this.selectedAlbumId) {
            filters.albumId = this.selectedAlbumId;
        }
        if (this.selectedVisibility) {
            filters.visibility = this.selectedVisibility;
        }
        if (this.selectedStatus) {
            filters.status = this.selectedStatus;
        }
        if (this.selectedPodcast !== null) {
            filters.podcast = this.selectedPodcast;
        }
        if (this.selectedKaraoke !== null) {
            filters.karaoke = this.selectedKaraoke;
        }
        this.mediaService.getMediaList(page, size, this.searchQuery, filters).subscribe({
            next: (data) => {
                this.mediaList = data.content;
                this.totalRecords = data.totalElements;
                this.loading = false;
            },
            error: (err) => {
                this.messageService.add({ severity: 'error', summary: 'Error', detail: 'Failed to load media list' });
                this.loading = false;
                console.error(err);
            }
        });
    }

    onPageChange(event: any) {
        const page = event.page !== undefined ? event.page : (event.first / event.rows);
        this.loadMedia(page, event.rows);
    }

    onSearch() {
        this.loadMedia(0, this.rows);
    }

    onFilterChange() {
        this.first = 0;
        this.loadMedia(0, this.rows);
    }

    clearFilters() {
        this.searchQuery = '';
        this.selectedMediaType = null;
        this.selectedArtistId = null;
        this.selectedAlbumId = null;
        this.selectedVisibility = null;
        this.selectedStatus = null;
        this.selectedPodcast = null;
        this.selectedKaraoke = null;
        this.first = 0;
        this.loadMedia(0, this.rows);
    }

    get hasActiveFilters(): boolean {
        return !!(this.searchQuery || this.selectedMediaType || this.selectedArtistId ||
            this.selectedAlbumId || this.selectedVisibility || this.selectedStatus ||
            this.selectedPodcast !== null || this.selectedKaraoke !== null);
    }

    get activeFilterCount(): number {
        let count = 0;
        if (this.searchQuery) count++;
        if (this.selectedMediaType) count++;
        if (this.selectedArtistId) count++;
        if (this.selectedAlbumId) count++;
        if (this.selectedVisibility) count++;
        if (this.selectedStatus) count++;
        if (this.selectedPodcast !== null) count++;
        if (this.selectedKaraoke !== null) count++;
        return count;
    }

    editMedia(media: any) {
        this.selectedMedia = {
            ...media,
            artistId: media.artist?.id || null,
            albumId: media.album?.id || null,
            subArtistIds: media.subArtists?.map((a: any) => a.id) || [],
            composerId: media.composer?.id || null,
            lyricistId: media.lyricist?.id || null,
            producerId: media.producer?.id || null,
            releaseDate: media.releaseDate ? new Date(media.releaseDate) : null,
            podcast: media.podcast || false,
            karaoke: media.karaoke || false,
            keywords: media.keywords || ''
        };
        this.newThumbnailFile = null;
        this.newLyricsFile = null;
        this.mediaDialog = true;
    }

    deleteMedia(media: any) {
        this.confirmationService.confirm({
            message: `Are you sure you want to delete "${media.title}"? This will also delete all associated files from storage.`,
            header: 'Confirm Delete',
            icon: 'pi pi-exclamation-triangle',
            acceptButtonStyleClass: 'p-button-danger',
            accept: () => {
                this.mediaService.deleteMedia(media.id).subscribe({
                    next: () => {
                        this.messageService.add({ severity: 'success', summary: 'Success', detail: 'Media and associated files deleted' });
                        this.loadMedia(0, this.rows);
                    },
                    error: (err) => {
                        this.messageService.add({ severity: 'error', summary: 'Error', detail: 'Failed to delete media' });
                        console.error(err);
                    }
                });
            }
        });
    }

    hideDialog() {
        this.mediaDialog = false;
        this.newThumbnailFile = null;
        this.newLyricsFile = null;
    }

    onThumbnailSelect(event: any): void {
        const file = event.files?.[0];
        if (file) {
            this.newThumbnailFile = file;
        }
    }

    clearThumbnail(): void {
        this.newThumbnailFile = null;
    }

    onLyricsSelect(event: any): void {
        const file = event.files?.[0];
        if (file) {
            this.newLyricsFile = file;
        }
    }

    clearLyrics(): void {
        this.newLyricsFile = null;
    }

    saveMedia() {
        this.savingMedia = true;

        // Check if we need to upload files
        const hasFiles = this.newThumbnailFile || this.newLyricsFile;
        const hasRelationshipChanges = this.selectedMedia.artistId !== undefined || this.selectedMedia.albumId !== undefined;
        const hasCreditsChanges = this.selectedMedia.composerId !== undefined ||
                                  this.selectedMedia.lyricistId !== undefined ||
                                  this.selectedMedia.producerId !== undefined;
        const hasSubArtists = this.selectedMedia.subArtistIds && this.selectedMedia.subArtistIds.length > 0;
        const hasReleaseDate = this.selectedMedia.releaseDate !== undefined;
        const hasPodcast = this.selectedMedia.podcast !== undefined;
        const hasKaraoke = this.selectedMedia.karaoke !== undefined;

        if (hasFiles || hasRelationshipChanges || hasCreditsChanges || hasSubArtists || hasReleaseDate || hasPodcast || hasKaraoke) {
            // Use the new multipart endpoint
            const formData = new FormData();
            formData.append('title', this.selectedMedia.title);
            formData.append('description', this.selectedMedia.description || '');
            formData.append('visibility', this.selectedMedia.visibility);

            if (this.selectedMedia.artistId !== undefined) {
                formData.append('artistId', this.selectedMedia.artistId?.toString() || '0');
            }
            if (this.selectedMedia.albumId !== undefined) {
                formData.append('albumId', this.selectedMedia.albumId?.toString() || '0');
            }

            // Sub-artists (featuring artists)
            if (this.selectedMedia.subArtistIds && this.selectedMedia.subArtistIds.length > 0) {
                this.selectedMedia.subArtistIds.forEach((id: number) => {
                    formData.append('subArtistIds', id.toString());
                });
            }

            // Composer/Lyricist/Producer credits (as credit IDs)
            if (this.selectedMedia.composerId !== undefined) {
                formData.append('composerId', this.selectedMedia.composerId?.toString() || '0');
            }
            if (this.selectedMedia.lyricistId !== undefined) {
                formData.append('lyricistId', this.selectedMedia.lyricistId?.toString() || '0');
            }
            if (this.selectedMedia.producerId !== undefined) {
                formData.append('producerId', this.selectedMedia.producerId?.toString() || '0');
            }

            // Release date
            if (this.selectedMedia.releaseDate) {
                const date = new Date(this.selectedMedia.releaseDate);
                formData.append('releaseDate', date.toISOString().split('T')[0]);
            }

            // Podcast flag
            if (this.selectedMedia.podcast !== undefined) {
                formData.append('podcast', this.selectedMedia.podcast.toString());
            }

            // Karaoke flag
            if (this.selectedMedia.karaoke !== undefined) {
                formData.append('karaoke', this.selectedMedia.karaoke.toString());
            }

            // Keywords
            if (this.selectedMedia.keywords !== undefined) {
                formData.append('keywords', this.selectedMedia.keywords || '');
            }

            if (this.newThumbnailFile) {
                formData.append('thumbnail', this.newThumbnailFile);
            }
            if (this.newLyricsFile) {
                formData.append('lyrics', this.newLyricsFile);
            }

            this.mediaService.updateMediaWithFiles(this.selectedMedia.id, formData).subscribe({
                next: () => {
                    this.messageService.add({ severity: 'success', summary: 'Success', detail: 'Media updated successfully' });
                    this.loadMedia(0, this.rows);
                    this.hideDialog();
                    this.savingMedia = false;
                },
                error: (err) => {
                    this.messageService.add({ severity: 'error', summary: 'Error', detail: 'Failed to update media' });
                    console.error(err);
                    this.savingMedia = false;
                }
            });
        } else {
            // Use the simple PUT endpoint
            const payload = {
                title: this.selectedMedia.title,
                description: this.selectedMedia.description,
                visibility: this.selectedMedia.visibility,
                keywords: this.selectedMedia.keywords
            };

            this.mediaService.updateMedia(this.selectedMedia.id, payload).subscribe({
                next: () => {
                    this.messageService.add({ severity: 'success', summary: 'Success', detail: 'Media updated' });
                    this.loadMedia(0, this.rows);
                    this.hideDialog();
                    this.savingMedia = false;
                },
                error: (err) => {
                    this.messageService.add({ severity: 'error', summary: 'Error', detail: 'Failed to update media' });
                    console.error(err);
                    this.savingMedia = false;
                }
            });
        }
    }
}
