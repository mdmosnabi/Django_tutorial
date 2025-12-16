from django.shortcuts import render , redirect
from .models import CustomUser , Product , Image ,Review ,Category ,Order ,Product_List ,Address,Payment
from django.http import HttpResponse ,JsonResponse
import json
from django.contrib.auth.decorators import login_required
from django.contrib.auth import authenticate , login as lg ,logout as lgo
from django.contrib import messages
from django.db.models import Q , When ,Case ,IntegerField ,Value

def home(request):
    product = Product.objects.all()
    category = Category.objects.all()
    context ={
        'products':product,
        'category':category
    }
    return render(request,'home.html',context)

def category(request,id):
    cate = Category.objects.get(id=id)
    product = cate.product_category.all()

    category = Category.objects.all()
    context ={
        'products':product,
        'category':category
    }
    return render(request,'home.html',context)

def category_multi(request):
    if request.method == 'GET':
        ids = [int(i) for i in request.GET.keys()]
        product = Product.objects.filter(category_id__in=ids)

        category = Category.objects.all()
        context ={
            'products':product,
            'category':category
        }
        return render(request,'home.html',context)
    return HttpResponse('Invalid methods')

def max_and_min(request):
    if request.method == 'GET':
        max = request.GET.get('max')
        min = request.GET.get('min')

        product = Product.objects.filter(price__gte=min,price__lte=max)

        category = Category.objects.all()
        context ={
            'products':product,
            'category':category
        }
        return render(request,'home.html',context)
    return HttpResponse('Invalid methods')

def ratting(request,number):
    product = Product.objects.filter(avg_retting__gte=number)

    category = Category.objects.all()
    context ={
        'products':product,
        'category':category
    }
    return render(request,'home.html',context)

def filter_s(request):
    if request.method == 'GET':
        task = request.GET.get('sort')

        product = Product.objects.all().order_by(task)

        category = Category.objects.all()
        context ={
            'products':product,
            'category':category
        }
        return render(request,'home.html',context)
    return HttpResponse('Invalid methods')

def shop(request):
    context = {
        'category':Category.objects.all()
    }
    return render(request,'shop/shop.html',context)

def shop_data(request):
    if request.method == "POST":
        body = json.loads(request.body)
        ids = body.get('data')
        product = Product.objects.filter(id__in=ids).values()
        for item in product:
            img = Image.objects.filter(product=item['id']).first()
            item['first_image'] = img.img.url

        return JsonResponse({'products':list(product)})
    return HttpResponse('In-valid request')

@login_required(login_url='/login/')
def profile(request):
    return render(request,'profile/profile.html')

def login(request):
    if request.method =='POST':
        username = request.POST.get('username')
        password = request.POST.get('password')

        user = authenticate(request=request,username=username,password=password)

        if user is not None:
            lg(request,user)
            return redirect('profile')
        else:
            messages.error(request,'In-valid Username or Password')
            return redirect('login')

    context = {
        'category':Category.objects.all()
    }
    return render(request,'profile/login.html',context)

def logout(request):
    lgo(request)
    return redirect('login')

def signup(request):
    if request.method == 'POST':
        display_name = request.POST.get('name')
        profile_pic = request.FILES.get('profile_picture')
        username = request.POST.get('username')
        password = request.POST.get('password')
        email = request.POST.get('email')
        phon_number = request.POST.get('phone')
        bio = request.POST.get('bio')

        if not username or not password:
            messages.error(request,'Username and Password are required..')
            return redirect('signup')

        if CustomUser.objects.filter(username=username).exists() :
            messages.error(request,'User alrady exists ..')
            return redirect('signup')
        user = CustomUser.objects.create_user(
            username=username,
            password=password,
            email=email
        )
        user.display_name = display_name
        user.phon_number = phon_number
        user.bio = bio
        if profile_pic:
            user.profile_pic = profile_pic
        user.save()

        lg(request,user)
        return redirect('profile')

        
    context = {
        'category':Category.objects.all()
    }
    return render(request,'profile/signup.html',context)

