import {
  Component, OnInit, OnDestroy, AfterViewInit,
  ViewChild, ElementRef, ChangeDetectionStrategy,
  ChangeDetectorRef
} from '@angular/core';
import { CommonModule, DecimalPipe, DatePipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { Chart, registerables } from 'chart.js';
import { forkJoin, Subject } from 'rxjs';
import { takeUntil, finalize } from 'rxjs/operators';
import { UserService } from '../../../services/user-service';
import { CourseService } from '../../../services/course-service';
import { CategoryService } from '../../../services/category-servics';
import { OrderService } from '../../../services/order-service';

Chart.register(...registerables);

// ─── Types ──────────────────────────────────────────────────────────────────

interface KpiStat {
  label: string;
  value: string | number;
  icon: string;
  iconBg: string;
  iconColor: string;
  trend: string;
  trendUp: boolean;
}

interface Activity {
  title: string;
  subtitle: string;
  category: string;
  status: string;
  statusColor: string;
  metric: number;
  time: string | Date;
  icon: string;
  iconBg: string;
  iconColor: string;
}

interface CatLegend {
  name: string;
  color: string;
  pct: number;
}

type RangeValue = '3m' | '6m' | '12m';

// ─── Constants ──────────────────────────────────────────────────────────────

const CHART_COLORS = ['#6366f1', '#10b981', '#f59e0b', '#3b82f6', '#ec4899'];

const MONTH_LABELS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

// ─── Component ──────────────────────────────────────────────────────────────

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './dashboard.html',
  styleUrl: './dashboard.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Dashboard implements OnInit, AfterViewInit, OnDestroy {

  @ViewChild('revenueChart') revenueChartRef!: ElementRef<HTMLCanvasElement>;
  @ViewChild('distributionChart') distChartRef!: ElementRef<HTMLCanvasElement>;

  private revChart?: Chart;
  private distChart?: Chart;
  private destroy$ = new Subject<void>();
  private viewReady = false;
  private dataReady = false;

  // ── public state ──────────────────────────────────────────
  loading = true;
  course: any[] = [];
  users: any[] = [];
  categories: any[] = [];
  orders: any[] = [];
  activities: Activity[] = [];
  kpiStats: KpiStat[] = [];
  catLegend: CatLegend[] = [];
  avgPrice = 0;
  totalRevenue = 0;
  activeRange: RangeValue = '12m';

  readonly ranges: { label: string; value: RangeValue }[] = [
    { label: '12 months', value: '12m' },
    { label: '6 months', value: '6m' },
    { label: '3 months', value: '3m' },
  ];

  // chart data (full 12-month series)
  private monthLabels: string[] = [];
  private monthlyRevenue: number[] = [];
  private monthlyTarget: number[] = [];

  // category distribution
  private catMap: Record<string, number> = {};

  constructor(
    private userService: UserService,
    private courseService: CourseService,
    private categoryService: CategoryService,
    private orderService: OrderService,
    private cdr: ChangeDetectorRef,
  ) { }

  ngOnInit(): void { this.refreshDashboard(); }

  ngAfterViewInit(): void {
    this.viewReady = true;
    if (this.dataReady) this.renderCharts();
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
    this.revChart?.destroy();
    this.distChart?.destroy();
  }

  // ── Public actions ───────────────────────────────────────

  refreshDashboard(): void {
    this.loading = true;

    forkJoin({
      users: this.userService.getAllUser(),
      courses: this.courseService.get(),
      categories: this.categoryService.getAll(),
      orders: this.orderService.getAllOrders(),
    })
      .pipe(
        takeUntil(this.destroy$),
        finalize(() => { this.loading = false; this.cdr.markForCheck(); }),
      )
      .subscribe({
        next: (res: any) => {
          this.users = res.users?.data ?? [];
          this.course = res.courses?.data ?? [];
          this.categories = res.categories?.data ?? res.categories ?? [];
          this.orders = res.orders?.orders ?? [];

          this.processMetrics();
          this.buildKpiStats();
          this.buildActivities();
          this.buildCategoryLegend();
          this.prepareRevenueData();

          this.dataReady = true;
          this.cdr.markForCheck();

          if (this.viewReady) {
            // defer one tick so Angular finishes rendering canvases
            setTimeout(() => this.renderCharts(), 0);
          }
        },
        error: (err) => console.error('[Dashboard] data error:', err),
      });
  }

  setRange(range: RangeValue): void {
    this.activeRange = range;
    this.buildRevChart();
  }

  // ── Private: data processing ─────────────────────────────

  private processMetrics(): void {
    this.totalRevenue = this.orders.reduce(
      (sum, o) => sum + (o.totalAmount ?? 0), 0
    );

    const prices = this.course.map((c: any) => c.price ?? 0).filter(Boolean);
    this.avgPrice = prices.length
      ? Math.round(prices.reduce((s: number, p: number) => s + p, 0) / prices.length)
      : 0;

    this.catMap = {};

    this.course.forEach((c: any) => {
      let name = 'Other';

      const title = c.title?.toLowerCase() || '';

      if (title.includes('java') || title.includes('python') || title.includes('web')) {
        name = 'Programming';
      } else if (title.includes('design') || title.includes('ui')) {
        name = 'Design';
      } else if (title.includes('marketing')) {
        name = 'Marketing';
      } else if (title.includes('data') || title.includes('machine')) {
        name = 'Data Science';
      } else if (title.includes('photo')) {
        name = 'Photography';
      }

      this.catMap[name] = (this.catMap[name] ?? 0) + 1;
    });

    console.log('Category Map:', this.catMap);
  }

  private buildKpiStats(): void {
    this.kpiStats = [
      {
        label: 'Net revenue',
        value: '₹' + this.totalRevenue.toLocaleString('en-IN'),
        icon: 'bi-wallet2',
        iconBg: '#ede9fe', iconColor: '#6366f1',
        trend: '+12.5%', trendUp: true,
      },
      {
        label: 'Course inventory',
        value: this.course.length,
        icon: 'bi-mortarboard',
        iconBg: '#d1fae5', iconColor: '#10b981',
        trend: '+4%', trendUp: true,
      },
      {
        label: 'User base',
        value: this.users.length.toLocaleString('en-IN'),
        icon: 'bi-people',
        iconBg: '#dbeafe', iconColor: '#3b82f6',
        trend: '+18%', trendUp: true,
      },
      {
        label: 'Avg. rating',
        value: '4.8',
        icon: 'bi-star',
        iconBg: '#fef3c7', iconColor: '#f59e0b',
        trend: 'High', trendUp: false,
      },
    ];
  }

  private buildActivities(): void {
    const list: Activity[] = [];

    this.orders.slice(0, 5).forEach(o => list.push({
      title: `Sale: ₹${(o.totalAmount ?? 0).toLocaleString('en-IN')}`,
      subtitle: `Order #${String(o._id).slice(-5)}`,
      category: 'Finance',
      status: 'Paid',
      statusColor: '#6366f1',
      metric: 100,
      time: o.createdAt,
      icon: 'bi-cart-check',
      iconBg: '#ede9fe',
      iconColor: '#6366f1',
    }));

    this.course.slice(0, 3).forEach(c => list.push({
      title: c.title ?? 'Untitled course',
      subtitle: 'New course',
      category: 'Course',
      status: c.published ? 'Published' : 'Draft',
      statusColor: c.published ? '#10b981' : '#f59e0b',
      metric: c.published ? 75 : 40,
      time: c.createdAt,
      icon: 'bi-journal-code',
      iconBg: '#d1fae5',
      iconColor: '#10b981',
    }));

    this.activities = list.sort(
      (a, b) => new Date(b.time).getTime() - new Date(a.time).getTime()
    );
  }

  private buildCategoryLegend(): void {
    const total = Object.values(this.catMap).reduce((s, v) => s + v, 0) || 1;
    const colors = CHART_COLORS;

    this.catLegend = Object.entries(this.catMap)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5)
      .map(([name, count], i) => ({
        name,
        color: colors[i % colors.length],
        pct: Math.round((count / total) * 100),
      }));
  }

  private prepareRevenueData(): void {
    const map: Record<string, number> = {};

    this.orders.forEach((o: any) => {
      const month = MONTH_LABELS[new Date(o.createdAt).getMonth()];
      map[month] = (map[month] ?? 0) + (o.totalAmount ?? 0);
    });

    // Build full ordered series aligned to calendar months
    this.monthLabels = MONTH_LABELS.filter(m => m in map);
    this.monthlyRevenue = this.monthLabels.map(m => map[m]);
    // Target = 10% above actual (placeholder until real target data exists)
    this.monthlyTarget = this.monthlyRevenue.map(v => Math.round(v * 1.1));
  }

  // ── Private: charts ──────────────────────────────────────

  private renderCharts(): void {
    this.buildRevChart();
    this.buildDistChart();
  }

  private buildRevChart(): void {
    const el = this.revenueChartRef?.nativeElement;
    if (!el) return;

    const n = this.activeRange === '12m' ? 12 : this.activeRange === '6m' ? 6 : 3;
    const labels = this.monthLabels.slice(-n);
    const revenue = this.monthlyRevenue.slice(-n);
    const target = this.monthlyTarget.slice(-n);

    this.revChart?.destroy();

    const ctx = el.getContext('2d')!;
    const grad = ctx.createLinearGradient(0, 0, 0, 320);
    grad.addColorStop(0, 'rgba(99,102,241,.18)');
    grad.addColorStop(1, 'rgba(99,102,241,0)');

    this.revChart = new Chart(ctx, {
      type: 'line',
      data: {
        labels,
        datasets: [
          {
            label: 'Revenue',
            data: revenue,
            borderColor: '#6366f1',
            backgroundColor: grad,
            fill: true,
            tension: .4,
            borderWidth: 2,
            pointBackgroundColor: '#6366f1',
            pointRadius: 3,
            pointHoverRadius: 5,
          },
          {
            label: 'Target',
            data: target,
            borderColor: '#10b981',
            backgroundColor: 'transparent',
            fill: false,
            tension: .4,
            borderWidth: 1.5,
            borderDash: [5, 4],
            pointRadius: 0,
          },
        ],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: { display: false },
          tooltip: {
            mode: 'index',
            intersect: false,
            callbacks: {
              label: (ctx) => {
                const value = ctx.raw as number;
                return `${ctx.dataset.label}: ₹${value.toLocaleString('en-IN')}`;
              },
            },
          },
        },
        scales: {
          x: {
            grid: { display: false },
            ticks: { font: { size: 11 }, color: '#94a3b8' },
          },
          y: {
            grid: { color: 'rgba(0,0,0,.05)' },
            ticks: {
              font: { size: 11 },
              color: '#94a3b8',
              callback: (v) => '₹' + (Number(v) >= 1000 ? Math.round(Number(v) / 1000) + 'k' : v),
            },
          },
        },
      },
    });
  }

  private buildDistChart(): void {
    const el = this.distChartRef?.nativeElement;
    if (!el) return;

    this.distChart?.destroy();

    const keys = Object.keys(this.catMap);
    const values = Object.values(this.catMap);

    if (keys.length === 0) return;

    this.distChart = new Chart(el.getContext('2d')!, {
      type: 'doughnut',
      data: {
        labels: keys,
        datasets: [{
          data: values,
          backgroundColor: CHART_COLORS.slice(0, keys.length),
          borderWidth: 0,
          hoverOffset: 6,
        }],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        cutout: '72%',
        plugins: {
          legend: { display: false },
          tooltip: {
            callbacks: {
              label: (ctx) => {
                const total = (ctx.dataset.data as number[]).reduce((s, v) => s + v, 0);
                const value = ctx.raw as number;
                const pct = Math.round((value / total) * 100);
                return `${ctx.label}: ${pct}%`;
              },
            },
          },
        },
      },
    });
  }


}
