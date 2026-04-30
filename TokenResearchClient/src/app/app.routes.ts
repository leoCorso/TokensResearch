import { Routes } from '@angular/router';
import { Login } from './components/login/login';
import { SecureComponent } from './components/secure-component/secure-component';
import { authGuard } from './guards/auth-guard';

export const routes: Routes = [
    {
        path: 'login',
        component: Login
    },
    {
        path: 'secure',
        component: SecureComponent,
        canActivate: [authGuard]
    }
];
