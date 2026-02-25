from django.contrib import admin
from django.contrib.admin import register

from shop.models import *

@register(Category)
class CategoryAdmin(admin.ModelAdmin):
    list_display = ('name', 'slug')

@register(Product)
class ProductAdmin(admin.ModelAdmin):
    list_display = ('name', 'price', 'stock', 'rating')

@register(Cart)
class CartAdmin(admin.ModelAdmin):
    list_display = ['user']

@register(Order)
class OrderAdmin(admin.ModelAdmin):
    list_display = ['user', 'status', 'total', 'created_at']