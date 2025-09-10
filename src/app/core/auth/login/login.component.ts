import { Component, inject, OnInit } from '@angular/core';
import { AuthService } from '../services/auth.service';
import { AbstractControl, FormBuilder, FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { InputComponent } from "../../../shared/components/input/input.component";
import { Subscription } from 'rxjs';
import { CookieService } from 'ngx-cookie-service';


@Component({
  selector: 'app-login',
  imports: [ReactiveFormsModule, InputComponent, RouterLink ],
  templateUrl: './login.component.html',
  styleUrl: './login.component.css'
})
export class LoginComponent implements OnInit{

private readonly authServic = inject(AuthService);
  private readonly router = inject(Router)
  private readonly fb = inject(FormBuilder)
  private readonly cookieService = inject(CookieService)

  subscription :Subscription =new Subscription();

  msgError:string='';

  isLoading:boolean=false;

// loginForm:FormGroup=new FormGroup({
//   email:new FormControl(null,[Validators.required,Validators.email]),
//   password:new FormControl(null,[Validators.required,Validators.pattern('^[A-Z][a-z0-9]{5,10}$')]),
//   })

ngOnInit(): void {
  this.initForm()
}


loginForm !:FormGroup

initForm():void{
  this.loginForm=this.fb.group({
    email:[null,[Validators.required,Validators.email]],
    password:[null,[Validators.required,Validators.pattern('^(?=.*[A-Za-z])(?=.*\\d)[A-Za-z\\d]{8,}$')]]
  })
}

submitForm(){
  if(this.loginForm.valid){

    this.subscription.unsubscribe();

    this.isLoading=true;
   this.subscription = this.authServic.loginForm(this.loginForm.value).subscribe({
  next: (res) => {
    console.log(res);
    if(res.message==='success'){
      this.msgError='' ;


      // undecoded token
      // localStorage.setItem('token',res.token)
      this.cookieService.set('token',res.token)



      setTimeout(() => {

        this.router.navigate(['/home'])
      },1000 ) ;
    }
    this.isLoading=false;
  },
  error: (err: any) => {
    console.log(err);
    this.msgError=err.error.message
    this.isLoading=false;
  }
});

}









}


}
