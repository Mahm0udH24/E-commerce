import { NgClass } from '@angular/common';
import { Component, Input, input } from '@angular/core';
import { FormControl, ReactiveFormsModule } from '@angular/forms';


@Component({
  selector: 'app-input',
  imports: [ReactiveFormsModule, NgClass],
  templateUrl: './input.component.html',
  styleUrl: './input.component.css'
})


export class InputComponent {


  flag:boolean=true;


@Input() labelInput!: string;
@Input() idInput!: string;
@Input() typeInput: string = 'text';
@Input() element: string = 'input';
@Input() control!: any;


  get isPasswordField(): boolean {
    return this.idInput === 'password' || this.idInput === 'rePassword';
  }
}
