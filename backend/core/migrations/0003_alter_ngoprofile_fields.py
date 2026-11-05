# Generated manually to make NGOProfile fields nullable and blank

from django.db import migrations, models


class Migration(migrations.Migration):

    dependencies = [
        ('core', '0002_ngoprofile'),
    ]

    operations = [
        migrations.AlterField(
            model_name='ngoprofile',
            name='pan_number',
            field=models.CharField(blank=True, max_length=50, null=True, unique=True),
        ),
        migrations.AlterField(
            model_name='ngoprofile',
            name='founder_name',
            field=models.CharField(blank=True, max_length=255, null=True),
        ),
        migrations.AlterField(
            model_name='ngoprofile',
            name='phone',
            field=models.CharField(blank=True, max_length=50, null=True),
        ),
        migrations.AlterField(
            model_name='ngoprofile',
            name='address',
            field=models.TextField(blank=True, null=True),
        ),
        migrations.AlterField(
            model_name='ngoprofile',
            name='description',
            field=models.TextField(blank=True, null=True),
        ),
        migrations.AlterField(
            model_name='ngoprofile',
            name='registration_certificate',
            field=models.FileField(blank=True, null=True, upload_to='ngo_documents/certificates/'),
        ),
        migrations.AlterField(
            model_name='ngoprofile',
            name='pan_card',
            field=models.FileField(blank=True, null=True, upload_to='ngo_documents/pan_cards/'),
        ),
    ]
