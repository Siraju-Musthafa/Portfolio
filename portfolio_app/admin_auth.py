from rest_framework_simplejwt.serializers import TokenObtainPairSerializer
from rest_framework_simplejwt.views import TokenObtainPairView
from rest_framework.exceptions import AuthenticationFailed


class AdminTokenSerializer(TokenObtainPairSerializer):

    def validate(self, attrs):
        data = super().validate(attrs)

        if not self.user.is_staff or not self.user.is_active:
            raise AuthenticationFailed(
                "You are not authorized to access the admin dashboard."
            )

        data["user"] = {
            "id": self.user.id,
            "username": self.user.username,
            "email": self.user.email,
            "is_staff": self.user.is_staff,
        }

        return data


class AdminLoginView(TokenObtainPairView):
    serializer_class = AdminTokenSerializer