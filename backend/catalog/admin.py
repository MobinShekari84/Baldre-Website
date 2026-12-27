from django import forms
from django.contrib import admin
from .models import Category, Product, ArchitecturalProject, NewsHighlight, ConsultationInquiry, HomepageSection, Studio


class WebPForm(forms.ModelForm):
    def clean(self):
        data = super().clean()
        for field in self.files:
            image = getattr(data.get(field), "image", None)
            if image and image.format != "WEBP":
                self.add_error(field, "فقط تصویر با فرمت WebP بارگذاری کنید.")
        return data


class HomepageSectionForm(WebPForm):
    class Meta:
        model = HomepageSection
        fields = ("title_fa", "title_en", "body_fa", "body_en", "image", "image_2", "image_3")

@admin.register(HomepageSection)
class HomepageSectionAdmin(admin.ModelAdmin):
    form = HomepageSectionForm
    list_display = ("section", "title_fa", "title_en")
    readonly_fields = ("section",)
    ordering = ("pk",)

    def get_fieldsets(self, request, obj=None):
        images = ("image", "image_2", "image_3") if obj and obj.section == HomepageSection.Section.STUDIO else ("image",)
        if obj and obj.section == HomepageSection.Section.PRODUCT:
            images = ("image", "image_2")
        return (
            (None, {"fields": ("section",), "description": "تغییرات بعد از ذخیره در صفحهٔ خانه نمایش داده می‌شوند."}),
            ("فارسی", {"fields": ("title_fa", "body_fa"), "description": "فیلد خالی از متن اصلی قالب استفاده می‌کند."}),
            ("English", {"fields": ("title_en", "body_en"), "description": "Empty fields use the original template copy."}),
            ("تصاویر WebP", {
                "fields": images,
                "description": "تصویر اول روز و تصویر دوم شب، با قاب یکسان." if obj and obj.section == "product" else "تصاویر به ترتیب شماره نمایش داده می‌شوند. اگر تصویری انتخاب نشود، تصویر اصلی قالب نمایش داده می‌شود.",
            }),
        )

    def has_add_permission(self, request):
        return False

    def has_delete_permission(self, request, obj=None):
        return False


@admin.register(Category)
class CategoryAdmin(admin.ModelAdmin):
    list_display = ('name_fa', 'name_en', 'slug', 'product_count', 'order')
    prepopulated_fields = {'slug': ('name_en',)}
    list_editable = ('product_count', 'order')
    search_fields = ('name_fa', 'name_en')


@admin.register(Product)
class ProductAdmin(admin.ModelAdmin):
    form = WebPForm
    list_display = (
        'sku', 'name_fa', 'name_en', 'category',
        'wattage_w', 'luminous_flux_lm', 'color_rendering_index_cri',
        'ip_rating', 'is_featured', 'order'
    )
    list_filter = ('category', 'is_featured', 'ip_rating', 'color_rendering_index_cri')
    search_fields = ('sku', 'name_fa', 'name_en', 'short_description_fa', 'short_description_en')
    list_editable = ('is_featured', 'order')
    prepopulated_fields = {'slug': ('name_en',)}
    fieldsets = (
        ('۱. هویت و معرفی محصول (Core Identity - Bilingual)', {
            'fields': (
                ('name_fa', 'name_en'),
                ('sku', 'slug', 'category'),
                ('designer_fa', 'designer_en', 'year'),
                'short_description_fa', 'short_description_en',
                'long_description_fa', 'long_description_en',
                ('is_featured', 'order'),
            )
        }),
        ('۲. مشخصات فیزیکی و متریال (Physical & Material Specs)', {
            'fields': (
                ('finish_color_fa', 'finish_color_en'),
                ('mounting_type_fa', 'mounting_type_en'),
                ('weight_kg', 'suspension_cable_max_mm'),
                'dimensions',
                ('materials_fa', 'materials_en'),
            )
        }),
        ('۳. مشخصات الکتریکی و فتومتریک (Electrical & Photometric)', {
            'fields': (
                ('light_source_fa', 'light_source_en'),
                ('wattage_w', 'luminous_flux_lm', 'beam_angle_degrees'),
                ('color_temperature_cct_fa', 'color_temperature_cct_en', 'color_rendering_index_cri'),
                ('dimmability_fa', 'dimmability_en'),
                ('input_voltage', 'driver_location_fa', 'driver_location_en'),
            )
        }),
        ('۴. استانداردها و محیط نصب (Compliance & IP)', {
            'fields': (
                ('ip_rating', 'energy_class'),
                ('insulation_class_fa', 'insulation_class_en'),
            )
        }),
        ('۵. تصاویر، فایل‌های فنی معماران و واریانت‌ها (Media, IES/CAD & Variants)', {
            'description': 'عکس‌های WebP را مستقیم بارگذاری کنید. عکس‌های اصلی و دوم بر مسیرهای قبلی اولویت دارند.',
            'fields': (
                'cover', 'alternate', 'hero_image_url',
                'gallery_images',
                'dimension_diagram_url',
                'professional_downloads',
                'variants',
            )
        }),
    )


