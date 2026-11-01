<?php

return [

    /*
    | Initial superadmin account, created by SuperAdminSeeder. The password
    | must be changed after the first login (docs/DESIGN.md 2.1).
    */
    'superadmin' => [
        'email' => env('SUPERADMIN_EMAIL'),
        'password' => env('SUPERADMIN_PASSWORD'),
    ],

];
