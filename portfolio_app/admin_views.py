
from rest_framework import viewsets
from rest_framework.permissions import IsAdminUser
from rest_framework.parsers import (
    MultiPartParser,
    FormParser,
    JSONParser,
)

from .models import (
    Project,
    ProjectImage,
    Skill,
    Experience,
    Education,
    Service,
    ContactEnquiry,
)

from .admin_serializers import (
    AdminProjectSerializer,
    AdminProjectImageSerializer,
    AdminSkillSerializer,
    AdminExperienceSerializer,
    AdminEducationSerializer,
    AdminServiceSerializer,
    AdminContactEnquirySerializer,
)


class AdminBaseViewSet(viewsets.ModelViewSet):
    permission_classes = [IsAdminUser]
    parser_classes = [
        MultiPartParser,
        FormParser,
        JSONParser,
    ]


class AdminProjectViewSet(AdminBaseViewSet):
    queryset = Project.objects.all().prefetch_related(
        "technologies",
        "images",
    ).order_by("-id")

    serializer_class = AdminProjectSerializer


class AdminProjectImageViewSet(AdminBaseViewSet):
    queryset = ProjectImage.objects.select_related(
        "project"
    ).order_by("project_id", "order", "id")

    serializer_class = AdminProjectImageSerializer


class AdminSkillViewSet(AdminBaseViewSet):
    queryset = Skill.objects.all().order_by("order", "name")
    serializer_class = AdminSkillSerializer


class AdminExperienceViewSet(AdminBaseViewSet):
    queryset = Experience.objects.all().order_by("order", "-start_date")
    serializer_class = AdminExperienceSerializer


class AdminEducationViewSet(AdminBaseViewSet):
    queryset = Education.objects.all().order_by("order", "-id")
    serializer_class = AdminEducationSerializer


class AdminServiceViewSet(AdminBaseViewSet):
    queryset = Service.objects.all().order_by("order", "title")
    serializer_class = AdminServiceSerializer


class AdminContactEnquiryViewSet(AdminBaseViewSet):
    queryset = ContactEnquiry.objects.all().order_by("-created_at")
    serializer_class = AdminContactEnquirySerializer

    http_method_names = [
        "get",
        "patch",
        "delete",
        "head",
        "options",
    ]
