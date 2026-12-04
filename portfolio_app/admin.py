
from django.contrib import admin

from .models import (
    Project,
    ProjectImage,
    Skill,
    Experience,
    Service,
)


class ProjectImageInline(admin.TabularInline):
    model = ProjectImage
    extra = 1


@admin.register(Project)
class ProjectAdmin(admin.ModelAdmin):

    list_display = (
        "title",
        "status",
        "is_featured",
        "is_published",
        "order",
    )

    list_filter = (
        "status",
        "is_featured",
        "is_published",
    )

    search_fields = ("title", "description")

    prepopulated_fields = {
        "slug": ("title",),
    }

    filter_horizontal = ("technologies",)

    inlines = [ProjectImageInline]


@admin.register(Skill)
class SkillAdmin(admin.ModelAdmin):

    list_display = (
        "name",
        "category",
        "proficiency",
        "is_active",
        "order",
    )

    list_filter = ("category", "is_active")

    search_fields = ("name",)


@admin.register(Experience)
class ExperienceAdmin(admin.ModelAdmin):

    list_display = (
        "job_title",
        "company_name",
        "start_date",
        "currently_working",
        "is_active",
    )

    list_filter = ("currently_working", "is_active")


@admin.register(Service)
class ServiceAdmin(admin.ModelAdmin):

    list_display = (
        "title",
        "is_active",
        "order",
    )

    list_filter = ("is_active",)

    prepopulated_fields = {
        "slug": ("title",),
    }

    search_fields = ("title",)
