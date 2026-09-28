import { Component, OnInit } from '@angular/core';
import { DatePipe } from '@angular/common';
import { DashboardApiService } from '../../../core/services/dashboard-api';
import { Student } from '../../../core/models/dashboard.models';
import { ToastService } from '../../../core/services/toast.service';

@Component({
  selector: 'app-student-list',
  imports: [DatePipe],
  templateUrl: './student-list.html',
  styleUrl: './student-list.css'
})
export class StudentList implements OnInit {
  students: Student[] = [];

  isLoading = true;

  constructor(
    private dashboardApiService: DashboardApiService,
    private toastService: ToastService
  ) {}

  ngOnInit(): void {
    this.loadStudents();
  }

  loadStudents(): void {
    this.isLoading = true;

    this.dashboardApiService.getStudents().subscribe({
      next: (students) => {
        this.students = students;
        this.isLoading = false;
      },

      error: (error) => {
        console.error(error);

        this.toastService.error(
          'Failed to load students.'
        );

        this.isLoading = false;
      }
    });
  }

  updateStatus(student: Student): void {
    const action = student.isActive
      ? 'deactivated'
      : 'activated';

    this.dashboardApiService.updateStudentStatus(
      student.studentId,
      { isActive: !student.isActive }
    ).subscribe({
      next: () => {
        this.toastService.success(
          `Student ${action} successfully.`
        );

        this.loadStudents();
      },

      error: (error) => {
        console.error(error);

        this.toastService.error(
          'Unable to update student right now.'
        );
      }
    });
  }
}