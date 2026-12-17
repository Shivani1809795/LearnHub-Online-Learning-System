
from django.contrib import admin
from .models import Lesson, LessonProgress


@admin.register(Lesson)
class LessonAdmin(admin.ModelAdmin):
    list_display = ('id', 'title', 'course', 'order', 'is_free_preview')
    list_filter = ('course', 'is_free_preview')
    search_fields = ('title', 'course__title')


@admin.register(LessonProgress)
class LessonProgressAdmin(admin.ModelAdmin):
    list_display = ('id', 'student', 'lesson', 'completed', 'completed_at')
    list_filter = ('completed',)
    search_fields = ('student__username', 'lesson__title')
