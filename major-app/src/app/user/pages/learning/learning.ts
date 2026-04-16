import { Component, OnInit, OnDestroy, ViewChild, ElementRef, HostListener } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { NgIf, NgFor, NgClass, DecimalPipe } from '@angular/common';
import { CourseService } from '../../../services/course-service';

interface Lecture {
  title: string;
  videoUrl: string;
  duration?: number;
}

@Component({
  selector: 'app-learning',
  standalone: true,
  imports: [NgIf, NgFor, NgClass, DecimalPipe],
  templateUrl: './learning.html',
  styleUrls: ['./learning.css']
})
export class LearningComponent implements OnInit, OnDestroy {

  @ViewChild('videoPlayer') videoRef!: ElementRef<HTMLVideoElement>;
  @ViewChild('videoContainer') videoContainer!: ElementRef<HTMLDivElement>;

  /* ── Data ── */
  lectures: Lecture[] = [];
  selectedLecture!: Lecture;
  activeLectureIndex = 0;

  /* ── Playback state ── */
  isPlaying    = false;
  isMuted      = false;
  isFullscreen = false;
  isBuffering  = false;
  isCompleted  = false;
  progress     = 0;
  duration     = 0;
  currentTime  = 0;
  volume       = 0.8;

  /* ── Speed ── */
  playbackRate  = 1;
  speeds        = [0.5, 0.75, 1, 1.25, 1.5, 2];
  speedMenuOpen = false;

  /* ── Controls visibility ── */
  controlsVisible    = true;
  private hideTimer: ReturnType<typeof setTimeout> | null = null;

  constructor(
    private route: ActivatedRoute,
    private courseService: CourseService
  ) {}

  /* ============================================================
     LIFECYCLE
     ============================================================ */
  ngOnInit(): void {
    const courseId = this.route.snapshot.paramMap.get('id');
    if (courseId) this.loadCourse(courseId);
  }

  ngOnDestroy(): void {
    if (this.hideTimer) clearTimeout(this.hideTimer);
  }

  /* ============================================================
     KEYBOARD SHORTCUTS
     ============================================================ */
  @HostListener('document:keydown', ['$event'])
  onKeydown(e: KeyboardEvent): void {
    // Ignore when typing in an input
    if ((e.target as HTMLElement).tagName === 'INPUT') return;

    switch (e.code) {
      case 'Space':       e.preventDefault(); this.togglePlay();      break;
      case 'ArrowRight':  this.skipForward();                          break;
      case 'ArrowLeft':   this.skipBack();                             break;
      case 'ArrowUp':     this.adjustVolume(0.1);                      break;
      case 'ArrowDown':   this.adjustVolume(-0.1);                     break;
      case 'KeyM':        this.toggleMute();                           break;
      case 'KeyF':        this.toggleFullscreen();                     break;
    }
  }

  /* ============================================================
     COURSE LOADING
     ============================================================ */
  loadCourse(id: string): void {
    this.courseService.getById(id).subscribe((res: any) => {
      const course = res.data;

      this.lectures = [{
        title: course.title,
        videoUrl: `http://localhost:3000/upload/${course.video}`
      }];

      if (this.lectures.length) this.selectLecture(0);
    });
  }

  /* ============================================================
     LECTURE SELECTION
     ============================================================ */
  selectLecture(index: number): void {
    this.activeLectureIndex = index;
    this.selectedLecture    = this.lectures[index];
    this.isCompleted        = false;
    this.progress           = 0;

    setTimeout(() => {
      const video = this.videoRef.nativeElement;
      video.src     = this.selectedLecture.videoUrl;
      video.volume  = this.volume;
      video.load();
      video.play().catch(() => {});
      this.isPlaying = true;
    }, 100);
  }

  /* ============================================================
     PLAYBACK CONTROLS
     ============================================================ */
  togglePlay(): void {
    const video = this.videoRef.nativeElement;
    if (video.paused) {
      video.play();
      this.isPlaying = true;
    } else {
      video.pause();
      this.isPlaying = false;
    }
  }

  skipForward(seconds = 10): void {
    const video       = this.videoRef.nativeElement;
    video.currentTime = Math.min(video.currentTime + seconds, video.duration);
  }

  skipBack(seconds = 10): void {
    const video       = this.videoRef.nativeElement;
    video.currentTime = Math.max(video.currentTime - seconds, 0);
  }

  /* ============================================================
     PROGRESS
     ============================================================ */
  updateProgress(): void {
    const video      = this.videoRef.nativeElement;
    this.currentTime = video.currentTime;
    this.duration    = video.duration || 0;
    this.progress    = this.duration ? (video.currentTime / this.duration) * 100 : 0;
  }

  seek(event: Event): void {
    const video   = this.videoRef.nativeElement;
    const value   = +(event.target as HTMLInputElement).value;
    video.currentTime = (value / 100) * video.duration;
  }

  /* ============================================================
     VOLUME
     ============================================================ */
  changeVolume(event: Event): void {
    const val         = +(event.target as HTMLInputElement).value;
    this.volume       = val;
    const video       = this.videoRef.nativeElement;
    video.volume      = val;
    this.isMuted      = val === 0;
  }

  adjustVolume(delta: number): void {
    const next   = Math.min(1, Math.max(0, this.volume + delta));
    this.volume  = next;
    const video  = this.videoRef.nativeElement;
    video.volume = next;
    this.isMuted = next === 0;
  }

  toggleMute(): void {
    const video  = this.videoRef.nativeElement;
    this.isMuted = !this.isMuted;
    video.muted  = this.isMuted;
  }

  /* ============================================================
     PLAYBACK SPEED
     ============================================================ */
  toggleSpeedMenu(): void { this.speedMenuOpen = !this.speedMenuOpen; }

  setSpeed(rate: number): void {
    this.playbackRate                        = rate;
    this.videoRef.nativeElement.playbackRate = rate;
    this.speedMenuOpen                       = false;
  }

  /* ============================================================
     FULLSCREEN
     ============================================================ */
  toggleFullscreen(): void {
    const container = this.videoContainer.nativeElement;

    if (!document.fullscreenElement) {
      container.requestFullscreen();
      this.isFullscreen = true;
    } else {
      document.exitFullscreen();
      this.isFullscreen = false;
    }
  }

  /* ============================================================
     CONTROLS VISIBILITY
     ============================================================ */
  showControls(): void {
    this.controlsVisible = true;
    if (this.hideTimer) clearTimeout(this.hideTimer);
    if (this.isPlaying) {
      this.hideTimer = setTimeout(() => { this.controlsVisible = false; }, 2500);
    }
  }

  hideControls(): void {
    if (this.isPlaying) {
      this.hideTimer = setTimeout(() => { this.controlsVisible = false; }, 800);
    }
  }

  /* ============================================================
     EVENTS
     ============================================================ */
  onVideoEnded(): void {
    this.isPlaying   = false;
    this.isCompleted = true;

    if (this.activeLectureIndex < this.lectures.length - 1) {
      setTimeout(() => this.selectLecture(this.activeLectureIndex + 1), 1200);
    }
  }

  markAsComplete(): void {
    this.isCompleted = true;
    if (this.activeLectureIndex < this.lectures.length - 1) {
      setTimeout(() => this.selectLecture(this.activeLectureIndex + 1), 600);
    }
  }

  /* ============================================================
     HELPERS
     ============================================================ */
  formatTime(time: number): string {
    if (!time || isNaN(time)) return '0:00';
    const m = Math.floor(time / 60);
    const s = Math.floor(time % 60);
    return `${m}:${s < 10 ? '0' : ''}${s}`;
  }
}
