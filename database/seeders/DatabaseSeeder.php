<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;

class DatabaseSeeder extends Seeder
{
    /**
     * Seed the application's database. Model events stay enabled:
     * User::creating fills the required username of the superadmin.
     */
    public function run(): void
    {
        $this->call([
            RoleSeeder::class,
            SuperAdminSeeder::class,
            SettingSeeder::class,
            MajorSeeder::class,
            StudyProgramSeeder::class,
            CommunityCategorySeeder::class,
        ]);
    }
}
