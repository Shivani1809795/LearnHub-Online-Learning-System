from rest_framework import serializers
from .models import Enrollment


class EnrollmentSerializer(serializers.ModelSerializer):
    course_title = serializers.CharField(
        source='course.title',
        read_only=True
    )

    class Meta:
        model = Enrollment
        fields = [
            'id',
            'course',
            'course_title',
            'status',
            'enrolled_at',
        ]
        read_only_fields = ['id', 'status', 'enrolled_at']

    def validate_course(self, course):
        if not course.is_published:
            raise serializers.ValidationError(
                "You can only enroll in published courses."
            )
        return course