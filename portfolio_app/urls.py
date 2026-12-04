from django.urls import path, include
from rest_framework.routers import DefaultRouter

from .views import (
    ProjectListAPIView,
    ProjectDetailAPIView,
    SkillListAPIView,
    ExperienceListAPIView,
    ServiceListAPIView,
    ContactEnquiryCreateView,
)

from .admin_auth import AdminLoginView

from .admin_views import (
    AdminEducationViewSet,
    AdminProjectViewSet,
    AdminSkillViewSet,
    AdminExperienceViewSet,
    AdminServiceViewSet,
    AdminContactEnquiryViewSet,
)

# Admin API router
router = DefaultRouter()

router.register("projects", AdminProjectViewSet, basename="admin-projects")
router.register("skills", AdminSkillViewSet, basename="admin-skills")
router.register("experience", AdminExperienceViewSet, basename="admin-experience")
router.register("services", AdminServiceViewSet, basename="admin-services")
router.register("enquiries", AdminContactEnquiryViewSet, basename="admin-enquiries")
router.register("education", AdminEducationViewSet, basename="admin-education")


urlpatterns = [
    # ---------------- PUBLIC API ----------------
    path("projects/", ProjectListAPIView.as_view(), name="api-projects"),
    path(
        "projects/<slug:slug>/",
        ProjectDetailAPIView.as_view(),
        name="api-project-detail",
    ),
    path("skills/", SkillListAPIView.as_view(), name="api-skills"),
    path("experience/", ExperienceListAPIView.as_view(), name="api-experience"),
    path("services/", ServiceListAPIView.as_view(), name="api-services"),
    path("contact/", ContactEnquiryCreateView.as_view(), name="api-contact-enquiry"),

    # ---------------- ADMIN API ----------------
    path("admin/login/", AdminLoginView.as_view(), name="admin-login"),
    path("admin/", include(router.urls)),
]