# Generated manually for safe refactoring
from django.db import migrations, models

class Migration(migrations.Migration):

    dependencies = [
        ('core', '0004_rename_created_at_ngoprofile_submitted_at_and_more'),
    ]

    operations = [
        # Renames
        migrations.RenameField(
            model_name='ngoprofile',
            old_name='ngo_name',
            new_name='organization_name',
        ),
        migrations.RenameField(
            model_name='ngoprofile',
            old_name='ngo_type',
            new_name='registration_type',
        ),
        migrations.RenameField(
            model_name='ngoprofile',
            old_name='website_links',
            new_name='official_website',
        ),
        migrations.RenameField(
            model_name='ngoprofile',
            old_name='founder_name',
            new_name='authorized_person_name',
        ),
        migrations.RenameField(
            model_name='ngoprofile',
            old_name='pan_card',
            new_name='pan_document',
        ),
        migrations.RenameField(
            model_name='ngoprofile',
            old_name='gst_doc',
            new_name='gst_certificate',
        ),
        migrations.RenameField(
            model_name='ngoprofile',
            old_name='twelve_a_doc',
            new_name='certificate_12A',
        ),
        migrations.RenameField(
            model_name='ngoprofile',
            old_name='eighty_g_doc',
            new_name='certificate_80G',
        ),
        
        # Additions
        migrations.AddField(
            model_name='ngoprofile',
            name='gst_number',
            field=models.CharField(blank=True, max_length=50, null=True),
        ),
        migrations.AddField(
            model_name='ngoprofile',
            name='ngo_logo',
            field=models.FileField(blank=True, null=True, upload_to='ngo_documents/logos/'),
        ),
        migrations.AddField(
            model_name='ngoprofile',
            name='email',
            field=models.EmailField(blank=True, max_length=255, null=True),
        ),
        migrations.AddField(
            model_name='ngoprofile',
            name='city',
            field=models.CharField(blank=True, max_length=100, null=True),
        ),
        migrations.AddField(
            model_name='ngoprofile',
            name='pin_code',
            field=models.CharField(blank=True, max_length=20, null=True),
        ),
        migrations.AddField(
            model_name='ngoprofile',
            name='authorized_person_designation',
            field=models.CharField(blank=True, max_length=100, null=True),
        ),
    ]
