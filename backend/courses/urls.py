from rest_framework.routers import DefaultRouter
from .views import CourseViewSet, CategoryViewSet

router = DefaultRouter()

router.register('courses', CourseViewSet, basename='courses')
router.register('categories', CategoryViewSet, basename='categories')

urlpatterns = router.urls