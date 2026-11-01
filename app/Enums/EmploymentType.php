<?php

namespace App\Enums;

/**
 * Shared by work experiences (all values) and job vacancies (without
 * `self_employed`, see JobVacancy::EMPLOYMENT_TYPES).
 */
enum EmploymentType: string
{
    case FullTime = 'full_time';
    case PartTime = 'part_time';
    case Contract = 'contract';
    case Internship = 'internship';
    case Freelance = 'freelance';
    case SelfEmployed = 'self_employed';
}
