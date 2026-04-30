import { HttpClient } from '@angular/common/http';
import { Component, inject, signal } from '@angular/core';
import { SecureInfo } from '../../interfaces/secure-info';
import { environment } from '../../../environments/environment.development';

@Component({
  selector: 'app-secure-component',
  imports: [],
  templateUrl: './secure-component.html',
  styleUrl: './secure-component.scss',
})
export class SecureComponent {
  private httpClient = inject(HttpClient);
  public secureInfo = signal<SecureInfo[]>([]);

  public requestSecureData(): void {
    const url = [environment.api.uri, 'SecureEndpoint', 'GetSecureInfo'].join('/');
    this.httpClient.get<SecureInfo[]>(url).subscribe({
      next: (info: SecureInfo[]) => {
        this.secureInfo.set(info);
      }
    })
  }
}
