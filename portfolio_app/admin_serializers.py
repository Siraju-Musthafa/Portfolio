from rest_framework import serializers

from .models import (
    Project,
    ProjectImage,
    Skill,
    Experience,
    Education,
    Service,
    ContactEnquiry,
)


class AdminProjectImageSerializer(serializers.ModelSerializer):
    class Meta:
        model = ProjectImage
        fields = "__all__"




class AdminProjectSerializer(serializers.ModelSerializer):
    class Meta:
        model = Project
        fields = "__all__"


class AdminSkillSerializer(serializers.ModelSerializer):
    class Meta:
        model = Skill
        fields = "__all__"


class AdminExperienceSerializer(serializers.ModelSerializer):
    class Meta:
        model = Experience
        fields = "__all__"


class AdminServiceSerializer(serializers.ModelSerializer):
    class Meta:
        model = Service
        fields = "__all__"


class AdminContactEnquirySerializer(serializers.ModelSerializer):
    class Meta:
        model = ContactEnquiry
        fields = "__all__"
        read_only_fields = (
            "name",
            "email",
            "subject",
            "message",
            "created_at",
        )



class AdminEducationSerializer(serializers.ModelSerializer):
    class Meta:
        model = Education
        fields = "__all__"