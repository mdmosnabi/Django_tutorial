from django.urls import path
from . import views

urlpatterns = [
    path('',views.home , name='home'),
    path('category/<int:id>/',views.category ,name='category_view'),
    path('category_multi/',views.category_multi ,name='category_multi'),
    path('max_min/',views.max_and_min ,name='max_and_min'),
    path('ratting/<int:number>/',views.ratting ,name='ratting'),
    path('filter/',views.filter_s , name='filter_s'),
    path('shop/',views.shop , name='shop'),
    path('json/product_shop',views.shop_data),
    path('profile/',views.profile , name='profile'),
    path('profile/incomplete_order/',views.incomplete_order , name='incomplete_order'),
    path('login/',views.login , name='login'),
    path('logout/',views.logout , name='logout'),
    path('signup/',views.signup , name='signup'),
    path('product_detail/<int:id>/',views.detail , name='detail'),
    path('json/product',views.product_json),
    path('search_page/',views.search,name='search'),
    path('address/<int:id>/',views.address,name='address'),
    path('create_order/',views.create_order,name='create_order'),
    path('order_delete/<int:id>/',views.order_delete , name='order_delete')
    

]