class ProjectForm(WebPForm):
    luminaires_used = forms.MultipleChoiceField(label="چراغ‌های پروژه", required=False,
        widget=forms.CheckboxSelectMultiple)

    class Meta:
        model = ArchitecturalProject
        fields = "__all__"

    def __init__(self, *args, **kwargs):
        super().__init__(*args, **kwargs)
        lights = {p.sku: f"{p.name_fa} — {p.sku}" for p in Product.objects.all()}
        for sku in self.instance.luminaires_used or []:
            lights.setdefault(sku, sku)
        self.fields["luminaires_used"].choices = lights.items()

    def clean_metrics_json(self):
        value = self.cleaned_data["metrics_json"]
        if value is not None and not isinstance(value, dict):
            raise forms.ValidationError("مشخصات باید به صورت شیء JSON باشند.")
        return value or {}

    def clean(self):
        data = super().clean()
        if not data.get("cover") and not data.get("image_url"):
            self.add_error("cover", "عکس اصلی یا مسیر تصویر را وارد کنید.")
        return data


@admin.register(ArchitecturalProject)
class ArchitecturalProjectAdmin(admin.ModelAdmin):
    form = ProjectForm
    list_display = ('code', 'title_fa', 'title_en', 'location_fa', 'architect_fa', 'year', 'order')
    list_editable = ('order',)
    search_fields = ('code', 'title_fa', 'title_en', 'location_fa', 'architect_fa')
    prepopulated_fields = {'slug': ('title_en',)}
    fieldsets = (
        ('۱. مشخصات هویتی و مکانی پروژه (Identity & Location)', {
            'fields': (
                ('code', 'slug', 'order'),
                ('title_fa', 'title_en'),
                ('location_fa', 'location_en'),
                ('architect_fa', 'architect_en'),
                ('sector_fa', 'sector_en', 'year'),
            )
        }),
        ('۲. متن معرفی، چالش معماری و راهکار نورپردازی (Editorial Narrative)', {
            'fields': (
                ('summary_fa', 'summary_en'),
                ('description_fa', 'description_en'),
                ('challenge_fa', 'challenge_en'),
                ('solution_fa', 'solution_en'),
            )
        }),
        ('۳. تصاویر، گالری و متریال (Media & Gallery)', {
            'fields': (
                'cover', 'alternate', 'image_url',
                'gallery_images',
            ),
            'description': 'عکس‌های WebP را مستقیم بارگذاری کنید. در صورت بارگذاری، عکس‌ها بر مسیرهای قبلی اولویت دارند.'
        }),
        ('۴. چراغ‌های استفاده‌شده و شاخص‌های فنی (Luminaires & Technical Metrics)', {
            'fields': (
                'luminaires_used',
                'metrics_json',
            ),
            'description': 'چراغ‌ها را انتخاب کنید. مشخصات اختیاری، نمونه: {"area_sqm": 100, "cri": ">90", "cct": "3000K", "control": "DALI"}'
        }),
    )


@admin.register(NewsHighlight)
class NewsHighlightAdmin(admin.ModelAdmin):
    list_display = ('title_fa', 'title_en', 'category_fa', 'date_fa', 'order')
    list_editable = ('order',)
    prepopulated_fields = {'slug': ('title_en',)}


@admin.register(ConsultationInquiry)
class ConsultationInquiryAdmin(admin.ModelAdmin):
    list_display = ("full_name", "phone_or_email", "project_type", "created_at", "notified_at", "handled")
    readonly_fields = ("full_name", "phone_or_email", "company_or_studio", "project_type", "message", "created_at", "notified_at")
    list_editable = ("handled",)
    list_filter = ("handled", ("notified_at", admin.EmptyFieldListFilter))
    search_fields = ("full_name", "company_or_studio", "phone_or_email", "message")
    actions = ["retry"]

    def has_add_permission(self, request):
        return False

    @admin.action(description="ارسال دوبارهٔ اعلان‌های ارسال‌نشده", permissions=["change"])
    def retry(self, request, queryset):
        from .notifications import notify
        pending = list(queryset.filter(notified_at__isnull=True))
        sent = sum(notify(item) for item in pending)
        self.message_user(request, f"{sent} از {len(pending)} اعلان ارسال شد.", level="warning" if sent < len(pending) else "success")


@admin.register(Studio)
class StudioAdmin(admin.ModelAdmin):
    form = WebPForm
    fieldsets = (
        ("ارتباط با ما", {"fields": ("phone", "email", "inbox", "address_fa", "address_en", "hours_fa", "hours_en", "contact_image")}),
        ("دربارهٔ بالدر", {"fields": ("about_fa", "about_en", "about_image")}),
    )

    def has_add_permission(self, request):
        return False

    def has_delete_permission(self, request, obj=None):
        return False
