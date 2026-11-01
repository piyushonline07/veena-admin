import { Component, OnInit } from '@angular/core';
import { CompetitionService, Competition } from '../../core/service/competition.service';
import { MessageService, ConfirmationService } from 'primeng/api';

@Component({
  selector: 'app-competition',
  templateUrl: './competition.component.html',
  styleUrls: ['./competition.component.scss'],
  providers: [MessageService, ConfirmationService]
})
export class CompetitionComponent implements OnInit {
  competitions: Competition[] = [];
  isLoading = false;

  // Create dialog
  showCreateDialog = false;
  createTitle = '';
  createDescription = '';
  createPrize = '';
  createPrizeValue: number | null = null;
  createStartDate: Date = new Date();
  createEndDate: Date = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000);
  createBannerImage: File | null = null;
  createBannerImagePreview: string | null = null;
  createPrizeImage: File | null = null;
  createPrizeImagePreview: string | null = null;
  isCreating = false;

  // Edit dialog
  showEditDialog = false;
  editItem: Competition | null = null;
  editTitle = '';
  editDescription = '';
  editPrize = '';
  editPrizeValue: number | null = null;
  editStartDate: Date = new Date();
  editEndDate: Date = new Date();
  editIsActive = true;
  editBannerImage: File | null = null;
  editBannerImagePreview: string | null = null;
  editPrizeImage: File | null = null;
  editPrizeImagePreview: string | null = null;
  isSavingEdit = false;

  constructor(
    private competitionService: CompetitionService,
    private messageService: MessageService,
    private confirmationService: ConfirmationService
  ) {}

  ngOnInit(): void {
    this.loadAll();
  }

  loadAll(): void {
    this.isLoading = true;
    this.competitionService.getAll().subscribe({
      next: (data) => {
        this.competitions = data;
        this.isLoading = false;
      },
      error: () => {
        this.messageService.add({ severity: 'error', summary: 'Error', detail: 'Failed to load competitions' });
        this.isLoading = false;
      }
    });
  }

  // ───── Stats ─────

  get ongoingCount(): number {
    return this.competitions.filter(c => c.status === 'ONGOING').length;
  }

  get upcomingCount(): number {
    return this.competitions.filter(c => c.status === 'UPCOMING').length;
  }

  get endedCount(): number {
    return this.competitions.filter(c => c.status === 'ENDED').length;
  }

  // ───── Create Dialog ─────

  openCreateDialog(): void {
    this.createTitle = '';
    this.createDescription = '';
    this.createPrize = '';
    this.createPrizeValue = null;
    this.createStartDate = new Date();
    this.createEndDate = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000);
    this.createBannerImage = null;
    this.createBannerImagePreview = null;
    this.createPrizeImage = null;
    this.createPrizeImagePreview = null;
    this.showCreateDialog = true;
  }

  onCreateBannerSelected(event: any): void {
    const file = event.files?.[0] || event.target?.files?.[0];
    if (file) {
      this.createBannerImage = file;
      const reader = new FileReader();
      reader.onload = (e: any) => this.createBannerImagePreview = e.target.result;
      reader.readAsDataURL(file);
    }
  }

  removeCreateBanner(): void {
    this.createBannerImage = null;
    this.createBannerImagePreview = null;
  }

  onCreatePrizeImageSelected(event: any): void {
    const file = event.files?.[0] || event.target?.files?.[0];
    if (file) {
      this.createPrizeImage = file;
      const reader = new FileReader();
      reader.onload = (e: any) => this.createPrizeImagePreview = e.target.result;
      reader.readAsDataURL(file);
    }
  }

  removeCreatePrizeImage(): void {
    this.createPrizeImage = null;
    this.createPrizeImagePreview = null;
  }

  createCompetition(): void {
    if (!this.createTitle?.trim()) {
      this.messageService.add({ severity: 'warn', summary: 'Required', detail: 'Please enter a competition title' });
      return;
    }

    this.isCreating = true;
    const formData = new FormData();
    formData.append('title', this.createTitle.trim());
    if (this.createDescription?.trim()) {
      formData.append('description', this.createDescription.trim());
    }
    if (this.createPrize?.trim()) {
      formData.append('prize', this.createPrize.trim());
    }
    if (this.createPrizeValue != null) {
      formData.append('prizeValue', this.createPrizeValue.toString());
    }
    formData.append('startDate', this.formatDate(this.createStartDate));
    formData.append('endDate', this.formatDate(this.createEndDate));
    if (this.createBannerImage) {
      formData.append('bannerImage', this.createBannerImage);
    }
    if (this.createPrizeImage) {
      formData.append('prizeImage', this.createPrizeImage);
    }

    this.competitionService.create(formData).subscribe({
      next: () => {
        this.messageService.add({ severity: 'success', summary: 'Created', detail: `Competition "${this.createTitle}" created successfully` });
        this.showCreateDialog = false;
        this.isCreating = false;
        this.loadAll();
      },
      error: () => {
        this.messageService.add({ severity: 'error', summary: 'Error', detail: 'Failed to create competition' });
        this.isCreating = false;
      }
    });
  }

  // ───── Edit Dialog ─────

  openEditDialog(item: Competition): void {
    this.editItem = item;
    this.editTitle = item.title || '';
    this.editDescription = item.description || '';
    this.editPrize = item.prize || '';
    this.editPrizeValue = item.prizeValue || null;
    this.editStartDate = new Date(item.startDate);
    this.editEndDate = new Date(item.endDate);
    this.editIsActive = item.isActive;
    this.editBannerImage = null;
    this.editBannerImagePreview = item.bannerImageUrl || null;
    this.editPrizeImage = null;
    this.editPrizeImagePreview = item.prizeImageUrl || null;
    this.isSavingEdit = false;
    this.showEditDialog = true;
  }

  onEditBannerSelected(event: any): void {
    const file = event.files?.[0] || event.target?.files?.[0];
    if (file) {
      this.editBannerImage = file;
      const reader = new FileReader();
      reader.onload = (e: any) => this.editBannerImagePreview = e.target.result;
      reader.readAsDataURL(file);
    }
  }

  removeEditBanner(): void {
    this.editBannerImage = null;
    this.editBannerImagePreview = null;
  }

  onEditPrizeImageSelected(event: any): void {
    const file = event.files?.[0] || event.target?.files?.[0];
    if (file) {
      this.editPrizeImage = file;
      const reader = new FileReader();
      reader.onload = (e: any) => this.editPrizeImagePreview = e.target.result;
      reader.readAsDataURL(file);
    }
  }

  removeEditPrizeImage(): void {
    this.editPrizeImage = null;
    this.editPrizeImagePreview = null;
  }

  saveEdit(): void {
    if (!this.editItem) return;
    this.isSavingEdit = true;
    const formData = new FormData();
    formData.append('title', this.editTitle);
    if (this.editDescription) {
      formData.append('description', this.editDescription);
    }
    if (this.editPrize) {
      formData.append('prize', this.editPrize);
    }
    if (this.editPrizeValue != null) {
      formData.append('prizeValue', this.editPrizeValue.toString());
    }
    formData.append('startDate', this.formatDate(this.editStartDate));
    formData.append('endDate', this.formatDate(this.editEndDate));
    formData.append('isActive', this.editIsActive.toString());
    if (this.editBannerImage) {
      formData.append('bannerImage', this.editBannerImage);
    }
    if (this.editPrizeImage) {
      formData.append('prizeImage', this.editPrizeImage);
    }

    this.competitionService.update(this.editItem.id, formData).subscribe({
      next: () => {
        this.messageService.add({ severity: 'success', summary: 'Updated', detail: 'Competition updated successfully' });
        this.showEditDialog = false;
        this.isSavingEdit = false;
        this.loadAll();
      },
      error: () => {
        this.messageService.add({ severity: 'error', summary: 'Error', detail: 'Failed to update competition' });
        this.isSavingEdit = false;
      }
    });
  }

  // ───── Toggle / Delete ─────

  toggleActive(item: Competition): void {
    this.competitionService.toggleActive(item.id).subscribe({
      next: (updated) => {
        item.isActive = updated.isActive;
        this.messageService.add({
          severity: 'info',
          summary: updated.isActive ? 'Activated' : 'Deactivated',
          detail: `"${item.title}" is now ${updated.isActive ? 'active' : 'inactive'}`
        });
      },
      error: () => {
        this.messageService.add({ severity: 'error', summary: 'Error', detail: 'Failed to toggle status' });
      }
    });
  }

  deleteItem(item: Competition): void {
    this.confirmationService.confirm({
      message: `Are you sure you want to delete "${item.title}"?`,
      header: 'Confirm Delete',
      icon: 'pi pi-trash',
      acceptButtonStyleClass: 'p-button-danger',
      accept: () => {
        this.competitionService.delete(item.id).subscribe({
          next: () => {
            this.messageService.add({ severity: 'success', summary: 'Deleted', detail: `"${item.title}" removed` });
            this.loadAll();
          },
          error: () => {
            this.messageService.add({ severity: 'error', summary: 'Error', detail: 'Failed to delete competition' });
          }
        });
      }
    });
  }

  // ───── Helpers ─────

  getStatusSeverity(status: string): string {
    switch (status) {
      case 'ONGOING': return 'success';
      case 'UPCOMING': return 'info';
      case 'ENDED': return 'danger';
      default: return 'info';
    }
  }

  getStatusIcon(status: string): string {
    switch (status) {
      case 'ONGOING': return 'pi pi-play-circle';
      case 'UPCOMING': return 'pi pi-clock';
      case 'ENDED': return 'pi pi-check-circle';
      default: return 'pi pi-circle';
    }
  }

  private formatDate(date: Date): string {
    const y = date.getFullYear();
    const m = String(date.getMonth() + 1).padStart(2, '0');
    const d = String(date.getDate()).padStart(2, '0');
    return `${y}-${m}-${d}`;
  }
}
