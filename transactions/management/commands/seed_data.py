from django.core.management.base import BaseCommand
from django.contrib.auth.models import User
from transactions.models import Transaction


SAMPLE_TRANSACTIONS = [
    {'amount': 5000.00, 'type': 'income',  'category': 'Salary',       'date': '2024-01-01', 'notes': 'Monthly salary'},
    {'amount': 200.00,  'type': 'expense', 'category': 'Groceries',    'date': '2024-01-03', 'notes': 'Weekly groceries'},
    {'amount': 1500.00, 'type': 'income',  'category': 'Freelance',    'date': '2024-01-10', 'notes': 'Web project'},
    {'amount': 80.00,   'type': 'expense', 'category': 'Transport',    'date': '2024-01-12', 'notes': 'Bus pass'},
    {'amount': 300.00,  'type': 'expense', 'category': 'Utilities',    'date': '2024-01-15', 'notes': 'Electricity bill'},
    {'amount': 50.00,   'type': 'expense', 'category': 'Entertainment','date': '2024-01-20', 'notes': 'Movie night'},
    {'amount': 800.00,  'type': 'income',  'category': 'Bonus',        'date': '2024-01-25', 'notes': 'Performance bonus'},
    {'amount': 120.00,  'type': 'expense', 'category': 'Groceries',    'date': '2024-01-28', 'notes': 'Monthly stock-up'},
]


class Command(BaseCommand):
    help = 'Seed the database with sample users and transactions'

    def handle(self, *args, **kwargs):
        admin, _ = User.objects.get_or_create(username='admin')
        admin.set_password('admin123')
        admin.is_staff = True
        admin.is_superuser = True
        admin.save()

        viewer, _ = User.objects.get_or_create(username='viewer')
        viewer.set_password('viewer123')
        viewer.is_staff = False
        viewer.save()

        Transaction.objects.filter(user=admin).delete()
        for t in SAMPLE_TRANSACTIONS:
            Transaction.objects.create(user=admin, **t)

        self.stdout.write(self.style.SUCCESS(
            "Seeded %d transactions.\n"
            "  Admin  -> username: admin  | password: admin123\n"
            "  Viewer -> username: viewer | password: viewer123"
            % len(SAMPLE_TRANSACTIONS)
        ))
