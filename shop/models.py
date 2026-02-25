from django.contrib.auth.models import User
from django.db import models

class Category(models.Model):
    name = models.CharField(max_length=50)
    slug = models.SlugField(max_length=50, unique=True)

    class Meta:
        verbose_name_plural = 'Categories'

    def __str__(self):
        return self.name

class Product(models.Model):
    name = models.CharField(max_length=50)
    description = models.TextField(null=True, blank=True)
    price = models.DecimalField(max_digits=12, decimal_places=0)
    stock = models.IntegerField()
    image = models.ImageField(upload_to='images/', null=True, blank=True)
    rating = models.DecimalField(max_digits=12, decimal_places=0, default=0)
    reviews = models.IntegerField(default=0)
    category = models.ForeignKey(Category, on_delete=models.CASCADE, related_name='products')

    def __str__(self):
        return f'{self.name}-{self.price}'

class ProductSpec(models.Model):
    product = models.ForeignKey(Product, on_delete=models.CASCADE, related_name='specs')
    text = models.TextField()

    def __str__(self):
        return f'{self.product}=>{self.text}'

class  Cart(models.Model):
    user = models.OneToOneField(User, on_delete=models.CASCADE, related_name='cart')

    def __str__(self):
        return self.user.username

class CartItem(models.Model):
    cart = models.ForeignKey(Cart, on_delete=models.CASCADE, related_name='cart_items')
    product = models.ForeignKey(Product, on_delete=models.CASCADE, related_name='cart_items')
    quantity = models.IntegerField(default=0)

    def __str__(self):
        return f'{self.product}-{self.quantity}'

class Order(models.Model):
    PENDING = 1
    PAID = 2
    SHIPPED = 3
    DELIVERED = 4

    STATUS_TYPES = (
        (PENDING, 'Pending'),
        (PAID, 'Paid'),
        (SHIPPED, 'Shipped'),
        (DELIVERED, 'Delivered'),
    )

    user = models.ForeignKey(User, on_delete=models.CASCADE, related_name='orders')
    status = models.PositiveSmallIntegerField(choices=STATUS_TYPES, default=PENDING)
    total = models.DecimalField(max_digits=12, decimal_places=0)
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f'{self.user}-{self.status}-{self.total}-{self.created_at}'

class OrderItem(models.Model):
    order = models.ForeignKey(Order, on_delete=models.CASCADE, related_name='order_items')
    product = models.ForeignKey(Product, on_delete=models.CASCADE, related_name='order_items')
    quantity = models.IntegerField(default=0)
    price = models.DecimalField(max_digits=12, decimal_places=0)

    def __str__(self):
        return f'{self.product}-{self.quantity}-{self.price}'