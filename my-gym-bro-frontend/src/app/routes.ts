import {Routes} from '@angular/router';
import {Home} from './home/home';
import {Details} from './details/details';
import { Map } from './map/map';
import { Authentication } from './authentication/authentication';
import { addGym } from './add_gym/add_gym';
import { notAuthenticatedGuard, ofRoleGymGuard } from './guards/authenticated-guard';
import { MyGyms } from './my-gyms/my-gyms';

const routeConfig: Routes = [
  {
    path: '',
    component: Home,
    title: 'My Gym Bro',
  },
  {
    path: 'details/:id',
    component: Details,
    title: 'Example details',
  },
  {
    path:'authentication',
    component: Authentication,
    title: 'Authentication',
    canActivate: [notAuthenticatedGuard]
  },
  {
    path:'map',
    component: Map,
    title: 'Map',

  },
  {
    path: 'addGym',
    component: addGym,
    title: 'Add Gym',
    canActivate : [ofRoleGymGuard]
  },
  {
    path: 'my-gyms',
    component: MyGyms,
    title: 'My Gyms',
    canActivate : [ofRoleGymGuard]
  }
];

export default routeConfig;
