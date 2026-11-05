# Generated manually for NGOProfile model

# pyrefly: ignore [missing-import]
import django.db.models.deletion
# pyrefly: ignore [missing-import]
from django.conf import settings
# pyrefly: ignore [missing-import]
from django.db import migrations, models


class Migration(migrations.Migration):

    dependencies = [
        ('core', '0001_initial'),
    ]

    operations = [
        migrations.CreateModel(
            name='NGOProfile',
            fields=[
                ('id', models.BigAutoField(auto_created=True, primary_key=True, serialize=False, verbose_name='ID')),
                ('pan_number', models.CharField(max_length=50, unique=True)),
                ('founder_name', models.CharField(max_length=255)),
                ('phone', models.CharField(max_length=50)),
                ('address', models.TextField()),
                ('description', models.TextField()),
                ('website_links', models.CharField(blank=True, max_length=500, null=True)),
                ('registration_certificate', models.FileField(upload_to='ngo_documents/certificates/')),
                ('pan_card', models.FileField(upload_to='ngo_documents/pan_cards/')),
                ('gst_doc', models.FileField(blank=True, null=True, upload_to='ngo_documents/gst_docs/')),
                ('eighty_g_doc', models.FileField(blank=True, null=True, upload_to='ngo_documents/eighty_g_docs/')),
                ('twelve_a_doc', models.FileField(blank=True, null=True, upload_to='ngo_documents/twelve_a_docs/')),
                ('verification_status', models.CharField(choices=[('PENDING', 'Pending'), ('VERIFIED', 'Verified'), ('REJECTED', 'Rejected'), ('SUSPENDED', 'Suspended')], default='PENDING', max_length=20)),
                ('rejection_reason', models.TextField(blank=True, null=True)),
                ('verified_at', models.DateTimeField(blank=True, null=True)),
                ('created_at', models.DateTimeField(auto_now_add=True)),
                ('updated_at', models.DateTimeField(auto_now=True)),
                ('user', models.OneToOneField(on_delete=django.db.models.deletion.CASCADE, related_name='ngo_profile', to=settings.AUTH_USER_MODEL)),
                ('verified_by', models.ForeignKey(blank=True, null=True, on_delete=django.db.models.deletion.SET_NULL, related_name='verified_profiles', to=settings.AUTH_USER_MODEL)),
            ],
        ),
    ]
