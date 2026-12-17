from rest_framework import serializers
from .models import Course, Category


class CategorySerializer(serializers.ModelSerializer):
    class Meta:
        model = Category
        fields = '__all__'


class CourseSerializer(serializers.ModelSerializer):
    instructor_name = serializers.CharField(
        source='instructor.username',
        read_only=True
    )

    category_name = serializers.CharField(
        source='category.name',
        read_only=True
    )

    class Meta:
        model = Course
        fields = [
            'id',
            'title',
            'description',
            'category',
            'category_name',
            'instructor',
            'instructor_name',
            'price',
            'level',
            'thumbnail',
            'is_published',
            'created_at',
            'updated_at',
        ]
        read_only_fields = [
            'id',
            'instructor',
            'created_at',
            'updated_at',
        ]