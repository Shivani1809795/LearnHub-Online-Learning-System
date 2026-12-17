from rest_framework import viewsets
from rest_framework.parsers import MultiPartParser, FormParser, JSONParser

from .models import Course, Category
from .serializers import CourseSerializer, CategorySerializer
from .permissions import IsInstructorOrAdmin


class CourseViewSet(viewsets.ModelViewSet):
    serializer_class = CourseSerializer
    permission_classes = [IsInstructorOrAdmin]
    parser_classes = [MultiPartParser, FormParser, JSONParser]

    def get_queryset(self):
        user = self.request.user

        if user.is_authenticated:
            if user.is_superuser or user.is_staff or user.role == 'ADMIN':
                return Course.objects.all()

            return Course.objects.filter(is_published=True) | Course.objects.filter(instructor=user)

        return Course.objects.filter(is_published=True)

    def perform_create(self, serializer):
        serializer.save(instructor=self.request.user)


class CategoryViewSet(viewsets.ReadOnlyModelViewSet):
    queryset = Category.objects.all()
    serializer_class = CategorySerializer