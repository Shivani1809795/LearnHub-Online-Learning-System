
from rest_framework import serializers
from .models import LessonProgress


class LessonProgressSerializer(serializers.ModelSerializer):

    lesson_title = serializers.CharField(
        source='lesson.title',
        read_only=True
    )

    class Meta:
        model = LessonProgress
        fields = [
            'id',
            'lesson',
            'lesson_title',
            'completed',
            'completed_at',
        ]
        read_only_fields = ['id', 'completed_at']

    def validate_lesson(self, lesson):
        user = self.context['request'].user

        is_enrolled = lesson.course.enrollments.filter(
            student=user,
            status='ACTIVE'
        ).exists()

        if not is_enrolled:
            raise serializers.ValidationError(
                "You must be enrolled in this course."
            )

        return lesson
