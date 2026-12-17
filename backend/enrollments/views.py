from rest_framework import generics
from rest_framework.permissions import IsAuthenticated
from rest_framework.exceptions import PermissionDenied

from .models import Enrollment
from .serializers import EnrollmentSerializer


class EnrollmentListCreateView(generics.ListCreateAPIView):
    serializer_class = EnrollmentSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        return Enrollment.objects.filter(
            student=self.request.user
        ).select_related('course')

    def perform_create(self, serializer):
        if self.request.user.role != 'STUDENT':
            raise PermissionDenied(
                "Only students can enroll in courses."
            )

        serializer.save(student=self.request.user)