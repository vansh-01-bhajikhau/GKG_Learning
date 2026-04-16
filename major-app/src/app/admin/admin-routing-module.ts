import { NgModule } from "@angular/core";
import { RouterModule, Routes } from "@angular/router";

import { AdminLayout } from "./layout/admin-layout/admin-layout";
import { Dashboard } from "./pages/dashboard/dashboard";
import { ShowUser } from "./pages/show-user/show-user";
import { AddCourseComponent } from "./pages/add-course/add-course";
import { AddCategoryComponent } from "./pages/addcategory/addcategory";
import { Category } from "./pages/category/category";
import { EditCategory } from "./pages/editcategory/editcategory";
import { ShowCourse } from "./pages/show-course/show-course";
import { EditCourse } from "./pages/edit-course/edit-course";
import { AllPurchaseCourse } from "./pages/all-purchase-course/all-purchase-course";

const routes: Routes = [
  {
    path: '',
    component: AdminLayout,
    children: [
      { path: '', component: Dashboard },
      { path: 'showuser', component: ShowUser },
      { path: 'addcourse', component: AddCourseComponent },
      { path: 'addcategory', component: AddCategoryComponent },
      { path: 'showcategory', component: Category },
      { path: 'updatecat/:id', component: EditCategory },
      { path: 'showcourse', component: ShowCourse },
      { path: 'updatecourse/:id', component: EditCourse },
      { path: 'pur_course', component: AllPurchaseCourse }
    ]
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class AdminRoutingModule { }