def detail(request,id):
    
    context = {
        'category':Category.objects.all(),
        'product':Product.objects.get(id=id),
    }
    return render(request,'detail/detail.html',context)

def product_json(request):
    if request.method =='POST':
        product = Product.objects.all()[:100].values()
        for item in product:
            img = Image.objects.filter(product=item['id']).first()
            item['image'] = img.img.url
        return JsonResponse({'products':list(product)},status=200)
    return JsonResponse({'data':'Invalid Request...'})

def search(request):
    if request.method == 'GET':
        query = request.GET.get('query',None)
        if query is None:
            return redirect('home')
        product = Product.objects.annotate(
            priority = Case(
                When(title__icontains=query, then=Value(5)),
                When(seo__icontains=query, then=Value(4)),
                When(description__icontains=query, then=Value(3)),
                When(category__name__icontains=query, then=Value(2)),
                default=Value(0)
            )
        ).filter(
            Q(title__icontains=query)|
            Q(seo__icontains=query)|
            Q(description__icontains=query)|
            Q(category__name__icontains=query)
        ).order_by('-priority')
        category = Category.objects.all()
        context ={
            'products':product,
            'category':category
        }
        return render(request,'home.html',context)
    return redirect('home')

def address(request,id):
    order = Order.objects.get(id=id)
    if request.method == "POST":
        data = request.POST.keys()
        print(data)
        name = request.POST.get('name')
        phone = request.POST.get('phone')
        email = request.POST.get('email')
        present_address = request.POST.get('present_address')
        as_same_as_shipping = request.POST.get('as_same_as_shipping')
        mode = request.POST.get('mode')
        payment_method = request.POST.get('payment_method')
        account_number = request.POST.get('account_number')
        transaction_id = request.POST.get('transaction_id')

        order.mode = mode
        order.save()

        address_obj = Address.objects.create(
            name=name,
            phone=phone,
            email=email,
            address=present_address
        )
        if as_same_as_shipping == 'on':
            address_shipping = address_biller = address_obj
        else:
            biller_name = request.POST.get('biller_name')
            biller_phone = request.POST.get('biller_phone')
            biller_email = request.POST.get('biller_email')
            biller_present_address = request.POST.get('biller_present_address')
            address_biller = Address.objects.create(
                name=biller_name,
                phone=biller_phone,
                email=biller_email,
                address=biller_present_address
            )
            address_shipping = address_obj
        
        Payment.objects.create(
            order=order,
            method=payment_method,
            transaction_id = transaction_id,
            account = account_number,
            billing_address = address_biller,
            shipping_address = address_shipping
        )
        return redirect('profile')


    context = {
        'category':Category.objects.all()
    }
    return render(request,'shop/order_form.html',context)

def create_order(request):
    if request.method == 'POST':
        data = json.loads(request.POST.get('order_data',None))
        if data is None:
            return redirect('shop')
        if request.user.is_authenticated:
            order = Order.objects.create(
                user=request.user
            )
            total_price = -5
            try:
                for item in data:
                    product = Product.objects.get(id=item['id'])
                    total_price += (product.price*item['quantity'])
                    Product_List.objects.create(
                        order=order,
                        product=product,
                        price=item['price'],
                        quantity=item['quantity'],
                        image=item['first_image']
                    )
            except:
                order.delete()
                return redirect('shop')

            order.total_price = total_price
            order.save()
            return redirect('address',id=order.id)
        else:
            return redirect('login')
    return redirect('shop')

@login_required(login_url='/login/')
def incomplete_order(request):
    order = Order.objects.filter(user=request.user)
    context = {
        'category':Category.objects.all(),
        'orders':order
    }
    return render(request,'profile/order_status.html',context)

def order_delete(request,id):
    try:
        order = Order.objects.get(id=id)
        if order.user == request.user:
            order.delete()
        
    except Exception as e :
        print(e)
        
    return redirect('incomplete_order')
