import uuid
from django.db import models
from django.contrib.auth.models import AbstractUser

class CustomUser(AbstractUser):
    uid = models.UUIDField(default=uuid.uuid4 , unique=True ,editable=False)
    display_name = models.CharField(max_length=20, default="Stranger")
    total_shop = models.DecimalField(max_digits=10,decimal_places=1,default=0)
    phon_number = models.CharField(max_length=20,null=True,blank=True,default='01xxxxxx')
    profile_pic = models.ImageField(upload_to='profile/',null=True,blank=True)
    bio = models.TextField(null=True,blank=True)
    total_order = models.SmallIntegerField(default=0)

    create_at = models.DateField(auto_now_add=True)
    utdate_at = models.DateField(auto_now=True)

    def __str__(self):
        return f'name is : {self.display_name}'

class Category(models.Model):
    name = models.CharField(max_length=30)

    def __str__(self):
        return f' Category name is : {self.name}'

class Product(models.Model):
    uid = models.UUIDField(default=uuid.uuid4 , unique=True , editable=False)
    title = models.CharField(max_length=250)
    seo = models.CharField(max_length=255,null=True, blank=True)
    price = models.PositiveIntegerField(default=0)
    actual_price = models.PositiveIntegerField(default=0)
    total_sold = models.SmallIntegerField(default=0)
    total_stock = models.SmallIntegerField(default=0)
    category = models.ForeignKey(Category,on_delete=models.SET_NULL,null=True,blank=True ,related_name='product_category')
    description = models.TextField(default=None)
    avg_retting = models.DecimalField(max_digits=5,decimal_places=1,default=3.5)
    specification = models.TextField(null=True,blank=True)
    extra = models.CharField(max_length=10,null=True,blank=True)

    update_at = models.DateField(auto_now=True)

    def __str__(self):
        return f'Name is : {self.title}'

class Image(models.Model):
    uid = models.UUIDField(default=uuid.uuid4 , unique=True , editable=False)
    product = models.ForeignKey(Product,on_delete=models.CASCADE ,related_name='products')
    img = models.ImageField(upload_to='product/')

    def __str__(self):
        return f'Name is : {self.product.title}'

class Review(models.Model):
    uid = models.UUIDField(default=uuid.uuid4 , unique=True , editable=False)
    user = models.ForeignKey(CustomUser,on_delete=models.CASCADE ,related_name='customuser')
    product = models.ForeignKey(Product,on_delete=models.CASCADE ,related_name='review')
    text = models.TextField(default='')

    def __str__(self):
        return f'Name is : {self.user.display_name}'

ORDER_MODE = [
    ('cod','cash on delivary'),
    ('pre','Pre-paid')
]

class Order(models.Model):
    uid = models.UUIDField(default=uuid.uuid4 , unique=True ,editable=False)
    user = models.ForeignKey(CustomUser,on_delete=models.SET_NULL,null=True,blank=True)
    date = models.DateField(auto_now=True)
    total_price = models.IntegerField(default=0)
    mode = models.CharField(max_length=4,choices=ORDER_MODE,default='cod')

    def __str__(self):
        return f'Order by : {self.user.display_name}'

class Product_List(models.Model):
    order = models.ForeignKey(Order,on_delete=models.CASCADE,related_name='product_list')
    product = models.ForeignKey(Product,on_delete=models.CASCADE,related_name='product_list_item')
    price = models.PositiveIntegerField(default=0)
    quantity = models.PositiveIntegerField(default=0)
    message = models.TextField(null=True,blank=True)
    image = models.TextField(null=True,blank=True)
    def __str__(self):
        return f'Product of : {self.order.id}'

class Address(models.Model):
    name = models.CharField(max_length=30)
    phone = models.CharField(max_length=20)
    email = models.TextField(null=True,blank=True)
    address = models.TextField()

    def __str__(self):
        return f'Address of: {self.name}'

class Payment(models.Model):
    order = models.OneToOneField(Order,on_delete=models.SET_NULL,null=True)
    method = models.TextField()
    transaction_id = models.TextField()
    status = models.BooleanField(default=False)
    account = models.TextField()
    billing_address = models.OneToOneField(Address,on_delete=models.SET_DEFAULT,default='address not found',related_name='billing_address')
    shipping_address = models.OneToOneField(Address,on_delete=models.SET_DEFAULT,default='address not found',related_name='shipping_address')
    def __str__(self):
        return f'Payment of {self.order} : {self.status}'
