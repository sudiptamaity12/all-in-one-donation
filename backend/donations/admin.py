from django.contrib import admin
from .models import Campaign, Donation, Claim, PaymentConfig, MoneyDonation

admin.site.register(Campaign)
admin.site.register(Donation)
admin.site.register(Claim)
admin.site.register(PaymentConfig)
admin.site.register(MoneyDonation)