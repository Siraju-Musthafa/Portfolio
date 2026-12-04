
from rest_framework.generics import (
    ListAPIView,
    RetrieveAPIView,
)
from rest_framework.permissions import AllowAny

from .models import (
    Project,
    Skill,
    Experience,
    Service,
)

from .serializers import (
    ProjectSerializer,
    SkillSerializer,
    ExperienceSerializer,
    ServiceSerializer,
)


class ProjectListAPIView(ListAPIView):
    serializer_class = ProjectSerializer
    permission_classes = [AllowAny]

    def get_queryset(self):
        queryset = Project.objects.filter(
            is_published=True
        ).prefetch_related(
            "technologies", "images"
        )

        if self.request.query_params.get("featured") == "true":
            queryset = queryset.filter(is_featured=True)

        return queryset


class ProjectDetailAPIView(RetrieveAPIView):
    serializer_class = ProjectSerializer
    permission_classes = [AllowAny]
    lookup_field = "slug"

    def get_queryset(self):
        return Project.objects.filter(
            is_published=True
        ).prefetch_related(
            "technologies", "images"
        )


class SkillListAPIView(ListAPIView):
    serializer_class = SkillSerializer
    permission_classes = [AllowAny]

    def get_queryset(self):
        return Skill.objects.filter(is_active=True)


class ExperienceListAPIView(ListAPIView):
    serializer_class = ExperienceSerializer
    permission_classes = [AllowAny]

    def get_queryset(self):
        return Experience.objects.filter(is_active=True)


class ServiceListAPIView(ListAPIView):
    serializer_class = ServiceSerializer
    permission_classes = [AllowAny]

    def get_queryset(self):
        return Service.objects.filter(is_active=True)




from rest_framework import generics
from rest_framework.permissions import AllowAny

from .models import ContactEnquiry
from .serializers import ContactEnquirySerializer


class ContactEnquiryCreateView(generics.CreateAPIView):
    queryset = ContactEnquiry.objects.all()
    serializer_class = ContactEnquirySerializer
    permission_classes = [AllowAny]
