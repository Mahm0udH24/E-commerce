import { Component, inject, OnInit } from '@angular/core';
import { AbstractControl, FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { AuthService } from '../services/auth.service';


import { Router, RouterLink } from '@angular/router';

import { Subscription } from 'rxjs';
import {InputComponent } from '../../../shared/components/input/input.component';

@Component({
  selector: 'app-rejester',
  imports: [ReactiveFormsModule, InputComponent, RouterLink],
  templateUrl: './rejester.component.html',
  styleUrl: './rejester.component.css'
})
export class RejesterComponent implements OnInit{

  private readonly authServic = inject(AuthService);
  private readonly router = inject(Router)

  subscription:Subscription =new Subscription();

  msgError:string='';

  isLoading:boolean=false;

  flag:boolean=true;

rejesterForm!:FormGroup

ngOnInit(): void {
  this.initform()
}


initform():void{
  this.rejesterForm=new FormGroup({
    'name':new FormControl(null,[Validators.required,Validators.minLength(3),Validators.maxLength(10)]),
    'email':new FormControl(null,[Validators.required,Validators.email]),
    'password':new FormControl(null,[Validators.required,Validators.pattern('^(?=.*[A-Za-z])(?=.*\\d)[A-Za-z\\d]{8,}$')]),
    'rePassword':new FormControl(null,[Validators.required]),
    'phone':new FormControl(null,[Validators.required,Validators.pattern('^01[0125][0-9]{8}$')])
  },{validators:this.confirmPassword})
};



 confirmPassword(group:AbstractControl){

if(group.get('password')?.value===group.get('rePassword')?.value){
  return null ;


 } else{
 group.get('rePassword')?.setErrors({mismatch:true})

  return {mismatch:true}
  }

 }



submitForm(){
  if(this.rejesterForm.valid){
    this.subscription.unsubscribe();

    this.isLoading=true;
    this.subscription = this.authServic.register(this.rejesterForm.value).subscribe({
  next: (res) => {
    console.log(res);
    if(res.message==='success'){
      this.msgError='' ;

      setTimeout(() => {

        this.router.navigate(['/login'])
      },2000 ) ;
    }
    this.isLoading=false;
  },
  error: (err: any) => {
    console.log(err);
    this.msgError=err.error.message
    this.isLoading=false;
  }
});

}else{
  this.rejesterForm.setErrors({mismatch:true})
  this.rejesterForm.markAllAsTouched();


}

}
}
