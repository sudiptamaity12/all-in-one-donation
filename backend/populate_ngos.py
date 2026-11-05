from core.models import User, NGOProfile

ngo_users = User.objects.filter(is_ngo=True)

for user in ngo_users:
    NGOProfile.objects.get_or_create(user=user)
    
print(f"Created profiles for {ngo_users.count()} NGO users.")
