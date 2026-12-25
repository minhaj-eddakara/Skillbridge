from django.contrib.auth import authenticate
from django.contrib.auth.password_validation import validate_password
from rest_framework import serializers
from businesses.models import BusinessProfile
from students.models import StudentProfile
from .models import User


class UserSerializer(serializers.ModelSerializer):
    avatar = serializers.SerializerMethodField()
    company_name = serializers.SerializerMethodField()

    class Meta:
        model = User
        fields = [
            "id",
            "email",
            "full_name",
            "role",
            "phone",
            "is_active",
            "is_demo",
            "avatar",
            "company_name",
            "created_at",
        ]
        read_only_fields = ["id", "email", "role", "is_active", "is_demo", "created_at"]

    def get_avatar(self, obj):
        request = self.context.get("request")
        url = None
        if obj.role == "student" and hasattr(obj, "student_profile") and obj.student_profile.avatar:
            url = obj.student_profile.avatar.url
        elif obj.role == "business" and hasattr(obj, "business_profile") and obj.business_profile.logo:
            url = obj.business_profile.logo.url
        if url and request:
            return request.build_absolute_uri(url)
        return url

    def get_company_name(self, obj):
        if obj.role == "business" and hasattr(obj, "business_profile"):
            return obj.business_profile.company_name
        return None


class RegisterSerializer(serializers.Serializer):
    email = serializers.EmailField()
    password = serializers.CharField(write_only=True, min_length=8)
    confirm_password = serializers.CharField(write_only=True, required=False)
    full_name = serializers.CharField(max_length=150)
    role = serializers.ChoiceField(choices=["student", "business"])
    phone = serializers.CharField(max_length=20, required=False, allow_blank=True, default="")
    # Optional role-specific fields
    company_name = serializers.CharField(max_length=180, required=False, allow_blank=True, default="")
    industry = serializers.CharField(max_length=120, required=False, allow_blank=True, default="")
    district = serializers.CharField(max_length=80, required=False, allow_blank=True, default="")
    education = serializers.CharField(max_length=200, required=False, allow_blank=True, default="")
    institution = serializers.CharField(max_length=200, required=False, allow_blank=True, default="")

    def validate_email(self, value):
        email = value.strip().lower()
        if User.objects.filter(email=email).exists():
            raise serializers.ValidationError("An account with this email already exists.")
        return email

    def validate_password(self, value):
        validate_password(value)
        return value

    def validate(self, attrs):
        confirm = attrs.get("confirm_password")
        if confirm is not None and attrs["password"] != confirm:
            raise serializers.ValidationError({"confirm_password": "Passwords do not match."})
        if attrs["role"] == "business" and not attrs.get("company_name", "").strip():
            raise serializers.ValidationError(
                {"company_name": "Company or business name is required."}
            )
        return attrs

    def create(self, validated_data):
        role = validated_data["role"]
        user = User.objects.create_user(
            email=validated_data["email"],
            password=validated_data["password"],
            full_name=validated_data["full_name"].strip(),
            role=role,
            phone=validated_data.get("phone", "").strip(),
        )
        if role == "student":
            StudentProfile.objects.create(
                user=user,
                district=validated_data.get("district", "").strip(),
                location=validated_data.get("district", "").strip(),
                education=validated_data.get("education", "").strip(),
                institution=validated_data.get("institution", "").strip(),
            )
        elif role == "business":
            BusinessProfile.objects.create(
                user=user,
                company_name=validated_data["company_name"].strip(),
                industry=validated_data.get("industry", "").strip(),
                district=validated_data.get("district", "").strip(),
                location=validated_data.get("district", "").strip(),
                contact_email=user.email,
                contact_phone=user.phone,
            )
        return user


class LoginSerializer(serializers.Serializer):
    email = serializers.EmailField()
    password = serializers.CharField(write_only=True)

    def validate(self, attrs):
        email = attrs["email"].strip().lower()
        password = attrs["password"]
        user = authenticate(username=email, password=password)
        if not user:
            raise serializers.ValidationError("Invalid email or password.")
        if not user.is_active:
            raise serializers.ValidationError("This account has been deactivated.")
        attrs["user"] = user
        return attrs


class ChangePasswordSerializer(serializers.Serializer):
    current_password = serializers.CharField(write_only=True)
    new_password = serializers.CharField(write_only=True, min_length=8)

    def validate_new_password(self, value):
        validate_password(value)
        return value
