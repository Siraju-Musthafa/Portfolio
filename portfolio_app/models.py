
from django.db import models
from django.core.validators import MinValueValidator, MaxValueValidator
from django.utils.text import slugify
from cloudinary_storage.storage import VideoMediaCloudinaryStorage


# ============================================================
# 1. SKILLS
# ============================================================

class Skill(models.Model):

    CATEGORY_CHOICES = [
        ("frontend", "Frontend Development"),
        ("backend", "Backend Development"),
        ("database", "Database"),
        ("tools", "Tools & Technologies"),
        ("other", "Other"),
    ]

    name = models.CharField(max_length=100)

    category = models.CharField(
        max_length=30,
        choices=CATEGORY_CHOICES,
        default="backend",
    )

    icon = models.ImageField(
        upload_to="skills/",
        blank=True,
        null=True,
    )

    proficiency = models.PositiveIntegerField(
        default=80,
        validators=[
            MinValueValidator(0),
            MaxValueValidator(100),
        ],
    )

    order = models.PositiveIntegerField(default=0)

    is_active = models.BooleanField(default=True)

    class Meta:
        ordering = ["order", "name"]

    def __str__(self):
        return self.name


# ============================================================
# 2. PROJECTS
# ============================================================

class Project(models.Model):

    STATUS_CHOICES = [
        ("completed", "Completed"),
        ("ongoing", "Ongoing"),
        ("planned", "Planned"),
    ]

    title = models.CharField(max_length=200)

    slug = models.SlugField(
        max_length=250,
        unique=True,
        blank=True,
    )

    short_description = models.TextField()
    description = models.TextField()

    thumbnail = models.ImageField(
        upload_to="projects/thumbnails/",
        blank=True,
        null=True,
    )

    preview_video = models.FileField(
        upload_to="projects/videos/",
        storage=VideoMediaCloudinaryStorage(),
        blank=True,
        null=True,
    )

    banner_image = models.ImageField(
        upload_to="projects/banners/",
        blank=True,
        null=True,
    )

    technologies = models.ManyToManyField(
        Skill,
        related_name="projects",
        blank=True,
    )

    features = models.TextField(blank=True)
    challenges = models.TextField(blank=True)
    solutions = models.TextField(blank=True)

    github_url = models.URLField(blank=True)
    live_url = models.URLField(blank=True)

    status = models.CharField(
        max_length=20,
        choices=STATUS_CHOICES,
        default="completed",
    )

    is_featured = models.BooleanField(default=False)
    is_published = models.BooleanField(default=True)

    order = models.PositiveIntegerField(default=0)

    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ["order", "-created_at"]

    def save(self, *args, **kwargs):
        if not self.slug:
            base_slug = slugify(self.title) or "project"
            slug = base_slug
            counter = 2

            while Project.objects.filter(
                slug=slug
            ).exclude(pk=self.pk).exists():
                slug = f"{base_slug}-{counter}"
                counter += 1

            self.slug = slug

        super().save(*args, **kwargs)

    def __str__(self):
        return self.title

# ============================================================
# 3. PROJECT IMAGES
# ============================================================

class ProjectImage(models.Model):

    project = models.ForeignKey(
        Project,
        on_delete=models.CASCADE,
        related_name="images",
    )

    image = models.ImageField(
        upload_to="projects/gallery/",
    )

    caption = models.CharField(
        max_length=250,
        blank=True,
    )

    order = models.PositiveIntegerField(default=0)

    class Meta:
        ordering = ["order", "id"]

    def __str__(self):
        return f"{self.project.title} - Image"


# ============================================================
# 4. EXPERIENCE
# ============================================================

class Experience(models.Model):

    company_name = models.CharField(max_length=200)

    job_title = models.CharField(max_length=200)

    employment_type = models.CharField(
        max_length=100,
        blank=True,
    )

    location = models.CharField(
        max_length=200,
        blank=True,
    )

    start_date = models.DateField()

    end_date = models.DateField(
        blank=True,
        null=True,
    )

    currently_working = models.BooleanField(default=False)

    description = models.TextField()

    company_logo = models.ImageField(
        upload_to="experience/",
        blank=True,
        null=True,
    )

    order = models.PositiveIntegerField(default=0)

    is_active = models.BooleanField(default=True)

    class Meta:
        ordering = ["order", "-start_date"]

    def __str__(self):
        return f"{self.job_title} - {self.company_name}"


# ============================================================
# 5. SERVICES
# ============================================================

class Service(models.Model):

    title = models.CharField(max_length=200)

    slug = models.SlugField(
        max_length=250,
        unique=True,
        blank=True,
    )

    short_description = models.TextField()

    description = models.TextField(blank=True)

    icon = models.ImageField(
        upload_to="services/icons/",
        blank=True,
        null=True,
    )

    image = models.ImageField(
        upload_to="services/",
        blank=True,
        null=True,
    )

    order = models.PositiveIntegerField(default=0)

    is_active = models.BooleanField(default=True)

    def save(self, *args, **kwargs):
        if not self.slug:
            base_slug = slugify(self.title) or "service"
            slug = base_slug
            counter = 2

            while Service.objects.filter(
                slug=slug
            ).exclude(pk=self.pk).exists():
                slug = f"{base_slug}-{counter}"
                counter += 1

            self.slug = slug

        super().save(*args, **kwargs)

    class Meta:
        ordering = ["order", "title"]

    def __str__(self):
        return self.title



# ============================================================
# 6.contact inquiries
# ===========================================================

from django.db import models


class ContactEnquiry(models.Model):
    name = models.CharField(max_length=150)
    email = models.EmailField()
    subject = models.CharField(max_length=255)
    message = models.TextField()

    is_read = models.BooleanField(default=False)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["-created_at"]
        verbose_name = "Contact Enquiry"
        verbose_name_plural = "Contact Enquiries"

    def __str__(self):
        return f"{self.name} - {self.subject}"



class Education(models.Model):
    degree = models.CharField(max_length=200)
    institution = models.CharField(max_length=250)
    location = models.CharField(max_length=200, blank=True)

    start_date = models.CharField(max_length=50, blank=True)
    end_date = models.CharField(max_length=50, blank=True)

    currently_studying = models.BooleanField(default=False)
    description = models.TextField(blank=True)

    order = models.PositiveIntegerField(default=0)
    is_active = models.BooleanField(default=True)

    class Meta:
        ordering = ["order", "-id"]

    def __str__(self):
        return f"{self.degree} - {self.institution}"