
from django.urls import path
from rest_framework.routers import DefaultRouter

from .views import (
    LessonViewSet,
    LessonProgressViewSet,
    InstructorProgressReportView
)

router = DefaultRouter()

router.register('lessons', LessonViewSet, basename='lessons')
router.register('progress', LessonProgressViewSet, basename='progress')

urlpatterns = [
    path(
        'instructor-progress/',
        InstructorProgressReportView.as_view(),
        name='instructor-progress'
    ),
]

urlpatterns += router.urls
