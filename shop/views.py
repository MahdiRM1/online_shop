from rest_framework import generics, permissions
from rest_framework.response import Response

from .serializers import *


class ProductListView(generics.ListAPIView):
    queryset = Product.objects.all()
    serializer_class = ProductSerializer
    permission_classes = [permissions.AllowAny]

    def get_queryset(self):
        queryset = Product.objects.all()
        category = self.request.GET.get('category')
        if category:
            queryset = queryset.filter(category__slug=category)

        search = self.request.GET.get('search')
        if search:
            queryset = queryset.filter(name__icontains=search)
        return queryset


class ProductDetailView(generics.RetrieveAPIView):
    queryset = Product.objects.all()
    serializer_class = ProductDetailSerializer
    permission_classes = [permissions.AllowAny]

class CartView(generics.RetrieveAPIView):
    queryset = Cart.objects.all()
    serializer_class = CartSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_object(self):
        (cart, _) = Cart.objects.get_or_create(user=self.request.user)
        return cart

class CartAddView(generics.CreateAPIView):
    permission_classes = [permissions.IsAuthenticated]
    def create(self, request, *args, **kwargs):
        cart, _ = Cart.objects.get_or_create(user=request.user)
        cart_item, created = CartItem.objects.get_or_create(product_id=request.data.get('product_id'), cart=cart)
        cart_item.quantity += int(request.data.get('quantity'))
        cart_item.save()
        return Response({'message': 'added'})

class CartItemUpdateView(generics.UpdateAPIView):
    permission_classes = [permissions.IsAuthenticated]
    def update(self, request, *args, **kwargs):
        cart_item = CartItem.objects.get(id=kwargs['pk'])
        cart_item.quantity = int(request.data.get('quantity'))
        cart_item.save()
        return Response({'message': 'updated'})

class CartItemDeleteView(generics.DestroyAPIView):
    permission_classes = [permissions.IsAuthenticated]
    queryset = CartItem.objects.all()
    serializer_class = CartItemSerializer

class CheckoutView(generics.CreateAPIView):
    permission_classes = [permissions.IsAuthenticated]
    def create(self, request, *args, **kwargs):
        cart = Cart.objects.get(user=request.user)
        cart_items = CartItem.objects.filter(cart=cart)
        order = Order.objects.create(user=request.user, total=0)
        for cart_item in cart_items:
            OrderItem.objects.create(order=order, product=cart_item.product, quantity=cart_item.quantity, price=cart_item.product.price)
            order.total += cart_item.quantity * cart_item.product.price
        order.save()
        cart_items.delete()
        return Response({'message': 'successfully created', 'order_id': order.id})

class OrderListView(generics.ListAPIView):
    permission_classes = [permissions.IsAuthenticated]
    queryset = Order.objects.all()
    serializer_class = OrderSerializer

    def get_queryset(self):
        return self.queryset.filter(user=self.request.user)

class RegisterView(generics.CreateAPIView):
    permission_classes = [permissions.AllowAny]
    queryset = User.objects.all()
    serializer_class = RegisterSerializer