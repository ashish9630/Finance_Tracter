from django.contrib import admin
from .models import Transaction


@admin.register(Transaction)
class TransactionAdmin(admin.ModelAdmin):
    list_display = ['id', 'user', 'type', 'category', 'amount', 'date']
    list_filter = ['type', 'category']
    search_fields = ['category', 'notes']
