
from django.db.models import Q
from django.utils import timezone

from rest_framework import viewsets
from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework.exceptions import PermissionDenied
from rest_framework.permissions import IsAuthenticated

from .models import Lesson, LessonProgress
from .serializers import LessonSerializer
from .progress_serializers import LessonProgressSerializer
from .permissions import IsLessonInstructorOrAdmin


class LessonViewSet(viewsets.ModelViewSet):
    serializer_class = LessonSerializer
    permission_classes = [IsLessonInstructorOrAdmin]

    def get_queryset(self):
        user = self.request.user

        if not user.is_authenticated:
            return Lesson.objects.filter(
                is_free_preview=True,
                course__is_published=True
            )

        if user.is_superuser or user.role == 'ADMIN':
            return Lesson.objects.all()

        if user.role == 'INSTRUCTOR':
            return Lesson.objects.filter(
                course__instructor=user
            )

        return Lesson.objects.filter(
            Q(is_free_preview=True, course__is_published=True)
            | Q(
                course__enrollments__student=user,
                course__enrollments__status='ACTIVE'
            )
        ).distinct()

    def perform_create(self, serializer):
        user = self.request.user
        course = serializer.validated_data['course']

        if (
            not user.is_superuser
            and user.role != 'ADMIN'
            and course.instructor_id != user.id
        ):
            raise PermissionDenied(
                "You can only add lessons to your own courses."
            )

        serializer.save()


class LessonProgressViewSet(viewsets.ModelViewSet):
    serializer_class = LessonProgressSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        return LessonProgress.objects.filter(
            student=self.request.user
        ).select_related('lesson')

    def perform_create(self, serializer):
        if self.request.user.role != 'STUDENT':
            raise PermissionDenied(
                "Only students can track lesson progress."
            )

        completed = serializer.validated_data.get(
            'completed', False
        )

        serializer.save(
            student=self.request.user,
            completed_at=timezone.now() if completed else None
        )

    def perform_update(self, serializer):
        completed = serializer.validated_data.get(
            'completed',
            serializer.instance.completed
        )

        serializer.save(
            completed_at=timezone.now() if completed else None
        )


class InstructorProgressReportView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        user = request.user

        if (
            not user.is_superuser
            and user.role not in ['INSTRUCTOR', 'ADMIN']
        ):
            raise PermissionDenied(
                "Only instructors and admins can view progress reports."
            )

        if user.is_superuser or user.role == 'ADMIN':
            from courses.models import Course
            courses = Course.objects.all()
        else:
            from courses.models import Course
            courses = Course.objects.filter(instructor=user)

        reports = []

        for course in courses:
            lessons = list(course.lessons.all())
            total_lessons = len(lessons)

            enrollments = course.enrollments.filter(
                status='ACTIVE'
            ).select_related('student')

            student_reports = []
            course_completed_lessons = 0

            for enrollment in enrollments:
                student = enrollment.student

                progress_records = {
                    progress.lesson_id: progress
                    for progress in LessonProgress.objects.filter(
                        student=student,
                        lesson__course=course
                    ).select_related('lesson')
                }

                completed_count = sum(
                    1
                    for progress in progress_records.values()
                    if progress.completed
                )

                course_completed_lessons += completed_count

                lesson_details = []

                for lesson in lessons:
                    progress = progress_records.get(lesson.id)

                    lesson_details.append({
                        'lesson_id': lesson.id,
                        'lesson_title': lesson.title,
                        'completed': (
                            progress.completed if progress else False
                        ),
                        'completed_at': (
                            progress.completed_at if progress else None
                        )
                    })

                percentage = (
                    round((completed_count / total_lessons) * 100)
                    if total_lessons else 0
                )

                student_reports.append({
                    'student_id': student.id,
                    'student_name': student.username,
                    'completed_lessons': completed_count,
                    'total_lessons': total_lessons,
                    'completion_percentage': percentage,
                    'lessons': lesson_details
                })

            total_students = len(student_reports)
            total_possible_progress = total_students * total_lessons

            overall_percentage = (
                round(
                    (course_completed_lessons / total_possible_progress) * 100
                )
                if total_possible_progress else 0
            )

            reports.append({
                'course_id': course.id,
                'course_title': course.title,
                'total_students': total_students,
                'total_lessons': total_lessons,
                'completed_lesson_records': course_completed_lessons,
                'overall_completion_percentage': overall_percentage,
                'students': student_reports
            })

        return Response(reports)

