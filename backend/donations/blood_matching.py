def get_compatible_donor_blood_groups(required_group):
    """
    Returns a list of blood groups that can safely donate to the 'required_group'.
    Note: This is for preliminary matching ONLY. Actual medical compatibility
    must be verified by authorized professionals.
    """
    compatibility_chart = {
        'A+': ['A+', 'A-', 'O+', 'O-'],
        'O+': ['O+', 'O-'],
        'B+': ['B+', 'B-', 'O+', 'O-'],
        'AB+': ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'],
        'A-': ['A-', 'O-'],
        'O-': ['O-'],
        'B-': ['B-', 'O-'],
        'AB-': ['AB-', 'A-', 'B-', 'O-'],
    }
    return compatibility_chart.get(required_group, [])

def get_compatible_recipient_blood_groups(donor_group):
    """
    Returns a list of blood groups that a 'donor_group' can safely donate to.
    """
    compatibility_chart = {
        'A+': ['A+', 'AB+'],
        'O+': ['O+', 'A+', 'B+', 'AB+'],
        'B+': ['B+', 'AB+'],
        'AB+': ['AB+'],
        'A-': ['A+', 'A-', 'AB+', 'AB-'],
        'O-': ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'],
        'B-': ['B+', 'B-', 'AB+', 'AB-'],
        'AB-': ['AB+', 'AB-'],
    }
    return compatibility_chart.get(donor_group, [])
