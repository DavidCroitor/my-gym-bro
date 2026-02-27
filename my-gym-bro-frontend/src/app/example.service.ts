import {Injectable} from '@angular/core';
import {ExampleInfo} from './example';

@Injectable({
  providedIn: 'root',
})
export class ExampleService {
  url = 'http://localhost:4001/example';

  async getAllExamples(): Promise<ExampleInfo[]> {
    const data = await fetch(this.url);
    return (await data.json()) ?? [];
  }

  async getExampleById(id: number): Promise<ExampleInfo | undefined> {
    const data = await fetch(`${this.url}/${id}`);
    const locationJson = await data.json();
    return locationJson[0] ?? {};
  }

  submitApplication(firstName: string, lastName: string, email: string) {
    // tslint:disable-next-line
    console.log(firstName, lastName, email);
  }
}
