import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { CoursesService, Course } from './courses.service';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <!-- Theme Toggle Button -->
    <button 
      class="theme-toggle" 
      (click)="toggleTheme()" 
      [attr.title]="currentTheme === 'light' ? 'Mudar para tema escuro' : 'Mudar para tema claro'"
    >
      {{ currentTheme === 'light' ? '🌙' : '☀️' }}
    </button>

    <div class="app-container">
      <!-- Header -->
      <header class="header">
        <div class="header-content">
          <h1 class="title">
            <span class="icon">🎓</span>
            Academia de Cursos
          </h1>
          <p class="subtitle">Gerencie seus cursos de forma inteligente</p>
        </div>
      </header>

      <!-- Main Content -->
      <main class="main-content">
        <!-- Form Section -->
        <section class="form-section">
          <div class="form-container">
            <h2 class="section-title">
              <span class="icon">✨</span>
              {{ editingCourse ? 'Editar Curso' : 'Novo Curso' }}
            </h2>
            
            <form (ngSubmit)="editingCourse ? updateCourse() : createCourse()" class="course-form">
              <div class="form-group">
                <label for="title">Título do Curso</label>
                <input 
                  id="title"
                  [(ngModel)]="newCourse.title" 
                  name="title" 
                  placeholder="Ex: Desenvolvimento Web Moderno" 
                  required 
                  minlength="5"
                  class="form-input"
                />
              </div>
              
              <div class="form-group">
                <label for="description">Descrição</label>
                <textarea 
                  id="description"
                  [(ngModel)]="newCourse.description" 
                  name="description" 
                  placeholder="Descreva o conteúdo e objetivos do curso..." 
                  required
                  rows="3"
                  class="form-textarea"
                ></textarea>
              </div>
              
              <div class="form-actions">
                <button 
                  type="submit" 
                  class="btn btn-primary"
                  [disabled]="!newCourse.title || !newCourse.description"
                >
                  <span class="icon">{{ editingCourse ? '💾' : '➕' }}</span>
                  {{ editingCourse ? 'Atualizar' : 'Criar Curso' }}
                </button>
                
                <button 
                  *ngIf="editingCourse"
                  type="button" 
                  class="btn btn-secondary"
                  (click)="cancelEdit()"
                >
                  <span class="icon">❌</span>
                  Cancelar
                </button>
              </div>
            </form>
          </div>
        </section>

        <!-- Courses List Section -->
        <section class="courses-section">
          <div class="courses-header">
            <h2 class="section-title">
              <span class="icon">📚</span>
              Cursos Disponíveis
              <span class="courses-count">({{ courses.length }})</span>
            </h2>
          </div>

          <!-- Courses Grid -->
          <div *ngIf="courses.length; else emptyState" class="courses-grid">
            <div *ngFor="let course of courses" class="course-card">
              <div class="course-header">
                <h3 class="course-title">{{ course.title }}</h3>
                <div class="course-actions">
                  <button 
                    class="btn-icon btn-edit"
                    (click)="editCourse(course)"
                    title="Editar curso"
                  >
                    ✏️
                  </button>
                  <button 
                    class="btn-icon btn-delete"
                    (click)="deleteCourse(course.id!)"
                    title="Excluir curso"
                  >
                    🗑️
                  </button>
                </div>
              </div>
              
              <p class="course-description">{{ course.description }}</p>
              
              <div class="course-footer">
                <div class="enrollment-info">
                  <span class="icon">👥</span>
                  <span class="enrollment-count">{{ course.enrollments || 0 }}</span>
                  <span class="enrollment-label">matrículas</span>
                </div>
                <div class="course-id">ID: {{ course.id?.slice(0, 8) }}...</div>
              </div>
            </div>
          </div>

          <!-- Empty State -->
          <ng-template #emptyState>
            <div class="empty-state">
              <div class="empty-icon">📚</div>
              <h3>Nenhum curso cadastrado</h3>
              <p>Crie seu primeiro curso para começar a jornada de aprendizado!</p>
            </div>
          </ng-template>
        </section>
      </main>

      <!-- Footer -->
      <footer class="footer">
        <p>&copy; 2024 Luan Araujo. Desenvolvido com ❤️ e Angular</p>
      </footer>
    </div>
  `
})
export class AppComponent implements OnInit {
  courses: Course[] = [];
  newCourse: Course = { title: '', description: '' };
  editingCourse: Course | null = null;
  currentTheme: 'light' | 'dark' = 'light';

  constructor(private coursesService: CoursesService) {}

  ngOnInit() {
    this.loadCourses();
    this.loadTheme();
  }

  loadCourses() {
    this.coursesService.getCourses().subscribe({
      next: (res) => this.courses = res.courses,
      error: (err) => console.error('Erro ao carregar cursos:', err)
    });
  }

  createCourse() {
    if (!this.newCourse.title || !this.newCourse.description) return;

    this.coursesService.createCourse(this.newCourse).subscribe({
      next: () => {
        this.newCourse = { title: '', description: '' };
        this.loadCourses();
      },
      error: (err) => console.error('Erro ao criar curso:', err)
    });
  }

  editCourse(course: Course) {
    this.editingCourse = course;
    this.newCourse = { ...course };
  }

  updateCourse() {
    if (!this.editingCourse?.id || !this.newCourse.title || !this.newCourse.description) return;

    this.coursesService.updateCourse(this.editingCourse.id, this.newCourse).subscribe({
      next: () => {
        this.cancelEdit();
        this.loadCourses();
      },
      error: (err) => console.error('Erro ao atualizar curso:', err)
    });
  }

  deleteCourse(courseId: string) {
    if (confirm('Tem certeza que deseja excluir este curso?')) {
      this.coursesService.deleteCourse(courseId).subscribe({
        next: () => {
          this.loadCourses();
        },
        error: (err) => console.error('Erro ao excluir curso:', err)
      });
    }
  }

  cancelEdit() {
    this.editingCourse = null;
    this.newCourse = { title: '', description: '' };
  }

  toggleTheme() {
    this.currentTheme = this.currentTheme === 'light' ? 'dark' : 'light';
    this.applyTheme();
    this.saveTheme();
  }

  applyTheme() {
    document.documentElement.setAttribute('data-theme', this.currentTheme);
  }

  loadTheme() {
    const savedTheme = localStorage.getItem('theme') as 'light' | 'dark';
    if (savedTheme) {
      this.currentTheme = savedTheme;
      this.applyTheme();
    }
  }

  saveTheme() {
    localStorage.setItem('theme', this.currentTheme);
  }
}
