
from django.contrib import admin
from .models import Category, Course


@admin.register(Category)
class CategoryAdmin(admin.ModelAdmin):
    list_display = ('id', 'name')
    search_fields = ('name',)


@admin.register(Course)
class CourseAdmin(admin.ModelAdmin):
    list_display = (
        'id',
        'title',
        'instructor',
        'category',
        'price',
        'level',
        'is_published',
    )

    list_filter = ('level', 'is_published', 'category')
    search_fields = ('title', 'description')
