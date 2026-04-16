import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { Home } from './pages/home/home';
import { UserLayout } from './layout/user-layout/user-layout';
import { About } from './pages/about/about';
import { Contact } from './pages/contact/contact';
import { Courses } from './pages/courses/courses';
import { Explore } from './pages/explore/explore';
import { ShowCart } from './pages/show-cart/show-cart';
import { MyOrders } from './pages/myorder/myorder';
import { LearningComponent } from './pages/learning/learning';
import { Product } from './pages/product/product';
import { Categories } from './pages/categories/categories';


const routes: Routes = [
    {
        path: '',
        component: UserLayout,
        children: [
            {
                path: '', component: Home
            }
            ,
            {
                path:'about',component: About
            },
            {
                path:'contact',component:Contact
            },
            {
                path:'courses',component:Courses
            },
            {
                path:'explore/:id',component:Explore
            },
             {
                path:'product/:id',component:Product
            },
            {
                path:'showcart',component:ShowCart
            },
            {
                path:'mycourse',component:MyOrders
            },
            {
                path:'learning/:id',component:LearningComponent
            },
            {
                path:'categories',component:Categories
            }
        ]
    }
];

@NgModule({
    imports: [RouterModule.forChild(routes)],
    exports: [RouterModule]
})
export class UserRoutingModule { }
