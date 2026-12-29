import { Component, Input, Output, EventEmitter, signal, computed, effect, AfterViewInit, OnDestroy, ElementRef, ViewChild, ContentChild, TemplateRef } from '@angular/core';
import { CommonModule } from '@angular/common';

/**
 * Componente de virtual scroll (ventana de renderizado).
 * Renderiza solo los elementos visibles más un buffer, mejorando drásticamente
 * el rendimiento en listas largas (gastos, documentos, actividades).
 *
 * Estrategia:
 * - Calcula qué elementos están dentro del viewport + buffer
 * - Renderiza solo esos elementos en el DOM
 * - Recalcula en scroll y resize
 *
 * @example
 * <app-virtual-scroll [items]="expenses" [itemHeight]="120" [buffer]="5">
 *   <ng-template let-item let-i="index">
 *     <div>{{ item.description }} - €{{ item.amount }}</div>
 *   </ng-template>
 * </app-virtual-scroll>
 */
@Component({
  selector: 'app-virtual-scroll',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div
      class="virtual-scroll__viewport"
      #viewport
      [style.height.px]="totalHeight()"
      (scroll)="onScroll($event)"
      role="list"
      aria-label="Lista con desplazamiento virtual">
      <div class="virtual-scroll__spacer-start" [style.height.px]="startSpacerHeight()"></div>

      <div class="virtual-scroll__items">
        @for (item of visibleItems(); let i = $index; track trackBy(i, item)) {
          <div class="virtual-scroll__item" [style.top.px]="itemTop(i)">
            <ng-container *ngTemplateOutlet="itemTemplate; context: { $implicit: item, index: startClamped() + i }"></ng-container>
          </div>
        }
      </div>

      <div class="virtual-scroll__spacer-end" [style.height.px]="endSpacerHeight()"></div>
    </div>
  `,
  styles: [`
    .virtual-scroll__viewport {
      overflow-y: auto;
      overflow-x: hidden;
      position: relative;
      display: block;
      will-change: transform;
    }

    .virtual-scroll__items {
      position: relative;
      display: block;
    }

    .virtual-scroll__item {
      display: block;
      position: absolute;
      left: 0;
      right: 0;
      top: 0;
      box-sizing: border-box;
    }

    .virtual-scroll__spacer-start,
    .virtual-scroll__spacer-end {
      display: block;
      width: 100%;
    }
  `]
})
export class VirtualScrollComponent implements AfterViewInit, OnDestroy {
  @Input() items: any[] = [];
  @Input() itemHeight = 100;
  @Input() buffer = 5;

  @Output() scrolledToEnd = new EventEmitter<void>();

  @ContentChild(TemplateRef) itemTemplate?: TemplateRef<any>;
  @ViewChild('viewport', { static: true }) viewport?: ElementRef<HTMLElement>;

  private scrollListener: ((e: Event) => void) | null = null;
  private resizeObserver?: ResizeObserver;

  private _scrollTop = signal(0);
  private _viewportHeight = signal(0);

  totalHeight = computed(() => this.items.length * this.itemHeight);
  startIndex = computed(() => Math.floor(this._scrollTop() / this.itemHeight));
  endIndex = computed(() => Math.min(
    this.items.length,
    Math.ceil((this._scrollTop() + this._viewportHeight()) / this.itemHeight) + this.buffer
  ));
  startClamped = computed(() => Math.max(0, this.startIndex() - this.buffer));
  visibleItems = computed(() => this.items.slice(this.startClamped(), this.endIndex()));
  startSpacerHeight = computed(() => this.startClamped() * this.itemHeight);
  endSpacerHeight = computed(() => Math.max(0, (this.items.length - this.endIndex()) * this.itemHeight));

  constructor() {
    effect(() => {
      if (this.viewport && this.items.length > 0) {
        this.adjustScrollPosition();
      }
    });
  }

  ngAfterViewInit(): void {
    this._viewportHeight.set(this.viewport?.nativeElement.clientHeight || 0);
    this.setupScrollListener();
    this.setupResizeObserver();
  }

  ngOnDestroy(): void {
    if (this.scrollListener && this.viewport) {
      this.viewport.nativeElement.removeEventListener('scroll', this.scrollListener);
    }
    this.resizeObserver?.disconnect();
  }

  itemTop(index: number): number {
    return (this.startClamped() + index) * this.itemHeight;
  }

  trackBy(index: number, item: any): any {
    return item?.id ?? index;
  }

  private setupScrollListener(): void {
    if (!this.viewport) return;

    this.scrollListener = (e: Event) => {
      const target = e.target as HTMLElement;
      this._scrollTop.set(target.scrollTop);

      if (target.scrollTop + target.clientHeight >= target.scrollHeight - 50) {
        this.scrolledToEnd.emit();
      }
    };

    this.viewport.nativeElement.addEventListener('scroll', this.scrollListener, { passive: true });
  }

  private setupResizeObserver(): void {
    if (typeof ResizeObserver === 'undefined' || !this.viewport) return;

    this.resizeObserver = new ResizeObserver(() => {
      this._viewportHeight.set(this.viewport!.nativeElement.clientHeight);
    });

    this.resizeObserver.observe(this.viewport.nativeElement);
  }

  private adjustScrollPosition(): void {
    if (this.viewport && this._scrollTop() > this.viewport.nativeElement.scrollHeight - this._viewportHeight()) {
      this.viewport.nativeElement.scrollTop = Math.max(0, this.viewport.nativeElement.scrollHeight - this._viewportHeight());
    }
  }

  onScroll(e: Event): void {
    const target = e.target as HTMLElement;
    this._scrollTop.set(target.scrollTop);
  }

  /**
   * Scroll a un índice específico.
   */
  scrollToIndex(index: number): void {
    if (!this.viewport) return;
    const targetTop = index * this.itemHeight;
    this.viewport.nativeElement.scrollTop = Math.max(0, Math.min(targetTop, this.totalHeight() - this._viewportHeight()));
  }
}
