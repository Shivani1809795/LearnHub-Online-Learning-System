
from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated
from rest_framework.exceptions import PermissionDenied

from .models import User
from courses.models import Course
from enrollments.models import Enrollment


class AdminDashboardDataView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        user = request.user

        if not (
            user.is_superuser
            or user.is_staff
            or user.role == 'ADMIN'
        ):
            raise PermissionDenied(
                "Only administrators can access this dashboard."
            )

        students = User.objects.filter(role='STUDENT')
        instructors = User.objects.filter(role='INSTRUCTOR')

        courses = Course.objects.select_related(
            'instructor', 'category'
        ).all().order_by('-created_at')

        enrollments = Enrollment.objects.select_related(
            'student', 'course'
        ).all().order_by('-enrolled_at')

        users_data = []

        for item in User.objects.all().order_by('-date_joined'):
            users_data.append({
                'id': item.id,
                'username': item.username,
                'email': item.email,
                'role': item.role,
                'phone': item.phone or '',
                'is_active': item.is_active,
                'date_joined': (
                    item.date_joined.isoformat()
                    if item.date_joined else None
                ),
            })

        courses_data = []

        for course in courses:
            courses_data.append({
                'id': course.id,
                'title': course.title,
                'description': course.description,
                'instructor': course.instructor.username,
                'category': (
                    course.category.name
                    if course.category else 'Uncategorized'
                ),
                'price': str(course.price),
                'level': course.level,
                'is_published': course.is_published,
                'created_at': course.created_at.isoformat(),
            })

        enrollments_data = []

        for enrollment in enrollments:
            enrollments_data.append({
                'id': enrollment.id,
                'student': enrollment.student.username,
                'student_email': enrollment.student.email,
                'course': enrollment.course.title,
                'status': enrollment.status,
                'enrolled_at': enrollment.enrolled_at.isoformat(),
            })

        return Response({
            'stats': {
                'total_users': User.objects.count(),
                'total_students': students.count(),
                'total_instructors': instructors.count(),
                'total_courses': courses.count(),
                'published_courses': courses.filter(
                    is_published=True
                ).count(),
                'total_enrollments': enrollments.count(),
                'active_enrollments': enrollments.filter(
                    status='ACTIVE'
                ).count(),
            },
            'users': users_data,
            'courses': courses_data,
            'enrollments': enrollments_data,
        })
