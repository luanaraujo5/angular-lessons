import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface Course {
  id?: string;
  title: string;
  description: string;
  enrollments?: number;
}

@Injectable({ providedIn: 'root' })
export class CoursesService {
  private readonly API_URL = 'http://localhost:3333/courses';

  constructor(private http: HttpClient) {}

  getCourses(): Observable<{ courses: Course[], total: number }> {
    return this.http.get<{ courses: Course[], total: number }>(this.API_URL);
  }

  createCourse(course: Course): Observable<{ courseId: string }> {
    return this.http.post<{ courseId: string }>(this.API_URL, course);
  }

  updateCourse(id: string, course: Course): Observable<{ message: string }> {
    return this.http.put<{ message: string }>(`${this.API_URL}/${id}`, course);
  }

  deleteCourse(id: string): Observable<{ message: string }> {
    return this.http.delete<{ message: string }>(`${this.API_URL}/${id}`);
  }
}
